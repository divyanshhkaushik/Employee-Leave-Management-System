const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/authMiddleware');
const {
  addEmployee,
  getEmployees,
  updateEmployeeStatus,
} = require('../controllers/adminController');

router.use(authenticate);

router.post('/add-employee', addEmployee);
router.get('/employees', getEmployees);
router.patch('/employees/:employeeId/status', updateEmployeeStatus);

module.exports = router;