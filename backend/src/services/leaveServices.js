const pool = require("../config/db");
const { UnauthorizedError, ConflictError, BadRequestError } = require("../middleware/httpErrors");

const getLeaveTypes = async () => {
  const result = await pool.query(
    `SELECT id, leave_name, allows_half_days
     FROM public.leave_types
     WHERE is_active
     ORDER BY id`
  );
  return result.rows;
};

const createLeaveRequest = async (userId, request) => {
  const {
    leaveTypeId,
    startDate,
    endDate,
    dayDetails,
    comment,
  } = request;

  const hasHalfDays = dayDetails.some(
    (day) => day.type !== "full"
  );

  const totalDays = dayDetails.reduce(
    (total, day) =>
      total + (day.type === "full" ? 1 : 0.5),
    0
  );

  // Temporarily supports requests within one calendar year.
  const years = new Set(
    dayDetails.map((day) => Number(day.date.slice(0, 4)))
  );

  if (years.size !== 1) {
    throw new BadRequestError("Leave requests cannot span multiple calendar years.");
  }

  const requestYear = [...years][0];

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify active employee
    const employeeResult = await client.query(
      `SELECT employee_id, manager_id
       FROM public.users
       WHERE id = $1 AND is_active`,
      [userId]
    );

    const employee = employeeResult.rows[0];

    if (!employee) {
      throw new UnauthorizedError("Authentication is no longer valid.");
    }

    // 2. Verify manager assignment
    if (!employee.manager_id) {
      throw new ConflictError("Ask your administrator to assign you an approver before applying for leave.");
    }

    // 3. Verify active leave type
    const leaveTypeResult = await client.query(
      `SELECT id, allows_half_days
       FROM public.leave_types
       WHERE id = $1 AND is_active`,
      [leaveTypeId]
    );

    const leaveType = leaveTypeResult.rows[0];

    if (!leaveType) {
      throw new BadRequestError("Select an available leave type.");
    }

    // 4. Check half-day permission
    if (hasHalfDays && !leaveType.allows_half_days) {
      throw new BadRequestError("This leave type only allows full days.");
    }

    // 5. Lock employee leave balance
    const balanceResult = await client.query(
      `SELECT allocated_days, used_days
       FROM public.leave_balances
       WHERE users_id = $1
         AND leave_type_id = $2
         AND year = $3
       FOR UPDATE`,
      [
        String(employee.employee_id),
        leaveTypeId,
        requestYear,
      ]
    );

    const balance = balanceResult.rows[0];

    if (!balance) {
      throw new BadRequestError("Insufficient leave balance.");
    }

    // 6. Calculate pending leave days
    const pendingResult = await client.query(
      `SELECT COALESCE(
         SUM(
           CASE
             WHEN item.day->>'type' = 'full'
             THEN 1::numeric
             ELSE 0.5::numeric
           END
         ),
         0
       ) AS pending_days
       FROM public.leave_requests lr
       CROSS JOIN LATERAL jsonb_array_elements(
         COALESCE(lr.day_details, '[]'::jsonb)
       ) AS item(day)
       WHERE lr.employee_id = $1
         AND lr.leave_type_id = $2
         AND LOWER(lr.status) = 'pending'
         AND EXTRACT(YEAR FROM (item.day->>'date')::date) = $3`,
      [
        String(employee.employee_id),
        leaveTypeId,
        requestYear,
      ]
    );

    // 7. Calculate available balance
    const toHundredths = (value) =>
      Math.round(Number(value) * 100);

    const available =
      toHundredths(balance.allocated_days) -
      toHundredths(balance.used_days) -
      toHundredths(pendingResult.rows[0].pending_days);

    if (available < toHundredths(totalDays)) {
      throw new BadRequestError("Insufficient leave balance.");
    }

    // 8. Insert leave request
    const insertResult = await client.query(
      `INSERT INTO public.leave_requests
         (
           employee_id,
           manager_id,
           leave_type_id,
           start_date,
           end_date,
           total_days,
           day_details,
           reason
         )
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
       RETURNING id, status`,
      [
        String(employee.employee_id),
        String(employee.manager_id),
        leaveTypeId,
        startDate,
        endDate,
        totalDays,
        JSON.stringify(dayDetails),
        comment || null,
      ]
    );

    await client.query("COMMIT");

    return {
      request: insertResult.rows[0],
      active_employee: true,
      has_manager: true,
      active_leave_type: true,
    };

  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // Preserve the original error.
    }

    throw error;

  } finally {
    client.release();
  }
};

const getEmployeeLeaveRequests = async (userId) => {
  const result = await pool.query(
    `SELECT
       lr.id,
       lr.start_date,
       lr.end_date,
       lr.total_days,
       lr.status,
       lr.created_at,
       lr.reviewer_comment,
       lr.reviewed_at,
       lt.leave_name
     FROM public.leave_requests lr
     JOIN public.leave_types lt ON lt.id = lr.leave_type_id
     JOIN public.users u ON u.employee_id = lr.employee_id
     WHERE u.id = $1
     ORDER BY lr.created_at DESC`,
    [userId]
  );

  return result.rows;
};

const getEmployeeLeaveSnapshot = async (employeeId, year) => {
  const result = await pool.query(
    `SELECT
       lt.id AS leave_type_id,
       lt.leave_name,
       COALESCE(lb.allocated_days, 0)::numeric(6, 2) AS entitled,
       COALESCE(lb.used_days, 0)::numeric(6, 2) AS taken,
       GREATEST(
         COALESCE(lb.allocated_days, 0) - COALESCE(lb.used_days, 0),
         0
       )::numeric(6, 2) AS available
     FROM public.leave_types lt
     LEFT JOIN public.leave_balances lb
       ON lb.leave_type_id = lt.id
      AND lb.users_id = $1
      AND lb.year = $2
     WHERE lt.is_active
     ORDER BY lt.id`,
    [String(employeeId), year]
  );

  return result.rows;
};

const getManagerLeaveRequests = async (managerEmployeeId) => {
  const result = await pool.query(
    `SELECT
       lr.id,
       lr.start_date,
       lr.end_date,
       lr.total_days,
       lr.status,
       lr.created_at,
       lr.reason,
       u.employee_name,
       u.employee_id,
       lr.reviewer_comment,
       lr.reviewed_at,
       lt.leave_name
     FROM public.leave_requests lr
     JOIN public.users u ON u.employee_id = lr.employee_id
     JOIN public.leave_types lt ON lt.id = lr.leave_type_id
     WHERE lr.manager_id = $1
     ORDER BY
       CASE WHEN LOWER(lr.status) = 'pending' THEN 0 ELSE 1 END,
       lr.created_at DESC`,
    [managerEmployeeId]
  );

  return result.rows;
};

const updateLeaveRequestStatus = async (
  requestId,
  reviewerEmployeeId,
  managerEmployeeId,
  status,
  reviewerComment
) => {
  if (!["approved", "rejected"].includes(status)) {
    return { ok: false, reason: "INVALID_STATUS" };
  }

  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const pendingResult = await client.query(
      `SELECT employee_id,
       leave_type_id,
       total_days,
       EXTRACT(YEAR FROM start_date)::int AS start_year,
       EXTRACT(YEAR FROM end_date)::int AS end_year
       FROM public.leave_requests
       WHERE id = $1
         AND manager_id = $2
         AND LOWER(status) = 'pending'
       FOR UPDATE`,
      [requestId, String(managerEmployeeId)]
    );

    const pendingRequest = pendingResult.rows[0];
    if (!pendingRequest) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { ok: false, reason: "NOT_FOUND" };
    }

    if (status === "approved") {
      const leaveYear = pendingRequest.start_year;

      if (leaveYear !== pendingRequest.end_year) {
        await client.query("ROLLBACK");
        transactionStarted = false;
        return { ok: false, reason: "CROSS_YEAR_REQUEST" };
      }
      const balanceResult = await client.query(
        `UPDATE public.leave_balances
         SET used_days = used_days + $4::numeric
         WHERE users_id = $1
           AND leave_type_id = $2
           AND year = $3
           AND used_days + $4::numeric <= allocated_days
         RETURNING id`,
        [
          String(pendingRequest.employee_id),
          pendingRequest.leave_type_id,
          leaveYear,
          pendingRequest.total_days,
        ]
      );

      if (balanceResult.rowCount !== 1) {
        await client.query("ROLLBACK");
        transactionStarted = false;
        return { ok: false, reason: "INSUFFICIENT_BALANCE", year: leaveYear};
      }
    }

    const updatedResult = await client.query(
      `UPDATE public.leave_requests
       SET status = $3,
           reviewer_comment = $4,
           reviewed_by = $2,
           reviewed_at = NOW()
       WHERE id = $1
         AND manager_id = $5
         AND LOWER(status) = 'pending'
       RETURNING id, status, reviewer_comment, reviewed_by, reviewed_at`,
      [
        requestId,
        Number(reviewerEmployeeId),
        status,
        reviewerComment || null,
        String(managerEmployeeId),
      ]
    );

    const updatedRequest = updatedResult.rows[0];
    if (!updatedRequest) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { ok: false, reason: "UPDATE_CONFLICT" };
    }

    await client.query("COMMIT");
    transactionStarted = false;
    return { ok: true, request: updatedRequest };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Preserve the original error.
      }
    }
    throw error;
  } finally {
    client.release();
  }
};


module.exports = {
  getLeaveTypes,
  createLeaveRequest,
  getEmployeeLeaveRequests,
  getEmployeeLeaveSnapshot,
  getManagerLeaveRequests,
  updateLeaveRequestStatus,
};
