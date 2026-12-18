const employeeService = require("../services/employeeServices");
const {addEmployeeSchema, updateEmployeeStatusSchema} = require("../schema/EmployeeSchema");
const validateRequest = require("../middleware/validationsss");
const { NotFoundError } = require("../middleware/httpErrors");

const addEmployee = async (req, res, next) => {
  try {

    const validatedData = validateRequest(
      addEmployeeSchema,
      req.body,
      "Invalid employee data."
    );

  const {
    employeeName, employeeId, email,
     password,role, managerId,isActive,} = validatedData;

    const employee = await employeeService.addEmployee(
      employeeName, employeeId,email,password,
      role, managerId,isActive);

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

  try {
    const validatedData = validateRequest(
    updateEmployeeStatusSchema,
     req.body,
      "Invalid Employee Status."
    );

    const {isActive} = validatedData;

    const employee = await employeeService.updateEmployeeStatus(employeeId, isActive);

    if (!employee) {
      throw new NotFoundError("Employee Not Found.");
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
