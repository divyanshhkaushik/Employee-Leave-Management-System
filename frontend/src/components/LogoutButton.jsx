import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/apiClient.js'
import { clearAuth } from '../services/authService.js'

const LogoutButton = () => {
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } finally {
      clearAuth()
      navigate('/login', { replace: true })
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#284F3E] bg-white px-3 text-sm font-semibold text-[#284F3E] shadow-[0_8px_20px_rgba(40,79,62,0.10)] transition hover:bg-[#EDF2EE] sm:px-4"
    >
      <LogOut size={18} />
      <span className="hidden md:inline">Logout</span>
    </button>
  )
}

export default LogoutButton
