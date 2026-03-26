import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from './utils'
import Sidebar from '../components/layout/Sidebar'

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    logout: vi.fn(),
  }),
}))

describe('Sidebar', () => {
  const defaultProps = {
    isOpen: false,
    onClose: vi.fn(),
    collapsed: false,
    onToggleCollapsed: vi.fn(),
  }

  it('renders navigation items', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Patients')).toBeInTheDocument()
    expect(screen.getByText('Appointments')).toBeInTheDocument()
    expect(screen.getByText('Leads')).toBeInTheDocument()
  })

  it('renders app title', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText('ClinicalCRM')).toBeInTheDocument()
  })

  it('shows collapse button on desktop', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText('Collapse')).toBeInTheDocument()
  })

  it('calls onToggleCollapsed when collapse button is clicked', () => {
    const onToggleCollapsed = vi.fn()
    render(<Sidebar {...defaultProps} onToggleCollapsed={onToggleCollapsed} />)
    
    fireEvent.click(screen.getByText('Collapse'))
    expect(onToggleCollapsed).toHaveBeenCalledTimes(1)
  })

  it('shows expanded state text when collapsed', () => {
    render(<Sidebar {...defaultProps} collapsed={true} />)
    expect(screen.getByText('Expand')).toBeInTheDocument()
  })

  it('shows abbreviated title when collapsed', () => {
    render(<Sidebar {...defaultProps} collapsed={true} />)
    expect(screen.getByText('C')).toBeInTheDocument()
  })

  it('calls onClose when nav item is clicked (mobile)', () => {
    const onClose = vi.fn()
    render(<Sidebar {...defaultProps} isOpen={true} onClose={onClose} />)
    
    fireEvent.click(screen.getByText('Patients'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders sign out button', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText('Sign Out')).toBeInTheDocument()
  })
})
