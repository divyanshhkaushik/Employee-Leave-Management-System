const pool = require("../config/db");

const login = async (email, password) => {
  const result = await pool.query(
    `SELECT id, email, employee_name, employee_id, role, manager_id, is_active
     FROM public.users
     WHERE LOWER(email) = LOWER($1)
       AND password = $2
     LIMIT 1`,
    [email.trim().toLowerCase(), password]
  );

  return result.rows[0] || null;
};

const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT id, email, employee_name, employee_id, role, manager_id, is_active
     FROM public.users
     WHERE id = $1
     LIMIT 1`,
    [id]
  );

  return result.rows[0] || null;
};

module.exports = { login, getUserById };