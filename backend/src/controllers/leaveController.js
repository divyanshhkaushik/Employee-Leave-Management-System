const leaveService = require("../services/leaveServices");
const leaveRequestSchema = require("../schema/leaveRequestSchema");
const validateRequest = require("../middleware/validationsss");
const { UnauthorizedError, ConflictError, BadRequestError, ForbiddenError, NotFoundError,} = require("../middleware/httpErrors");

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
    const validatedData = validateRequest(leaveRequestSchema, req.body);
    const result = await leaveService.createLeaveRequest(req.user.id, validatedData);

    if (!result.active_employee) {
      throw new UnauthorizedError("Authentication is no longer valid.");
    }

    if (!result.has_manager) {
      throw new ConflictError("Ask your administrator to assign you an approver before applying for leave.");
    }

    if (!result.active_leave_type) {
      throw new BadRequestError("Select an available leave type.");
    }

    if (!result.request) {
      throw new BadRequestError("This leave type only allows full days.");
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

const getEmployeeLeaveSnapshot = async (req, res, next) => {
  try {
    const year = new Date().getFullYear();
    const snapshot = await leaveService.getEmployeeLeaveSnapshot(
      req.user.employeeId,
      year
    );

    return res.status(200).json({ success: true, year, snapshot });
  } catch (error) {
    next(error);
  }
};

const getManagerLeaveRequests = async (req, res, next) => {
  try {
    const requests = await leaveService.getManagerLeaveRequests(req.user.employeeId);

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

const updateLeaveRequestStatus = async (req, res, next, status) => {
  try {
    if (req.user.role !== "manager") {
      throw new ForbiddenError("Only Managers can update Leave requests");
    }

    const requestId = Number(req.params.requestId);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      throw new BadRequestError("Invalid Leave Request ID");
    }

    const reviewerComment =
      typeof req.body?.reviewerComment === "string"
        ? req.body.reviewerComment.trim() || null
        : null;

    if (status === "rejected" && !reviewerComment) {
      throw new BadRequestError("A reviewer comment is required when rejecting leave.");
    }

    const result = await leaveService.updateLeaveRequestStatus(
      requestId,
      req.user.employeeId, //for reviewed_by Value
      req.user.employeeId, //for manager_id value
      status,
      reviewerComment
    );

    if (!result.ok) {
      switch (result.reason) {
        case "NOT_FOUND":
          throw new NotFoundError("Leave request not found or is no longer pending.");
        case "INSUFFICIENT_BALANCE":
          throw new ConflictError(
            "No current-year leave balance exists, or there is not enough leave available."
          );
        case "UPDATE_CONFLICT":
          throw new ConflictError("The leave request could not be updated.");
        case "INVALID_STATUS":
          throw new BadRequestError("Invalid leave request status.");
        default:
          throw new Error("Unknown leave request update result.");
      }
    }

    return res.status(200).json({
      success: true,
      request: result.request,
    });
  } catch (error) {
    next(error);
  }
};

const approveLeaveRequests = (req, res, next) =>
  updateLeaveRequestStatus(req, res, next, "approved");

const rejectLeaveRequests = (req, res, next) =>
  updateLeaveRequestStatus(req, res, next, "rejected");

module.exports = {
  getLeaveTypes,
  createLeaveRequest,
  getEmployeeLeaveRequests,
  getEmployeeLeaveSnapshot,
  getManagerLeaveRequests,
  approveLeaveRequests,
  rejectLeaveRequests,
};
