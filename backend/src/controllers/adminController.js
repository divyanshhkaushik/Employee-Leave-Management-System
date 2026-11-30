const pool = require("../config/db");

const addEmployee = async (req, res) => {
  const {
    employeeName,
    employeeId,
    email,
    password,
    role = "employee",
    managerId,
    isActive = true,
  } = req.body || {};

  if (!employeeName || !employeeId || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Employee name, employee ID, email, and password are required.",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO users
      (employee_name, employee_id, email, password, role, manager_id, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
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

    return res.status(201).json({
      success: true,
      employee: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to add employee:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An employee with this ID or email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getEmployees = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, employee_name, employee_id, email, role, manager_id, is_active
       FROM users
       ORDER BY id ASC`
    );

    return res.status(200).json({
      success: true,
      employees: result.rows,
    });
  } catch (error) {
    console.error("Failed to fetch employees:", error);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const updateEmployeeStatus = async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body || {};

  if (typeof isActive !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "isActive must be true or false.",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET is_active = $1
       WHERE id = $2
       RETURNING id, employee_name, employee_id, email, role, manager_id, is_active`,
      [isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    return res.status(200).json({
      success: true,
      employee: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to update employee status:", error);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = { addEmployee, getEmployees, updateEmployeeStatus };
