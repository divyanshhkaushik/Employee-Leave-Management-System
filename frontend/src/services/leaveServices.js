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

export const getManagerLeaveRequests = async (token) => {
  const data = await apiClient('/api/leave-requests/manager', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return data.requests || []
}