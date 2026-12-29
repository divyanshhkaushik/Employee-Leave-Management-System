import { useEffect, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { getMyLeaveSnapshot } from '../services/leaveServices.js'
import { getUserSession } from '../utils/userSession.js'

const formatDays = (value) => {
  const days = Number(value) || 0
  return Number.isInteger(days) ? String(days) : days.toFixed(1)
}

const EmployeeDashboardsCard = () => {
  const [snapshot, setSnapshot] = useState([])
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const refreshSnapshotRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    let requestInFlight = false

    const loadSnapshot = async () => {
      if (requestInFlight) return
      requestInFlight = true
      setRefreshing(true)

      try {
        const { token } = getUserSession()
        if (!token) throw new Error('Your session has expired. Please sign in again.')

        const result = await getMyLeaveSnapshot(token)
        if (!cancelled) {
          setYear(result.year)
          setSnapshot(result.snapshot)
          setError('')
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || 'Unable to load your leave balances.')
        }
      } finally {
        requestInFlight = false
        if (!cancelled) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    }

    refreshSnapshotRef.current = loadSnapshot
    loadSnapshot()
    const intervalId = window.setInterval(loadSnapshot, 30_000)
    window.addEventListener('focus', loadSnapshot)

    return () => {
      cancelled = true
      refreshSnapshotRef.current = null
      window.clearInterval(intervalId)
      window.removeEventListener('focus', loadSnapshot)
    }
  }, [])

  return (
    <section className="bg-[#FAFAF6] px-5 pb-14 sm:px-12 lg:px-20">
      <div className="mx-auto mb-7 flex max-w-7xl items-center justify-between gap-4">
        <h2 className="text-left text-2xl font-bold text-[#263E32] sm:text-3xl">
          Your Leave Snapshot - {year}
        </h2>
        <button
          type="button"
          onClick={() => refreshSnapshotRef.current?.()}
          disabled={refreshing}
          aria-label="Refresh leave balances"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9E1DC] bg-white text-[#52665B] transition hover:bg-[#F4F7F2] disabled:opacity-60"
        >
          <RefreshCw size={17} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && (
        <p role="alert" className="mx-auto mb-5 max-w-7xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
        {loading ? (
          <p className="text-sm text-[#52665B]">Loading leave balances...</p>
        ) : snapshot.length === 0 ? (
          <p className="text-sm text-[#52665B]">No active leave types found.</p>
        ) : snapshot.map((card) => {
          const entitled = Number(card.entitled) || 0
          const taken = Number(card.taken) || 0
          const available = Number(card.available) || 0
          const progress = entitled === 0 ? 0 : Math.min((taken / entitled) * 100, 100)

          return (
            <article
              key={card.leave_type_id}
              className="rounded-2xl border border-[#DDE5DE] bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-bold text-[#263E32]">{card.leave_name}</h3>
                <p className="shrink-0 text-sm font-light text-[#52665B]">
                  {formatDays(entitled)} entitled
                </p>
              </div>

              <p className="mt-5 flex items-center gap-3 text-base text-[#52665B]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#284F3E]" />
                <span>{formatDays(available)} available</span>
              </p>

              <div
                className="mt-6 h-2.5 overflow-hidden rounded-full bg-[#E6ECE7]"
                role="progressbar"
                aria-label={`${card.leave_name}: ${formatDays(taken)} taken out of ${formatDays(entitled)} entitled`}
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={Math.round(progress)}
              >
                <div
                  className="h-full rounded-full bg-[#284F3E] transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-2 text-right text-xs font-light text-[#52665B]">
                {formatDays(taken)} taken / {formatDays(entitled)} entitled
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default EmployeeDashboardsCard
