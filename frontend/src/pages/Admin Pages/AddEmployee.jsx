import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Shield, UserRound } from 'lucide-react'
import Heading from '../../components/HeaderForRest.jsx'
import Footer from '../../components/Footer.jsx'

const AddEmployee = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    employeeName: '',
    employeeId: '',
    email: '',
    password: '',
    role: 'employee',
    managerId: '',
    isActive: true
  })
  const [submitted, setSubmitted] = useState(false)
  const [redirectSeconds, setRedirectSeconds] = useState(10)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const inputClass = 'h-12 w-full rounded-xl border border-[#D9E1DC] bg-[#FBFCFA] px-4 text-sm text-[#263E32] outline-none transition placeholder:text-[#9DA9A2] focus:border-[#284F3E] focus:ring-4 focus:ring-[#284F3E]/10'

  const clearForm = () => {
    setFormData({
      employeeName: '',
      employeeId: '',
      email: '',
      password: '',
      role: 'employee',
      managerId: '',
      isActive: true
    })
    setSubmitted(false)
    setError('')
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }))
    setSubmitted(false)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(false)
    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:3000/api/admin/add-employee',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(formData)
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
          return
        }
        setError(data.message || 'Unable to add employee. Please try again.')
        return
      }

      setSubmitted(true)
    } catch (submitError) {
      console.error('Add employee error:', submitError)
      setError('Unable to connect to the server. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!submitted) return undefined

    if (redirectSeconds === 0) {
      navigate('/admin/dashboard', { replace: true })
      return undefined
    }

    const timer = window.setTimeout(() => {
      setRedirectSeconds((seconds) => seconds - 1)
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [submitted, redirectSeconds, navigate])

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#FAFAF6]">
      <Heading />

      <main className="flex flex-1 justify-center px-5 py-8 sm:px-8 lg:py-12">
        <div className="w-full max-w-3xl">
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#52665B] transition hover:text-[#284F3E]"
          >
            <ArrowLeft size={18} /> Back to admin dashboard
          </button>

          <form onSubmit={handleSubmit} className="rounded-[24px] border border-[#E4E9E5] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(38,62,50,0.10)] sm:px-10">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#BA714B]">Employee management</p>
              <h1 className="mt-2 text-3xl font-bold text-[#263E32]">Add New Employee</h1>
              <p className="mt-2 text-sm text-[#718078]">Enter the employee details to create a new account.</p>
            </div>

            {error && (
              <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="employeeName" className="mb-2 block text-sm font-semibold text-[#263E32]">Employee Name</label>
                <div className="relative">
                  <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8B80]" size={18} />
                  <input id="employeeName" name="employeeName" value={formData.employeeName} onChange={handleChange} required placeholder="Enter full name" className={`${inputClass} pl-12`} />
                </div>
              </div>

              <div>
                <label htmlFor="employeeId" className="mb-2 block text-sm font-semibold text-[#263E32]">Employee ID</label>
                <input id="employeeId" name="employeeId" value={formData.employeeId} onChange={handleChange} required placeholder="e.g. EMP-1025" className={inputClass} />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#263E32]">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8B80]" size={18} />
                  <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="name@organization.com" className={`${inputClass} pl-12`} />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#263E32]">Password</label>
                <input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required minLength={6} placeholder="Create a password" className={inputClass} />
              </div>

              <div>
                <label htmlFor="role" className="mb-2 block text-sm font-semibold text-[#263E32]">Role</label>
                <div className="relative">
                  <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8B80]" size={18} />
                  <select id="role" name="role" value={formData.role} onChange={handleChange} className={`${inputClass} pl-12`}>
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="managerId" className="mb-2 block text-sm font-semibold text-[#263E32]">Manager ID</label>
                <input id="managerId" name="managerId" value={formData.managerId} onChange={handleChange} placeholder="e.g. EMP-1024" className={inputClass} />
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-center justify-between rounded-xl border border-[#D9E1DC] bg-[#FBFCFA] px-4 py-3">
                  <span>
                    <span className="block text-sm font-semibold text-[#263E32]">Active Account</span>
                    <span className="mt-1 block text-xs text-[#718078]">Allow this employee to sign in</span>
                  </span>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="h-5 w-5 accent-[#284F3E]"
                  />
                </label>
              </div>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={clearForm} className="h-12 rounded-xl border border-[#C9D4CD] px-7 text-sm font-bold text-[#52665B] transition hover:border-[#284F3E] hover:bg-[#F4F7F2]">
                Clear
              </button>
              <button type="submit" disabled={loading} className="h-12 rounded-xl bg-[#284F3E] px-8 text-sm font-bold text-white shadow-[0_10px_24px_rgba(40,79,62,0.18)] transition hover:bg-[#1F4032] focus:outline-none focus:ring-4 focus:ring-[#284F3E]/20">
                {loading ? 'Adding...' : 'Add Employee'}
              </button>
            </div>
          </form>

          {submitted && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
              <div className="rounded-xl bg-white px-6 py-4 text-center shadow-[0_10px_24px_rgba(0,0,0,0.12)]">
                <p className="mb-2 text-sm font-semibold text-[#263E32]">
                  Employee added successfully.
                </p>
                <p className="text-xs text-[#718078]">
                  Redirecting to admin dashboard in{' '}
                  <span className="font-bold text-[#BA714B]">
                    {redirectSeconds}
                  </span>{' '}
                  seconds...
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default AddEmployee
