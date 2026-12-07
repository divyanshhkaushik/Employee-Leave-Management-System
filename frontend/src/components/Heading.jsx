import React from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleHelp, LogOut } from 'lucide-react'
import logo from '../assets/elms-logo.svg'

const Heading = () => {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  return (
    <header className="relative flex h-20 w-full items-center justify-between bg-[#FAFAF6] px-5 sm:px-12">
      <img
        className="block h-16 w-[140px] object-contain sm:w-[180px]"
        src={logo}
        alt="ELMS"
      />

      <h1 className="absolute left-1/2 -translate-x-1/2 text-center text-lg font-bold text-[#263E32] sm:text-2xl">
        Employee Leave Management System
      </h1>

      <div className="flex items-center gap-3">
        <a
          href="#support"
          className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#284F3E] bg-[#284F3E] px-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(40,79,62,0.14)] transition hover:bg-[#1F4032] sm:px-4"
        >
          <CircleHelp size={18} />
          <span className="hidden md:inline">Support &amp; FAQs</span>
          <span className="md:hidden">Support</span>
        </a>

        <button
          type="button"
          onClick={handleLogout}
          className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#284F3E] bg-white px-3 text-sm font-semibold text-[#284F3E] sm:px-4"
        >
          <LogOut size={18} />
          <span className="hidden md:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}

export default Heading
