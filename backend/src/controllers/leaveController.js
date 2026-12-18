const leaveService = require("../services/leaveServices");
const leaveRequestSchema = require("../schema/leaveRequestSchema");
const validateRequest = require("../middleware/validationsss");

const getLeaveTypes = async (req, res,next) => {
  try {
    const leaveTypes = await leaveService.getLeaveTypes();
    return res.json({ leaveTypes });
  }catch (error) {
    next(error);
  }
};

const createLeaveRequest = async (req, res, next) => {
    

  try {
    const validatedData = validateRequest(
    leaveRequestSchema,
    req.body
    );
    
    const result = await leaveService.createLeaveRequest(req.user.id, validatedData);
    if (!result.active_employee) {
      return res.status(401).json({
        success: false,
         message: "Authentication is no longer valid." 
      });
    }
    if (!result.has_manager) {
      return res.status(409).json({
        success: false,
        message: "Ask your administrator to assign you an approver before applying for leave."
     });
    }
    if (!result.active_leave_type) {
      return res.status(400).json({
        success: false,
        message: "Select an available leave type." });
    }
    if (!result.request) {
      return res.status(400).json({
        success: false,
        message: "This leave type only allows full days." });
    }

    return res.status(201).json({ request: result.request });
  } catch (error) {
    next(error);
  }
};

const getEmployeeLeaveRequests = async (req, res, next) => {
  try {
    const requests = await leaveService.getEmployeeLeaveRequests(req.user.id);

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

const getManagerLeaveRequests = async (req, res, next) => {
  try {
    const requests = await leaveService.getManagerLeaveRequests(
      req.user.employeeId
    );

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaveTypes, createLeaveRequest, getEmployeeLeaveRequests, getManagerLeaveRequests };
