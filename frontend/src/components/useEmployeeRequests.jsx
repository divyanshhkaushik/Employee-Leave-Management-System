import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUserSession } from '../utils/userSession.js'
import { getMyLeaveRequests } from '../services/leaveServices.js'

export const formatLeaveDate = (value) => {
  if (!value) return '—'

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const formatLeaveStatus = (status) => {
  const normalized = String(status || 'pending').trim().toLowerCase() //to handle null values
  return normalized.charAt(0).toUpperCase() + normalized.slice(1)
}

export const useEmployeeRequests = () => {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRequests = useCallback(async () => {
    const { token } = getUserSession()

    if (!token) {
      setLoading(false)
      navigate('/login', { replace: true })
      return
    }

    try {
      setLoading(true)
      setError('')

      const fetchedRequests = await getMyLeaveRequests(token)
      setRequests(
        fetchedRequests.map((request) => ({
          id: String(request.id ?? ''),
          type: request.leave_name || 'Leave',
          submitted: formatLeaveDate(request.created_at),
          startDate: formatLeaveDate(request.start_date),
          endDate: formatLeaveDate(request.end_date),
          days: Number(request.total_days ?? 0),
          status: formatLeaveStatus(request.status),
          reviewerComment: request.reviewer_comment?.trim() || '',
          reviewedAt: request.reviewed_at
            ? formatLeaveDate(request.reviewed_at)
            : '',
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