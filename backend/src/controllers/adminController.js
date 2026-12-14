const employeeService = require("../services/employeeServices");
const addEmployeeSchema = require("../schema/addEmployeeSchema");

const addEmployee = async (req, res, next) => {
  const validation = addEmployeeSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid employee data.",
      errors: validation.error.flatten(),
    });
  }

  const {
    employeeName, employeeId, email, password,
    role,
    managerId,
    isActive,
  } = validation.data;

  try {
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
  const { id } = req.params;
  const { isActive } = req.body || {};

  if (typeof isActive !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "isActive must be true or false.",
    });
  }

  try {
    const employee = await employeeService.updateEmployeeStatus(id, isActive);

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
