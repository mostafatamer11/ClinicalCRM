import { createContext, useContext, useState, useCallback } from 'react'

const SidebarContext = createContext(null)

export function SidebarProvider({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)

  const toggleCollapsed = useCallback(() => {
    setCollapsed(prev => !prev)
  }, [])

  const openSidebar = useCallback(() => {
    setOpen(true)
  }, [])

  const closeSidebar = useCallback(() => {
    setOpen(false)
  }, [])

  return (
    <SidebarContext.Provider value={{ collapsed, open, toggleCollapsed, openSidebar, closeSidebar }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider')
  }
  return context
}
