import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CalendarPlus, ClipboardCheck, LayoutDashboard, ListChecks, UserRound } from 'lucide-react'
import { getUserSession , clearUserSession } from '../utils/userSession'

const WorkspaceLayout = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [profileOpen, setProfileOpen] = useState(false)

  const { user } = getUserSession();
  const isManager = user?.role?.toLowerCase() === 'manager';
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Requests', path: '/employee/requests', icon: ListChecks },
    { label: 'Apply Leave', path: '/leave-form', icon: CalendarPlus },
    ...(isManager?
       [{ label: 'Manager Dashboard', path: '/manager/dashboard', icon: ClipboardCheck }]
      : []),
  ]

  const pageTitles = {
    '/dashboard': 'My Workspace',
    '/employee/requests': 'Leave requests',
    '/leave-form': 'Request leave',
    '/manager/dashboard': 'Manager dashboard',
    '/admin/dashboard': 'Admin dashboard',
    '/admin/add-employee': 'Add employee',
    '/admin/manage-employees': 'Manage employees',
  }

  const currentPageTitle = pageTitles[location.pathname] || 'Workspace'

  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-[#FAFAF6]">
      <aside className="flex w-16 shrink-0 flex-col items-center border-r border-[#E1E8E3] bg-white py-5 lg:w-20">
        <nav className="flex w-full flex-col items-center gap-3" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.path

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                title={item.label}
                aria-label={item.label}
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
                  active
                    ? 'bg-[#284F3E] text-white shadow-[0_8px_18px_rgba(40,79,62,0.16)]'
                    : 'text-[#718078] hover:bg-[#EDF2EE] hover:text-[#284F3E]'
                }`}
              >
                <Icon size={20} strokeWidth={1.8} />
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="relative flex h-16 items-center justify-between border-b border-[#E1E8E3] bg-[#FAFAF6] px-5 sm:px-8 lg:px-10">
          <p className="text-sm font-light tracking-wide text-[#52665B] sm:text-base">
            {currentPageTitle}
          </p>

          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            className="flex h-10 items-center gap-2 rounded-full border border-[#DDE5DE] bg-white px-2 pr-3 text-sm font-semibold text-[#263E32] transition hover:border-[#B9C7BE]"
            aria-expanded={profileOpen}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#284F3E] text-white">
              <UserRound size={16} />
            </span>
            <span className="hidden sm:inline">Profile</span>
          </button>

          {profileOpen && (
            <div className="absolute right-5 top-14 z-20 w-44 rounded-xl border border-[#DDE5DE] bg-white p-2 shadow-[0_14px_35px_rgba(38,62,50,0.12)] sm:right-8 lg:right-10">
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#263E32] hover:bg-[#EDF2EE]"
              >
                View profile
              </button>
              <button
                type="button"
                onClick={() => {
                  clearUserSession()
                  navigate('/login')
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#263E32] hover:bg-[#EDF2EE]"
              >
                Sign out
              </button>
            </div>
          )}
        </div>

        {children}
      </div>
    </div>
  )
}

export default WorkspaceLayout
