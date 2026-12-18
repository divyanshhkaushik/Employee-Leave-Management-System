import { apiClient } from './apiClient.js'

export const loginUser = (email, password) =>
  apiClient('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: email.trim(),
      password,
    }),
  })

export const getCurrentUser = async (token) => {
  const data = await apiClient('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return data.user
}