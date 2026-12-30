import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarDays } from 'lucide-react'
import Heading from '../../components/HeaderForRest.jsx'
import Footer from '../../components/Footer.jsx'
import SuccessPopup from '../../components/SuccessPopup.jsx'
import WorkspaceLayout from '../../components/WorkspaceLayout.jsx'
import { submitLeaveRequest, getLeaveTypes, getMyLeaveSnapshot } from '../../services/leaveServices.js'
import { getCurrentUser } from '../../services/authServices.js'
import { getUserSession, clearUserSession } from '../../utils/userSession.js'


const LeaveForm = () => {
  const navigate = useNavigate()

  const [employeeName, setEmployeeName] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [approverName, setApproverName] = useState('')
  const [approverRole, setApproverRole] = useState('')
  const [leaveTypes, setLeaveTypes] = useState([])
  const [leaveBalances, setLeaveBalances] = useState([])
  const [loadingLeaveTypes, setLoadingLeaveTypes] = useState(true)
  const [loadingLeaveBalances, setLoadingLeaveBalances] = useState(true)
  const [leaveTypesError, setLeaveTypesError] = useState('')
  const [leaveBalanceError, setLeaveBalanceError] = useState('')
  const [successModalOpen, setSuccessModalOpen] = useState(false)

  useEffect(() => {
    const fetchAuthenticatedUser = async () => {
      try {
        const { token } = getUserSession();
        if (!token) {
          clearUserSession();
          navigate('/login', { replace: true })
          return
        }

        const user = await getCurrentUser(token);

        setEmployeeName(user.employee_name || '')
        setEmployeeId(user.employee_id || '')
        setApproverName(user.approver_name || '')
        setApproverRole(user.approver_role || '')
      } catch (error) {
        console.error('Failed to fetch authenticated employee:', {
          name: error.name,
          message: error.message,
          error,
        });
        navigate('/login', { replace: true })
      }
    }

    fetchAuthenticatedUser()

    const loadLeaveTypes = async () => {
      const { token } = getUserSession();
      if (!token) {
          clearUserSession();
          navigate('/login', { replace: true })
          return
        }

      try {
        const leaveTypes = await getLeaveTypes(token);
        setLeaveTypes(leaveTypes)
      } catch(error) {
        setLeaveTypesError(error.message ||'Unable to load leave types.')
      } finally {
        setLoadingLeaveTypes(false)
      }
    }

    loadLeaveTypes()

    const loadLeaveBalances = async () => {
      const { token } = getUserSession()
      if (!token) {
        clearUserSession()
        navigate('/login', { replace: true })
        return
      }

      try {
        const result = await getMyLeaveSnapshot(token)
        setLeaveBalances(result.snapshot)
      } catch (error) {
        setLeaveBalanceError(error.message || 'Unable to load available leave balances.')
      } finally {
        setLoadingLeaveBalances(false)
      }
    }

    loadLeaveBalances()
  }, [navigate])

  const [leaveType, setLeaveType] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [dayLeaveTypes, setDayLeaveTypes] = useState({})
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const allowsHalfDays = leaveTypes.find((type) => String(type.id) === leaveType)?.allows_half_days

  const leaveDays = useMemo(() => {
    if (!startDate || !endDate) return []

    const start = new Date(`${startDate}T00:00:00`)
    const end = new Date(`${endDate}T00:00:00`)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return []

    const weekdays = []
    const current = new Date(start)

    while (current <= end) {
      const day = current.getDay()
      if (day !== 0 && day !== 6) {
        const year = current.getFullYear()
        const month = String(current.getMonth() + 1).padStart(2, '0')
        const date = String(current.getDate()).padStart(2, '0')
        weekdays.push(`${year}-${month}-${date}`)
      }
      current.setDate(current.getDate() + 1)
    }

    return weekdays
  }, [startDate, endDate])

  const totalDays = useMemo(() => {
    return leaveDays.reduce((total, date) => {
      const leaveForDay = dayLeaveTypes[date] || 'full'
      return total + (leaveForDay === 'full' ? 1 : 0.5)
    }, 0)
  }, [leaveDays, dayLeaveTypes])

  const clearForm = () => {
    setLeaveType('')
    setStartDate('')
    setEndDate('')
    setDayLeaveTypes({})
    setComment('')
    setSubmitted(false)
    setSuccessModalOpen(false)
    setFormError('')
  }

  const handleDayLeaveChange = (date, value) => {
    setDayLeaveTypes((previous) => ({
      ...previous,
      [date]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting || submitted || !employeeId || !leaveType) return
    if (leaveDays.length === 0) {
      setFormError('Please select at least one leave day.')
      return
    }

    const { token } = getUserSession();
    if (!token) {
          clearUserSession();
          navigate('/login', { replace: true })
          return
        }

    setFormError('')
    setIsSubmitting(true)
    try {
      await submitLeaveRequest(token, leaveType, startDate, endDate,
        leaveDays, dayLeaveTypes, comment)

      setIsSubmitting(false)
      setSubmitted(true)
      setSuccessModalOpen(true)
    } catch (error) {
      setFormError(error.message || 'Unable to submit your leave request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
 }

  const inputClass = 'h-12 w-full rounded-xl border border-[#D9E1DC] bg-[#FBFCFA] px-4 text-sm text-[#263E32] outline-none transition placeholder:text-[#9DA9A2] focus:border-[#284F3E] focus:ring-4 focus:ring-[#284F3E]/10'

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF6]">
      <Heading />

      <WorkspaceLayout>
        <main className="flex flex-1 justify-center px-5 py-8 sm:px-8 lg:py-12">
          <div className="w-full max-w-3xl">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#52665B] transition hover:text-[#284F3E]"
            >
              <ArrowLeft size={18} /> Back to dashboard
            </button>

            <form onSubmit={handleSubmit} className="rounded-[24px] border border-[#E4E9E5] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(38,62,50,0.10)] sm:px-10">
              <div className="mb-8">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#BA714B]">Leave request</p>
                <h1 className="mt-2 text-3xl font-bold text-[#263E32]">Apply for Leave</h1>
              </div>

              <SuccessPopup
                open={successModalOpen}
                title="Leave Request Submitted"
                message="Your leave request was submitted successfully."
                buttonText="Back to Dashboard"
                onButtonClick={() => navigate('/dashboard')}
              />

              {formError && (
                <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
                  {formError}
                </p>
              )}
              {leaveTypesError && (
                <p role="alert" className="mb-6 text-sm font-semibold text-red-800">{leaveTypesError}</p>
              )}

              <fieldset disabled={isSubmitting || submitted} className="grid min-w-0 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263E32]" htmlFor="employeeName">Employee Name</label>
                  <input id="employeeName" name="employeeName" value={employeeName} readOnly className={inputClass} />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263E32]" htmlFor="employeeId">Employee ID</label>
                  <input id="employeeId" name="employeeId" value={employeeId} readOnly className={inputClass} />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-[#263E32]" htmlFor="leaveType">Leave Type</label>
                  <select id="leaveType" value={leaveType} onChange={(event) => {
                    setLeaveType(event.target.value)
                    setDayLeaveTypes({})
                  }} disabled={loadingLeaveTypes || !leaveTypes.length} required className={inputClass}>
                    <option value="" disabled>{loadingLeaveTypes ? 'Loading leave types…' : 'Select a leave type'}</option>
                    {leaveTypes.map((type) => {
                      const balance = leaveBalances.find(
                        (item) => Number(item.leave_type_id) === Number(type.id)
                      )
                      const available = Number(balance?.available)
                      const balanceLabel = loadingLeaveBalances
                        ? '…'
                        : leaveBalanceError
                          ? 'unavailable'
                          : Number.isInteger(available)
                            ? String(available)
                            : (available || 0).toFixed(1)

                      return (
                        <option key={type.id} value={type.id}>
                          {type.leave_name} ({balanceLabel})
                        </option>
                      )
                    })}
                  </select>
                  <p className="mt-2 text-xs text-[#7A8B80]">
                    The number in parentheses is your remaining available leave days.
                  </p>
                  {leaveBalanceError && (
                    <p role="alert" className="mt-2 text-xs font-semibold text-amber-700">
                      {leaveBalanceError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263E32]" htmlFor="startDate">Start Date</label>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8B80]" size={18} />
                    <input id="startDate" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required className={`${inputClass} pl-12`} />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263E32]" htmlFor="endDate">End Date</label>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8B80]" size={18} />
                    <input id="endDate" type="date" min={startDate || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} required className={`${inputClass} pl-12`} />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263E32]" htmlFor="totalDays">Total Leave Days</label>
                  <input id="totalDays" value={totalDays || ''} placeholder="0" readOnly className={`${inputClass} cursor-default bg-[#F2F5F2] font-bold text-[#284F3E]`} />
                </div>

                {leaveDays.length > 0 ? (
                  <div className="sm:col-span-2">
                    <div className="mb-3 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#263E32]">Select leave for each day</p>
                        <p className="mt-1 text-xs text-[#7A8B80]">Saturday and Sunday are excluded automatically.</p>
                      </div>
                    </div>

                    <div className="grid gap-3">
                      {leaveDays.map((date) => {
                        const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })

                        return (
                          <div key={date} className="grid items-center gap-3 rounded-xl border border-[#E4E9E5] bg-[#FBFCFA] p-3 sm:grid-cols-[1fr_220px]">
                            <label htmlFor={`leave-${date}`} className="text-sm font-semibold text-[#263E32]">
                              {formattedDate}
                            </label>
                            <select
                              id={`leave-${date}`}
                              value={dayLeaveTypes[date] || 'full'}
                              onChange={(event) => handleDayLeaveChange(date, event.target.value)}
                              className={inputClass}
                            >
                              <option value="full">Full day</option>
                              <option value="morning" disabled={!allowsHalfDays}>Partial - Morning</option>
                              <option value="afternoon" disabled={!allowsHalfDays}>Partial - Afternoon</option>
                            </select>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : startDate && endDate ? (
                  <div className="sm:col-span-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  No working days are included in this date range.
                </div>
                ) : null}

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-[#263E32]" htmlFor="comment">Comment</label>
                  <textarea id="comment" rows="4" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a reason or any important details..." className="w-full resize-none rounded-xl border border-[#D9E1DC] bg-[#FBFCFA] px-4 py-3 text-sm text-[#263E32] outline-none transition placeholder:text-[#9DA9A2] focus:border-[#284F3E] focus:ring-4 focus:ring-[#284F3E]/10" />
                </div>
              </fieldset>

              <div className="mt-6 border-t border-[#EDF1EE] pt-5">
                <p className="text-xs font-medium text-[#7A8B80]">Approver</p>
                <p className="mt-1 text-sm font-normal text-[#52665B]">
                  {approverName
                    ? `${approverName}${approverRole ? ` — ${approverRole}` : ''}`
                    : 'No approver assigned'}
                </p>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={clearForm} disabled={isSubmitting} className="h-12 rounded-xl border border-[#C9D4CD] px-7 text-sm font-bold text-[#52665B] transition hover:border-[#284F3E] hover:bg-[#F4F7F2] disabled:opacity-50">
                  Clear
                </button>
                <button type="submit" disabled={isSubmitting || submitted || !employeeId || !leaveType} className="h-12 rounded-xl bg-[#284F3E] px-8 text-sm font-bold text-white shadow-[0_10px_24px_rgba(40,79,62,0.18)] transition hover:bg-[#1F4032] focus:outline-none focus:ring-4 focus:ring-[#284F3E]/20 disabled:opacity-50">
                  {isSubmitting ? 'Submitting…' : 'Submit Leave Request'}
                </button>
              </div>
            </form>
          </div>
        </main>
      </WorkspaceLayout>

      <Footer />
    </div>
  )
}

export default LeaveForm
