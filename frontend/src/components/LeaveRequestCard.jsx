import { useNavigate } from 'react-router-dom'
import useEmployeeRequests from './useEmployeeRequests.jsx'

const LeaveRequestCard = () => {
  const navigate = useNavigate()
  const { requests, loading, error } = useEmployeeRequests()

  const recentRequests = requests.slice(0, 3)

  const statusStyles = {
    Pending: 'bg-[#FFF4DB] text-[#8A6214]',
    Approved: 'bg-[#E7F1EB] text-[#284F3E]',
    Rejected: 'bg-[#FBE8E5] text-[#A04A3D]',
  }

  return (
    <section className="bg-[#FAFAF6] px-5 pb-14 sm:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-[#263E32] sm:text-3xl">
            Your Recent Requests
          </h2>

          <button
            type="button"
            onClick={() => navigate('/employee/requests')}
            className="text-sm font-bold text-[#284F3E]"
          >
            View all
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#DDE5DE] bg-white">
          {loading ? (
            <p className="px-6 py-8 text-sm text-[#718078]">
              Loading requests...
            </p>
          ) : error ? (
            <p className="px-6 py-8 text-sm font-semibold text-red-700">
              {error}
            </p>
          ) : recentRequests.length === 0 ? (
            <p className="px-6 py-8 text-sm text-[#718078]">
              No leave requests found.
            </p>
          ) : (
            recentRequests.map((request, index) => (
              <article
                key={request.id}
                className={`grid items-center gap-4 px-5 py-5 sm:grid-cols-[1.2fr_1fr_auto] sm:px-7 ${
                  index !== recentRequests.length - 1
                    ? 'border-b border-[#E8ECE8]'
                    : ''
                }`}
              >
                <div>
                  <h3 className="font-bold text-[#263E32]">{request.type}</h3>
                  <p className="mt-1 text-sm text-[#52665B]">
                    {request.startDate === request.endDate
                      ? request.startDate
                      : `${request.startDate} - ${request.endDate}`}
                  </p>
                </div>

                <p className="text-sm text-[#52665B]">
                  {request.days} {request.days === 1 ? 'day' : 'days'}
                </p>

                <span
                  className={`justify-self-start rounded-full px-3 py-1.5 text-xs font-semibold sm:justify-self-end ${
                    statusStyles[request.status] || 'bg-[#EDF1EE] text-[#52665B]'
                  }`}
                >
                  {request.status}
                </span>

                {request.reviewerComment && (
                  <div className="rounded-xl bg-[#F5F7F4] px-4 py-3 text-sm text-[#52665B] sm:col-span-3">
                    <p className="font-bold text-[#263E32]">
                      Reviewer comment
                      {request.reviewedAt && (
                        <span className="ml-2 font-normal text-[#718078]">
                          · {request.reviewedAt}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap">{request.reviewerComment}</p>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

export default LeaveRequestCard
