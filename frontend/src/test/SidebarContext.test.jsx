import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from './utils'
import { useSidebar } from '../context/SidebarContext'

function TestSidebarComponent() {
  const { collapsed, open, toggleCollapsed, openSidebar, closeSidebar } = useSidebar()
  
  return (
    <div>
      <span data-testid="collapsed">{collapsed.toString()}</span>
      <span data-testid="open">{open.toString()}</span>
      <button onClick={toggleCollapsed}>Toggle Collapsed</button>
      <button onClick={openSidebar}>Open Sidebar</button>
      <button onClick={closeSidebar}>Close Sidebar</button>
    </div>
  )
}

describe('SidebarContext', () => {
  it('has default values', () => {
    render(<TestSidebarComponent />)
    
    expect(screen.getByTestId('collapsed')).toHaveTextContent('false')
    expect(screen.getByTestId('open')).toHaveTextContent('false')
  })

  it('toggles collapsed state', () => {
    render(<TestSidebarComponent />)
    
    fireEvent.click(screen.getByText('Toggle Collapsed'))
    expect(screen.getByTestId('collapsed')).toHaveTextContent('true')
    
    fireEvent.click(screen.getByText('Toggle Collapsed'))
    expect(screen.getByTestId('collapsed')).toHaveTextContent('false')
  })

  it('opens sidebar', () => {
    render(<TestSidebarComponent />)
    
    fireEvent.click(screen.getByText('Open Sidebar'))
    expect(screen.getByTestId('open')).toHaveTextContent('true')
  })

  it('closes sidebar', () => {
    render(<TestSidebarComponent />)
    
    fireEvent.click(screen.getByText('Open Sidebar'))
    expect(screen.getByTestId('open')).toHaveTextContent('true')
    
    fireEvent.click(screen.getByText('Close Sidebar'))
    expect(screen.getByTestId('open')).toHaveTextContent('false')
  })
})
