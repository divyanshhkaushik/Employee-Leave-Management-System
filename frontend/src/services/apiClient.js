import { ApiError } from './ApiError.js'
import { handleApiError } from './errorHandler.js'

const API_URL = import.meta.env.VITE_API_URL

export const apiClient = async (url, options = {}) => {
  let response

  try {
    response = await fetch(`${API_URL}${url}`, options)
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Unable to reach the server.')
  }

  let data = null

  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    if (import.meta.env.DEV) {
    console.error("API response error:", {
      status: response.status,
      statusText: response.statusText,
      data,
    });
  }
    const error = new ApiError(
      response.status,
      data?.code || data?.errorCode || 'UNKNOWN_ERROR',
      data?.message || 'An unexpected error occurred.'
    )

    handleApiError(error, url);
  }

  return data
}
