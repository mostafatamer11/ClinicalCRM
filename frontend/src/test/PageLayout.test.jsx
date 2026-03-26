import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from './utils'
import PageLayout from '../components/layout/PageLayout'

describe('PageLayout', () => {
  it('renders children', () => {
    render(<PageLayout title="Test Page"><div>Child content</div></PageLayout>)
    expect(screen.getByText('Child content')).toBeInTheDocument()
  })

  it('renders title', () => {
    render(<PageLayout title="Test Page"><div>Content</div></PageLayout>)
    expect(screen.getByRole('heading', { name: 'Test Page' })).toBeInTheDocument()
  })

  it('renders actions when provided', () => {
    render(
      <PageLayout 
        title="Test Page" 
        actions={<button>Action Button</button>}
      >
        <div>Content</div>
      </PageLayout>
    )
    expect(screen.getByRole('button', { name: 'Action Button' })).toBeInTheDocument()
  })

  it('does not render actions when not provided', () => {
    render(<PageLayout title="Test Page"><div>Content</div></PageLayout>)
    expect(screen.queryByRole('button', { name: 'Action Button' })).not.toBeInTheDocument()
  })

  it('renders sidebar with navigation items', () => {
    render(<PageLayout title="Test Page"><div>Content</div></PageLayout>)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Patients')).toBeInTheDocument()
  })

  it('renders ClinicalCRM title on mobile', () => {
    render(<PageLayout title="Test Page"><div>Content</div></PageLayout>)
    const titles = screen.getAllByText('ClinicalCRM')
    expect(titles.length).toBeGreaterThan(0)
  })
})
