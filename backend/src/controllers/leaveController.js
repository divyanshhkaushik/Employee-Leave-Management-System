const leaveService = require("../services/leaveServices");
const leaveRequestSchema = require("../schema/leaveRequestSchema");

const getLeaveTypes = async (req, res) => {
  try {
    const leaveTypes = await leaveService.getLeaveTypes();
    return res.json({ leaveTypes });
  }catch (error) {
    next(error);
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
    next(error);
  }
};

const getEmployeeLeaveRequests = async (req, res) => {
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

const validateLeaveRequestDates = (startDate, endDate, dayDetails, dayCount, context) => {
  const startingDate = new Date(`${startDate}T00:00:00Z`);
  const endingDate = new Date(`${endDate}T00:00:00Z`);
  const selectedDates = new Set(dayDetails.map((day) => day.date));

  for (
    let date = new Date(startingDate);
    date <= endingDate;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const weekday = date.getUTCDay();

    if (weekday !== 0 && weekday !== 6) {
      selectedDates.delete(date.toISOString().slice(0, 10));
    }
  }

  if (selectedDates.size !== 0 || dayCount !== dayDetails.length) {
    context.addIssue({
      code: "custom",
      path: ["dayDetails"],
      message: "Select leave for each weekday in the date range exactly once.",
    });
  }
};

module.exports = { getLeaveTypes, createLeaveRequest, getEmployeeLeaveRequests, validateLeaveRequestDates };
