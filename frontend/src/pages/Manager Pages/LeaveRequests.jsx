import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarDays, RefreshCw, Search } from 'lucide-react'
import Footer from '../../components/Footer.jsx'
import Heading from '../../components/HeaderForRest.jsx'
import WorkspaceLayout from '../../components/WorkspaceLayout.jsx'
import { getManagerLeaveRequests, approveLeaveRequest, rejectLeaveRequest } from '../../services/leaveServices.js'
import { getUserSession } from '../../utils/userSession.js'

const filters = ['All', 'Pending', 'Approved', 'Rejected']

const statusStyles = {
	pending: 'bg-[#FFF4DB] text-[#8A6214]',
	approved: 'bg-[#E7F1EB] text-[#284F3E]',
	rejected: 'bg-[#FBE8E5] text-[#A04A3D]',
}

const formatDate = (value) => {
	if (!value) return '—'

	const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
	if (Number.isNaN(date.getTime())) return '—'

	return date.toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	})
}

const normalizeStatus = (status) => {
	const value = String(status || 'pending').trim().toLowerCase()
	return value.charAt(0).toUpperCase() + value.slice(1)
}

const LeaveRequests = () => {
	const navigate = useNavigate()
	const [requests, setRequests] = useState([])
	const [activeFilter, setActiveFilter] = useState('Pending')
	const [searchQuery, setSearchQuery] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [selectedRequest, setSelectedRequest] = useState(null)
	const [reviewerComment, setReviewerComment] = useState('')
	const [updating, setUpdating] = useState(false)

	const fetchRequests = useCallback(async () => {
		const { token } = getUserSession()

		if (!token) {
			setLoading(false)
			navigate('/login', { replace: true })
			return
		}

		setLoading(true)
		setError('')

		try {
			const results = await getManagerLeaveRequests(token)
			setRequests(results.map((request) => ({
				...request,
				employeeName: request.employee_name || 'Employee',
				employeeId: request.employee_id || '—',
				leaveType: request.leave_name || 'Leave',
				startDate: request.start_date,
				endDate: request.end_date,
				totalDays: Number(request.total_days ?? 0),
				status: normalizeStatus(request.status),
			})))
		} catch (fetchError) {
			setError(fetchError.message || 'Unable to load team leave requests.')
		} finally {
			setLoading(false)
		}
	}, [navigate])

	useEffect(() => {
		fetchRequests()
	}, [fetchRequests])

	const counts = useMemo(() => ({
		All: requests.length,
		Pending: requests.filter((request) => request.status === 'Pending').length,
		Approved: requests.filter((request) => request.status === 'Approved').length,
		Rejected: requests.filter((request) => request.status === 'Rejected').length,
	}), [requests])

	const filteredRequests = useMemo(() => {
		const query = searchQuery.trim().toLowerCase()

		return requests.filter((request) => {
			const matchesStatus = activeFilter === 'All' || request.status === activeFilter
			const searchable = [request.id, request.employeeName, request.employeeId, request.leaveType]
				.join(' ')
				.toLowerCase()

			return matchesStatus && (!query || searchable.includes(query))
		})
	}, [activeFilter, requests, searchQuery])

	const openRequestDetails = (request) => {
		setSelectedRequest(request)
		setReviewerComment(request.reviewer_comment || '')
		setError('')
	}

	const closeRequestDetails = () => {
		if (updating) return

		setSelectedRequest(null)
		setReviewerComment('')
	}

	const handleReview = async (status) => {
		if (!selectedRequest) return

		const comment = reviewerComment.trim()

		if (status === 'rejected' && !comment) {
			setError('Reviewer comment is required when rejecting a request.')
			return
		}

		const { token } = getUserSession()

		if (!token) {
			navigate('/login', { replace: true })
			return
		}

		setUpdating(true)
		setError('')

		try {
			if (status === 'approved') {
				await approveLeaveRequest(token, selectedRequest.id, comment)
			} else {
				await rejectLeaveRequest(token, selectedRequest.id, comment)
			}

			setSelectedRequest(null)
			setReviewerComment('')
			await fetchRequests()
		} catch (updateError) {
			setError(updateError.message || 'Unable to update the leave request.')
		} finally {
			setUpdating(false)
		}
	}

	return (
		<div id="top" className="flex min-h-screen flex-col bg-[#FAFAF6]">
			<Heading />

			<WorkspaceLayout>
				<main className="flex-1 px-5 py-8 sm:px-12 lg:px-20 lg:py-12">
					<div className="mx-auto w-full max-w-7xl">
						<button
							type="button"
							onClick={() => navigate('/manager/dashboard')}
							className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#52665B] transition hover:text-[#284F3E]"
						>
							<ArrowLeft size={18} /> Back to manager dashboard
						</button>

						<section className="rounded-[24px] border border-[#E4E9E5] bg-white p-6 shadow-[0_20px_60px_rgba(38,62,50,0.08)] sm:p-8">
							<div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
								<div>
									<p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#BA714B]">
										Team management
									</p>
									<h1 className="mt-2 text-3xl font-bold text-[#263E32]">Leave Requests</h1>
									<p className="mt-2 text-sm text-[#718078]">
										Review leave requests submitted by your team.
									</p>
								</div>

								<div className="flex gap-3">
									<label className="relative flex-1 sm:w-72">
										<span className="sr-only">Search team leave requests</span>
										<Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8B80]" size={18} />
										<input
											type="search"
											value={searchQuery}
											onChange={(event) => setSearchQuery(event.target.value)}
											placeholder="Search requests"
											className="h-12 w-full rounded-xl border border-[#D9E1DC] bg-[#FBFCFA] pl-12 pr-4 text-sm text-[#263E32] outline-none focus:border-[#284F3E] focus:ring-4 focus:ring-[#284F3E]/10"
										/>
									</label>
									<button
										type="button"
										onClick={fetchRequests}
										disabled={loading}
										aria-label="Refresh leave requests"
										className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D9E1DC] text-[#52665B] transition hover:bg-[#F4F7F2] disabled:cursor-not-allowed disabled:opacity-50"
									>
										<RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
									</button>
								</div>
							</div>

							<div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
								{filters.map((filter) => (
									<button
										key={filter}
										type="button"
										onClick={() => setActiveFilter(filter)}
										aria-pressed={activeFilter === filter}
										className={`rounded-xl border px-4 py-3 text-left transition ${
											activeFilter === filter
												? 'border-[#284F3E] bg-[#284F3E] text-white'
												: 'border-[#E1E8E3] bg-white text-[#263E32] hover:border-[#AEBDB4]'
										}`}
									>
										<span className="text-sm font-semibold">{filter}</span>
										<span className="ml-2 text-sm opacity-75">{counts[filter]}</span>
									</button>
								))}
							</div>

							{error && (
								<div role="alert" className="mt-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
									<span>{error}</span>
									<button type="button" onClick={fetchRequests} className="font-bold underline">
										Try again
									</button>
								</div>
							)}

							<div className="mt-6 overflow-hidden rounded-xl border border-[#E4E9E5]">
								{loading ? (
									<div className="px-6 py-14 text-center text-sm text-[#718078]" role="status">
										Loading team leave requests...
									</div>
								) : filteredRequests.length > 0 ? (
									<div className="divide-y divide-[#EDF1EE]">
										{filteredRequests.map((request) => (
											<article
												key={request.id}
												role="button"
												tabIndex={0}
												onClick={() => openRequestDetails(request)}
												onKeyDown={(event) => {
													if (event.key === 'Enter' || event.key === ' ') {
														event.preventDefault()
														openRequestDetails(request)
													}
												}}
												className="cursor-pointer grid gap-4 px-5 py-5 transition hover:bg-[#FAFCF9] sm:px-6 lg:grid-cols-[1.2fr_1fr_0.8fr_auto] lg:items-center"
											>
												<div>
													<p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8A9A91]">
														Request #{request.id}
													</p>
													<h2 className="mt-1 font-bold text-[#263E32]">{request.employeeName}</h2>
													<p className="mt-1 text-sm text-[#718078]">ID: {request.employeeId} · {request.leaveType}</p>
												</div>

												<div className="flex items-start gap-3 text-sm text-[#52665B]">
													<CalendarDays className="mt-0.5 shrink-0 text-[#284F3E]" size={18} />
													<div>
														<p>{formatDate(request.startDate)}</p>
														<p>{request.startDate === request.endDate ? 'One day' : `to ${formatDate(request.endDate)}`}</p>
													</div>
												</div>

												<div className="text-sm text-[#52665B]">
													<p className="font-semibold">{request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}</p>
													{request.reason && <p className="mt-1 line-clamp-2 text-xs text-[#718078]">{request.reason}</p>}
												</div>

												<span className={`justify-self-start rounded-full px-3 py-1.5 text-xs font-bold lg:justify-self-end ${statusStyles[request.status.toLowerCase()] || 'bg-[#EDF1EE] text-[#52665B]'}`}>
													{request.status}
												</span>
											</article>
										))}
									</div>
								) : (
									<div className="px-6 py-14 text-center">
										<p className="font-bold text-[#263E32]">No leave requests found</p>
										<p className="mt-2 text-sm text-[#718078]">
											{requests.length ? 'Try another status or search term.' : 'Requests from your team will appear here.'}
										</p>
									</div>
								)}
							</div>
						</section>
					</div>
				</main>
			</WorkspaceLayout>

			<Footer />

			{selectedRequest && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-[#263E32]/40 px-5"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget) closeRequestDetails()
					}}
				>
					<section
						role="dialog"
						aria-modal="true"
						aria-labelledby="leave-request-title"
						className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl sm:p-8"
					>
						<div className="flex items-start justify-between gap-4">
							<div>
								<p className="text-xs font-bold uppercase tracking-[0.12em] text-[#8A9A91]">
									Request #{selectedRequest.id}
								</p>
								<h2
									id="leave-request-title"
									className="mt-2 text-2xl font-bold text-[#263E32]"
								>
									{selectedRequest.employeeName}
								</h2>
							</div>

							<button
								type="button"
								onClick={closeRequestDetails}
								disabled={updating}
								className="rounded-lg border border-[#D9E1DC] px-3 py-2 text-sm font-semibold text-[#52665B]"
							>
								Close
							</button>
						</div>

						<div className="mt-6 grid gap-4 rounded-xl border border-[#E4E9E5] p-5 sm:grid-cols-2">
							<div>
								<p className="text-xs font-bold uppercase text-[#8A9A91]">Employee ID</p>
								<p className="mt-1 text-sm font-semibold text-[#263E32]">
									{selectedRequest.employeeId}
								</p>
							</div>

							<div>
								<p className="text-xs font-bold uppercase text-[#8A9A91]">Leave Type</p>
								<p className="mt-1 text-sm font-semibold text-[#263E32]">
									{selectedRequest.leaveType}
								</p>
							</div>

							<div>
								<p className="text-xs font-bold uppercase text-[#8A9A91]">Duration</p>
								<p className="mt-1 text-sm font-semibold text-[#263E32]">
									{formatDate(selectedRequest.startDate)} - {formatDate(selectedRequest.endDate)}
								</p>
							</div>

							<div>
								<p className="text-xs font-bold uppercase text-[#8A9A91]">Total Days</p>
								<p className="mt-1 text-sm font-semibold text-[#263E32]">
									{selectedRequest.totalDays}
								</p>
							</div>

							<div className="sm:col-span-2">
								<p className="text-xs font-bold uppercase text-[#8A9A91]">Employee Reason</p>
								<p className="mt-1 text-sm text-[#52665B]">
									{selectedRequest.reason || 'No reason provided'}
								</p>
							</div>
						</div>

						{selectedRequest.status === 'Pending' ? (
							<div className="mt-6">
								<label
									htmlFor="reviewerComment"
									className="mb-2 block text-sm font-semibold text-[#263E32]"
								>
									Reviewer Comment
								</label>
								<textarea
									id="reviewerComment"
									rows="4"
									value={reviewerComment}
									onChange={(event) => setReviewerComment(event.target.value)}
									placeholder="Add comments for approval or rejection..."
									className="w-full rounded-xl border border-[#D9E1DC] px-4 py-3 text-sm outline-none focus:border-[#284F3E] focus:ring-4 focus:ring-[#284F3E]/10"
								/>

								<div className="mt-5 flex justify-end gap-3">
									<button
										type="button"
										disabled={updating}
										onClick={() => handleReview('rejected')}
										className="rounded-xl border border-[#A04A3D] px-5 py-3 text-sm font-bold text-[#A04A3D] disabled:opacity-50"
									>
										Reject
									</button>

									<button
										type="button"
										disabled={updating}
										onClick={() => handleReview('approved')}
										className="rounded-xl bg-[#284F3E] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
									>
										{updating ? 'Updating...' : 'Approve'}
									</button>
								</div>
							</div>
						) : (
							<div className="mt-6 rounded-xl bg-[#F4F7F2] p-4">
								<p className="text-xs font-bold uppercase text-[#8A9A91]">
									Reviewer Comment
								</p>
								<p className="mt-1 text-sm text-[#52665B]">
									{selectedRequest.reviewer_comment || 'No reviewer comment'}
								</p>
							</div>
						)}
					</section>
				</div>
			)}
		</div>
	)
}

export default LeaveRequests
