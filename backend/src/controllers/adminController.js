const employeeService = require("../services/employeeServices");
const addEmployeeSchema = require("../schema/addEmployeeSchema");

const addEmployee = async (req, res) => {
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
    const employees = await employeeService.getEmployees();

    return res.status(200).json({
      success: true,
      employees,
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
    console.error("Failed to update employee status:", error);
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = { addEmployee, getEmployees, updateEmployeeStatus };
