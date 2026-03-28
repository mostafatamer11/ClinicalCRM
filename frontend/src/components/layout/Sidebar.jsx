import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'

const navItems = [
  {
    path: '/',
    label: 'Dashboard',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    path: '/calendar',
    label: 'Calendar',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2zM9 14h.01M15 14h.01M9 18h.01M15 18h.01" />
      </svg>
    ),
  },
  {
    path: '/patients',
    label: 'Patients',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    path: '/appointments',
    label: 'Appointments',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    path: '/leads',
    label: 'Leads',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ),
  },
]

function Sidebar({ isOpen, onClose, collapsed, onToggleCollapsed }) {
  const { logout } = useAuth()
  const location = useLocation()

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'active' : ''}`}
        onClick={onClose}
      />
      <div
        className={`hidden lg:block fixed inset-0 bg-black/20 z-40 transition-opacity duration-300 ${collapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        onClick={onToggleCollapsed}
      />
      <aside
        className={`
          fixed top-0 left-0 h-full bg-surface-container-lowest border-r border-outline-ghost
          flex flex-col z-50 transition-all duration-300
          lg:translate-x-0
          ${collapsed ? 'lg:w-20' : 'lg:w-sidebar'}
          ${isOpen ? 'translate-x-0 w-sidebar' : '-translate-x-full'}
        `}
      >
        <div className="h-[76px] flex items-center px-6 border-b border-outline-ghost">
          <span className={`text-headline-sm font-display font-bold text-primary ml-1.5 ${collapsed ? 'lg:hidden' : ''}`}>ClinicalCRM</span>
          <span className={`hidden ml-1.5 ${collapsed ? 'lg:block text-2xl font-display font-bold text-primary text-center' : ''}`}>C</span>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={() => { if (isOpen) onClose() }}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-3 rounded-lg text-body-md font-medium
                    transition-colors duration-200 overflow-hidden
                    ${isActive || (item.path === '/' && location.pathname === '/')
                      ? 'bg-primary-light text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }
                  `}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className={`whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'lg:opacity-0' : 'lg:opacity-100'}`}>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-outline-ghost space-y-2">
          <button
            onClick={onToggleCollapsed}
            className="hidden lg:flex items-center gap-3 w-full px-4 py-3 rounded-lg text-body-md font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors overflow-hidden"
          >
            <span className="shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={collapsed ? "M13 5l7 7-7 7M5 5l7 7-7 7" : "M11 19l-7-7 7-7m8 14l-7-7 7-7"} />
              </svg>
            </span>
            <span className={`whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'lg:opacity-0' : 'lg:opacity-100'}`}>{collapsed ? 'Expand' : 'Collapse'}</span>
          </button>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 overflow-hidden"
            onClick={logout}
          >
            <span className="shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </span>
            <span className={`whitespace-nowrap transition-opacity duration-300 ${collapsed ? 'lg:opacity-0' : 'lg:opacity-100'}`}>Sign Out</span>
          </Button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
