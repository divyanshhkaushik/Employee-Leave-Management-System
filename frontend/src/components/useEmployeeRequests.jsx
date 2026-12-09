import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export const formatLeaveDate = (value) => {
  if (!value) return '—'

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const formatLeaveStatus = (status) => {
  const normalized = String(status || 'pending').toLowerCase()
  return normalized.charAt(0).toUpperCase() + normalized.slice(1)
}

export const useEmployeeRequests = () => {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRequests = useCallback(async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      setLoading(false)
      navigate('/login', { replace: true })
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        'http://localhost:3000/api/leave-requests/my-requests',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login', { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load leave requests.')
      }

      setRequests(
        (data.requests || []).map((request) => ({
          id: `LR-${String(request.id).padStart(4, '0')}`,
          numericId: request.id,
          type: request.leave_name,
          startDate: formatLeaveDate(request.start_date),
          endDate: formatLeaveDate(request.end_date),
          days: Number(request.total_days),
          status: formatLeaveStatus(request.status),
          submitted: formatLeaveDate(request.created_at),
        }))
      )
    } catch (fetchError) {
      console.error('Unable to fetch employee leave requests:', fetchError)
      setError(fetchError.message || 'Unable to load leave requests.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  return {
    requests,
    loading,
    error,
    refetch: fetchRequests,
  }
}

export default useEmployeeRequests