import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, RefreshCw, Search } from 'lucide-react'
import Heading from '../../components/HeaderForRest.jsx'
import Footer from '../../components/Footer.jsx'

const ManageEmployees = () => {
  const navigate = useNavigate()
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchEmployees = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('http://localhost:3000/api/admin/employees', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })
      const data = await response.json()

      if (!response.ok) {
        console.log('Status:', response.status)
        console.log('Status text:', response.statusText)
        console.log('Backend message:', data.message)
        console.log('Full response:', {
          status: response.status,
          statusText: response.statusText,
          data,
        })
        if (response.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/login', { replace: true })
        }
        throw new Error(data.message || 'Unable to load employees.')
      }

      setEmployees(data.employees || [])
    } catch (fetchError) {
      console.log('Full response:', {
        status: fetchError.response?.status,
        statusText: fetchError.message,
        data,
      })
      setError(fetchError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  const toggleStatus = async (employee) => {
    const nextStatus = !employee.is_active

    setEmployees((current) =>
      current.map((item) =>
        item.id === employee.id ? { ...item, is_active: nextStatus } : item
      )
    )

    try {
      const response = await fetch(
        `http://localhost:3000/api/admin/employees/${employee.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ isActive: nextStatus }),
        }
      )
      const data = await response.json()

      if (!response.ok) {
        console.log('Status:', response.status)
        console.log('Status text:', response.statusText)
        console.log('Backend message:', data.message)
        console.log('Full response:', {
          status: response.status,
          statusText: response.statusText,
          data,
        })

        if (response.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/login', { replace: true })
        }
        throw new Error(data.message || 'Unable to update employee status.')
      }

      setEmployees((current) =>
        current.map((item) =>
          item.id === employee.id ? data.employee : item
        )
      )
    } catch (updateError) {
      setEmployees((current) =>
        current.map((item) =>
          item.id === employee.id ? { ...item, is_active: employee.is_active } : item
        )
      )
      setError(updateError.message)
    }
  }

  const filteredEmployees = employees.filter((employee) => {
    const searchValue = search.toLowerCase()
    return [employee.employee_name, employee.employee_id, employee.email, employee.role]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(searchValue))
  })

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#FAFAF6]">
      <Heading />

      <main className="flex-1 px-5 py-8 sm:px-8 lg:py-12">
        <div className="mx-auto w-full max-w-7xl">
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#52665B] transition hover:text-[#284F3E]"
          >
            <ArrowLeft size={18} /> Back to admin dashboard
          </button>

          <section className="rounded-[24px] border border-[#E4E9E5] bg-white p-6 shadow-[0_20px_60px_rgba(38,62,50,0.08)] sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#BA714B]">Employee management</p>
                <h1 className="mt-2 text-3xl font-bold text-[#263E32]">Manage Employees</h1>
              </div>

              <div className="flex gap-3">
                <div className="relative flex-1 sm:w-72">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8B80]" size={18} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search employees"
                    className="h-12 w-full rounded-xl border border-[#D9E1DC] bg-[#FBFCFA] pl-12 pr-4 text-sm text-[#263E32] outline-none focus:border-[#284F3E] focus:ring-4 focus:ring-[#284F3E]/10"
                  />
                </div>
                <button
                  type="button"
                  onClick={fetchEmployees}
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9E1DC] text-[#52665B] transition hover:bg-[#F4F7F2]"
                  aria-label="Refresh employees"
                >
                  <RefreshCw size={18} />
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <div className="mt-6 overflow-x-auto rounded-xl border border-[#E4E9E5]">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-[#F4F7F2] text-xs uppercase tracking-[0.08em] text-[#52665B]">
                  <tr>
                    <th className="px-5 py-4">Employee</th>
                    <th className="px-5 py-4">Employee ID</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1EE]">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-5 py-10 text-center text-sm text-[#718078]">Loading employees...</td>
                    </tr>
                  ) : filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-5 py-10 text-center text-sm text-[#718078]">No employees found.</td>
                    </tr>
                  ) : filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="text-sm text-[#52665B]">
                      <td className="px-5 py-4 font-semibold text-[#263E32]">{employee.employee_name || '—'}</td>
                      <td className="px-5 py-4">{employee.employee_id || '—'}</td>
                      <td className="px-5 py-4">{employee.email}</td>
                      <td className="px-5 py-4 capitalize">{employee.role || 'employee'}</td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(employee.is_active)}
                          onClick={() => toggleStatus(employee)}
                          className="flex items-center gap-3"
                        >
                          <span className={`relative h-6 w-11 rounded-full transition ${employee.is_active ? 'bg-[#284F3E]' : 'bg-[#C9D4CD]'}`}>
                            <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${employee.is_active ? 'left-6' : 'left-1'}`} />
                          </span>
                          <span className="min-w-16 font-semibold">
                            {employee.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default ManageEmployees
