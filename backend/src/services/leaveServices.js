const pool = require("../config/db");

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
  const { leaveTypeId, startDate, endDate, dayDetails, comment } = request;
  const hasHalfDays = dayDetails.some((day) => day.type !== "full");
  const totalDays = dayDetails.reduce((total, day) => total + (day.type === "full" ? 1 : 0.5), 0);

  const result = await pool.query(
    `WITH employee AS (
       SELECT employee_id, manager_id FROM public.users WHERE id = $1 AND is_active
     ), leave_type AS (
       SELECT id, allows_half_days FROM public.leave_types WHERE id = $2 AND is_active
     ), created AS (
       INSERT INTO public.leave_requests
         (employee_id, manager_id, leave_type_id, start_date, end_date, total_days, day_details, reason)
       SELECT employee.employee_id, employee.manager_id, leave_type.id, $3, $4, $5, $6::jsonb, $7
       FROM employee CROSS JOIN leave_type
       WHERE employee.manager_id IS NOT NULL AND (NOT $8::boolean OR leave_type.allows_half_days)
       RETURNING id, status
     )
     SELECT (SELECT row_to_json(created) FROM created) AS request,
            EXISTS (SELECT 1 FROM employee) AS active_employee,
            EXISTS (SELECT 1 FROM employee WHERE manager_id IS NOT NULL) AS has_manager,
            EXISTS (SELECT 1 FROM leave_type) AS active_leave_type`,
    [userId, leaveTypeId, startDate, endDate, totalDays, JSON.stringify(dayDetails), comment || null, hasHalfDays]
  );

  return result.rows[0];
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
      `SELECT employee_id, leave_type_id, total_days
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
      const currentYear = new Date().getFullYear();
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
          currentYear,
          pendingRequest.total_days,
        ]
      );

      if (balanceResult.rowCount !== 1) {
        await client.query("ROLLBACK");
        transactionStarted = false;
        return { ok: false, reason: "INSUFFICIENT_BALANCE" };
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
