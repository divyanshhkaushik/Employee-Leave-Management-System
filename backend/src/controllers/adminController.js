const employeeService = require("../services/employeeServices");
const addEmployeeSchema = require("../schema/addEmployeeSchema");
const validateRequest = require("../middleware/validationsss");

const addEmployee = async (req, res, next) => {
  try {

    const validatedData = validateRequest(
      addEmployeeSchema,
      req.body,
      "Invalid employee data."
    );

  const {
    employeeName, employeeId, email, password,
    role,
    managerId,
    isActive,
  } = validatedData;

    const employee = await employeeService.addEmployee(
      employeeName,
      employeeId,
      email,
      password,
      role,
      managerId,
      isActive
    );

    return res.status(201).json({
      success: true,
      employee,
    });
  } catch (error) {
    next(error);
  }
};

const getEmployees = async (req, res, next) => {
  try {
    const employees = await employeeService.getEmployees();

    return res.status(200).json({
      success: true,
      employees,
    });
  } catch (error) {
    next(error);
  }
};

const updateEmployeeStatus = async (req, res, next) => {
  const { employeeId } = req.params;
  const { isActive } = req.body || {};

  if (typeof isActive !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "isActive must be true or false.",
    });
  }

  try {
    const employee = await employeeService.updateEmployeeStatus(employeeId, isActive);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { addEmployee, getEmployees, updateEmployeeStatus };
