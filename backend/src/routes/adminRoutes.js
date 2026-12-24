const express = require('express');
const router = express.Router();
const authorizeRoles = require('../middleware/authorizeRoles');

const authenticate = require('../middleware/authMiddleware');
const {
  addEmployee,
  getEmployees,
  updateEmployeeStatus,
} = require('../controllers/adminController');

router.use(authenticate, authorizeRoles("admin"));

router.post('/add-employee', addEmployee);
router.get('/employees', getEmployees);
router.patch('/employees/:employeeId/status', updateEmployeeStatus);

module.exports = router;