import { apiClient } from './apiClient.js'

export const addEmployee = (formData, token) =>
  apiClient('/api/admin/add-employee', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(formData),
  })

export const getEmployees = async (token) => {
  const data = await apiClient('/api/admin/employees', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return data.employees || []
}

export const updateEmployeeStatus = (employeeId, isActive, token) =>
  apiClient(`/api/admin/employees/${employeeId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ isActive }),
  })