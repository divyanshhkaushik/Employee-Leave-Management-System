const pool = require("../config/db");
const AppError = require("../middleware/AppError");

const addEmployee = async (
    employeeName,
    employeeId,
    email,
    password,
    role = "employee",
    managerId,
    isActive = true
) => {
    const client = await pool.connect();
    const normalizedManagerId = managerId?.trim() || null;

    try {
        await client.query("BEGIN");

        if (normalizedManagerId) {
            const managerResult = await client.query(
                `SELECT employee_id, role, is_active
                 FROM public.users
                 WHERE employee_id = $1
                 FOR UPDATE`,
                [normalizedManagerId]
            );

            const assignedManager = managerResult.rows[0];

            if (!assignedManager || !assignedManager.is_active) {
                throw new AppError(
                    400,
                    "INVALID_MANAGER",
                    "The assigned manager does not exist or is inactive."
                );
            }

            if (String(assignedManager.role).trim().toLowerCase() === "employee") {
                const promotionResult = await client.query(
                    `UPDATE public.users
                     SET role = 'manager'
                     WHERE employee_id = $1 AND LOWER(TRIM(role)) = 'employee'
                     RETURNING employee_id`,
                    [normalizedManagerId]
                );

                if (promotionResult.rowCount !== 1) {
                    throw new AppError(
                        409,
                        "MANAGER_PROMOTION_FAILED",
                        "The assigned employee could not be promoted to manager."
                    );
                }
            }
        }

        const result = await client.query(
            `INSERT INTO public.users
               (employee_name, employee_id, email, password, role, manager_id, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, employee_name, employee_id, email, role, manager_id, is_active`,
            [
                employeeName.trim(),
                employeeId.trim(),
                email.trim().toLowerCase(),
                password,
                role,
                normalizedManagerId,
                Boolean(isActive),
            ]
        );

        await client.query("COMMIT");
        return result.rows[0] || null;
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

const getEmployees = async () => {
    const result = await pool.query(
      `SELECT id, employee_name, employee_id, email, role, manager_id, is_active
       FROM users
       ORDER BY id ASC`
    );

    return result.rows;
};

const updateEmployeeStatus = async (employeeId, isActive) => {
  const result = await pool.query(
    `UPDATE users
     SET is_active = $1
         WHERE employee_id = $2
     RETURNING id, employee_name, employee_id, email, role, manager_id, is_active`,
        [isActive, employeeId]
  );

  return result.rows[0] || null;
};

module.exports = { addEmployee, getEmployees, updateEmployeeStatus };