const pool = require("../config/db");

const addEmployee = async (
    employeeName,
    employeeId,
    email,
    password,
    role = "employee",
    managerId,
    isActive = true
) => {
    const result = await pool.query(
      `INSERT INTO users
       (employee_name, employee_id, email, password, role, manager_id, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, employee_name, employee_id, email, role, manager_id, is_active`,
      [
        employeeName.trim(),
        employeeId.trim(),
        email.trim().toLowerCase(),
        password,
        role,
        managerId?.trim() || null,
        Boolean(isActive),
      ]
    );

    return result.rows[0] || null;
};

const getEmployees = async () => {
    const result = await pool.query(
      `SELECT id, employee_name, employee_id, email, role, manager_id, is_active
       FROM users
       ORDER BY id ASC`
    );

    return result.rows;
};

const updateEmployeeStatus = async (id, isActive) => {
  const result = await pool.query(
    `UPDATE users
     SET is_active = $1
     WHERE id = $2
     RETURNING id, employee_name, employee_id, email, role, manager_id, is_active`,
    [isActive, id]
  );

  return result.rows[0] || null;
};

module.exports = { addEmployee, getEmployees, updateEmployeeStatus };