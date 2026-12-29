import React from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleHelp, LogOut } from 'lucide-react'
import logo from '../assets/elms-logo.svg'
import { clearUserSession } from '../utils/userSession.js'

const Heading = () => {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearUserSession()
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
