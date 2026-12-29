const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const login = async (email, password) => {
  const result = await pool.query(
    `SELECT id, email, employee_name, employee_id, role, manager_id, is_active, password
     FROM public.users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email.trim().toLowerCase()]
  );

  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return null;
  }

  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
};

const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT u.id, u.email, u.employee_name, u.employee_id, u.role, u.manager_id, u.is_active,
            manager.employee_name AS approver_name,
            manager.role AS approver_role
     FROM public.users u
     LEFT JOIN public.users manager ON manager.employee_id = u.manager_id
     WHERE u.id = $1
     LIMIT 1`,
    [id]
  );

  return result.rows[0] || null;
};

module.exports = { login, getUserById };