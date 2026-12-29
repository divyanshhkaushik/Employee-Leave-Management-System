import { apiClient } from './apiClient.js'

export const submitLeaveRequest = (
  token,
  leaveType,
  startDate,
  endDate,
  leaveDays,
  dayLeaveTypes,
  comment
) =>
  apiClient('/api/leave-requests', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      leaveTypeId: Number(leaveType),
      startDate,
      endDate,
      dayDetails: leaveDays.map((date) => ({
        date,
        type: dayLeaveTypes[date] || 'full',
      })),
      comment,
    }),
  })

export const getLeaveTypes = async (token) => {
  const data = await apiClient('/api/leave-requests/types', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return data.leaveTypes || []
}

export const getMyLeaveRequests = async (token) => {
  const data = await apiClient('/api/leave-requests/my-requests', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return data.requests || []
}

export const getMyLeaveSnapshot = async (token) => {
  const data = await apiClient('/api/leave-requests/my-snapshot', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return {
    year: data.year,
    snapshot: data.snapshot || [],
  }
}

export const getManagerLeaveRequests = async (token) => {
  const data = await apiClient('/api/leave-requests/manager', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return data.requests || []
}

const updateLeaveRequestStatus = (
  token,
  requestId,
  action,
  reviewerComment
) =>
  apiClient(`/api/leave-requests/${requestId}/${action}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ reviewerComment }),
  });

export const approveLeaveRequest = (token, requestId, reviewerComment) =>
  updateLeaveRequestStatus(token, requestId, "approve", reviewerComment);

export const rejectLeaveRequest = (token, requestId, reviewerComment) =>
  updateLeaveRequestStatus(token, requestId, "reject", reviewerComment);