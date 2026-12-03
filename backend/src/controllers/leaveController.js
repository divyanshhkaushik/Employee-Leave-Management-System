const leaveService = require("../services/leaveServices");
const leaveRequestSchema = require("../schema/leaveRequestSchema");

const getLeaveTypes = async (req, res) => {
  try {
    const leaveTypes = await leaveService.getLeaveTypes();
    return res.json({ leaveTypes });
  }catch (error) {
    console.error("Failed to fetch leave:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load leave types.",
    });
  }
};

const createLeaveRequest = async (req, res) => {
  const validation = leaveRequestSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ message: validation.error.issues[0].message });
  }

  try {
    const result = await leaveService.createLeaveRequest(req.user.id, validation.data);
    if (!result.active_employee) {
      return res.status(401).json({ message: "Authentication is no longer valid." });
    }
    if (!result.has_manager) {
      return res.status(409).json({ message: "Ask your administrator to assign you an approver before applying for leave." });
    }
    if (!result.active_leave_type) {
      return res.status(400).json({ message: "Select an available leave type." });
    }
    if (!result.request) {
      return res.status(400).json({ message: "This leave type only allows full days." });
    }

    return res.status(201).json({ request: result.request });
  } catch (error) {
    console.error("Failed to fetch:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit your leave request.",
    });
  }
};

module.exports = { getLeaveTypes, createLeaveRequest };
