import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Plus, Search } from 'lucide-react'
import LeaveImg from '../../assets/LeaveRequestsImg.png'
import Heading from '../../components/HeaderForRest.jsx'
import Footer from '../../components/Footer.jsx'
import WorkspaceLayout from '../../components/WorkspaceLayout.jsx'
import useEmployeeRequests from '../../components/useEmployeeRequests.jsx'

const statusStyles = {
  Pending: 'bg-[#FFF4DB] text-[#8A6214]',
  Approved: 'bg-[#E7F1EB] text-[#284F3E]',
  Rejected: 'bg-[#FBE8E5] text-[#A04A3D]',
}

const EmployeeRequests = () => {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const { requests, loading, error } = useEmployeeRequests()

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return requests.filter((request) => {
      const matchesStatus = activeFilter === 'All' || request.status === activeFilter
      const matchesSearch = !query ||
        String(request.type || '').toLowerCase().includes(query) ||
        String(request.id || '').toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [activeFilter, searchQuery, requests])

  const counts = {
    All: requests.length,
    Pending: requests.filter((request) => request.status === 'Pending').length,
    Approved: requests.filter((request) => request.status === 'Approved').length,
    Rejected: requests.filter((request) => request.status === 'Rejected').length,
  }

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#FAFAF6]">
      <Heading />

      <WorkspaceLayout>
        <main className="flex-1 px-5 py-8 sm:px-12 lg:px-20 lg:py-12">
          <div className="mx-auto w-full max-w-7xl">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#52665B] transition hover:text-[#284F3E]"
            >
              <ArrowLeft size={18} /> Back to dashboard
            </button>

            <section className="grid items-center gap-8 rounded-[28px] border border-[#E4E9E5] bg-white px-6 py-7 shadow-[0_16px_50px_rgba(38,62,50,0.07)] sm:px-10 md:grid-cols-[1fr_0.9fr] lg:px-12">
              <div>
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#BA714B]">
                  Leave Requests
                </p>
                <h1 className="text-4xl font-bold leading-tight text-[#263E32] sm:text-5xl">
                  Your Requests
                </h1>
                <p className="mt-4 max-w-lg text-base leading-7 text-[#52665B]">
                  Review your leave history and keep track of every request.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/leave-form')}
                  className="mt-6 flex h-12 items-center gap-2 rounded-lg bg-[#284F3E] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(40,79,62,0.16)] transition hover:bg-[#1F4032]"
                >
                  <Plus size={18} /> Apply for Leave
                </button>
              </div>

              <div className="flex justify-center md:justify-end">
                <img
                  src={LeaveImg}
                  alt="Employee managing leave requests"
                  className="h-auto w-full max-w-[510px] object-contain"
                />
              </div>
            </section>

            <section className="mt-8">
              <h2 className="mb-5 text-2xl font-bold text-[#263E32]">Request Overview</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {['All', 'Pending', 'Approved', 'Rejected'].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-2xl border p-5 text-left transition ${
                      activeFilter === filter
                        ? 'border-[#284F3E] bg-[#284F3E] text-white shadow-[0_10px_24px_rgba(40,79,62,0.14)]'
                        : 'border-[#E1E8E3] bg-white text-[#263E32] hover:border-[#AEBDB4]'
                    }`}
                  >
                    <p className={`text-sm font-semibold ${activeFilter === filter ? 'text-white/75' : 'text-[#718078]'}`}>
                      {filter}
                    </p>
                    <p className="mt-2 text-3xl font-bold">{counts[filter]}</p>
                  </button>
                ))}
              </div>
            </section>

            <section className="mt-9">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-2xl font-bold text-[#263E32]">Leave History</h2>

                <label className="relative block w-full sm:w-72">
                  <span className="sr-only">Search leave requests</span>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#718078]" size={18} />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search requests"
                    className="h-11 w-full rounded-xl border border-[#D9E1DC] bg-white pl-10 pr-4 text-sm text-[#263E32] outline-none transition placeholder:text-[#9DA9A2] focus:border-[#284F3E] focus:ring-4 focus:ring-[#284F3E]/10"
                  />
                </label>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#DDE5DE] bg-white">
                {loading ? (
                  <div className="px-6 py-14 text-center text-sm text-[#718078]">
                    Loading leave requests...
                  </div>
                ) : error ? (
                  <div className="px-6 py-14 text-center">
                    <p className="font-bold text-red-700">{error}</p>
                  </div>
                ) : filteredRequests.length > 0 ? filteredRequests.map((request, index) => (
                  <article
                    key={request.id}
                    className={`grid gap-5 px-5 py-5 sm:px-7 md:grid-cols-[1.4fr_1fr_0.7fr_auto] md:items-center ${
                      index !== filteredRequests.length - 1 ? 'border-b border-[#E8ECE8]' : ''
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A9A91]">{request.id}</p>
                      <h3 className="mt-1 font-bold text-[#263E32]">{request.type}</h3>
                      <p className="mt-1 text-xs text-[#718078]">Submitted {request.submitted}</p>
                    </div>

                    <div className="flex items-start gap-3 text-sm text-[#52665B]">
                      <CalendarDays className="mt-0.5 shrink-0 text-[#284F3E]" size={18} />
                      <div>
                        <p>{request.startDate}</p>
                        <p>{request.startDate === request.endDate ? 'One day' : `to ${request.endDate}`}</p>
                      </div>
                    </div>

                    <p className="text-sm font-semibold text-[#52665B]">
                      {request.days} {request.days === 1 ? 'day' : 'days'}
                    </p>

                    <span className={`justify-self-start rounded-full px-3 py-1.5 text-xs font-bold md:justify-self-end ${statusStyles[request.status] || 'bg-[#EDF1EE] text-[#52665B]'}`}>
                      {request.status}
                    </span>

                    {request.reviewerComment && (
                      <div className="rounded-xl bg-[#F5F7F4] px-4 py-3 text-sm text-[#52665B] md:col-span-4">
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
                )) : (
                  <div className="px-6 py-14 text-center">
                    <p className="font-bold text-[#263E32]">No requests found</p>
                    <p className="mt-2 text-sm text-[#718078]">Try a different search or status filter.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </WorkspaceLayout>

      <Footer />
    </div>
  )
}

export default EmployeeRequests
