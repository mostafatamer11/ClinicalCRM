import Sidebar from './Sidebar'
import ToastContainer from '../ui/ToastContainer'
import { useSidebar } from '../../context/SidebarContext'

function PageLayout({ children, title, actions }) {
  const { collapsed, open, toggleCollapsed, openSidebar, closeSidebar } = useSidebar()

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={open} onClose={closeSidebar} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />

      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-20' : 'lg:pl-sidebar'}`}>
        <header className="fixed top-0 left-0 right-0 h-16 bg-surface-container-lowest border-b border-outline-ghost flex items-center justify-between px-4 z-30 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={openSidebar}
              className="p-2 rounded-lg hover:bg-surface-container-high transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <span className="text-title-lg font-display font-bold text-primary">ClinicalCRM</span>
          </div>
        </header>

        <main className="min-h-screen pt-16">
          <div className="p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
              <h1 className="text-headline-sm font-display font-bold text-on-surface">{title}</h1>
              {actions && <div className="flex items-center gap-3">{actions}</div>}
            </div>
            {children}
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  )
}

export default PageLayout
