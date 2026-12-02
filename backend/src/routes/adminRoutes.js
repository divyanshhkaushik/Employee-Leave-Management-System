const express = require('express');
const router = express.Router();

const {
  addEmployee,
  getEmployees,
  updateEmployeeStatus,
} = require('../controllers/adminController');

router.post('/add-employee', addEmployee);
router.get('/employees', getEmployees);
router.patch('/employees/:id/status', updateEmployeeStatus);

module.exports = router;