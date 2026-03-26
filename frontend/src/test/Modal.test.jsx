import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from './utils'
import { Modal, ModalFooter } from '../components/ui/Modal'

describe('Modal', () => {
  it('does not render when closed', () => {
    render(<Modal isOpen={false} onClose={() => {}}>Content</Modal>)
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
  })

  it('renders when open', () => {
    render(<Modal isOpen={true} onClose={() => {}}>Content</Modal>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders title', () => {
    render(<Modal isOpen={true} onClose={() => {}} title="Test Modal">Content</Modal>)
    expect(screen.getByText('Test Modal')).toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose} title="Modal">Content</Modal>)
    
    fireEvent.click(screen.getByLabelText('Close modal'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when clicking overlay', () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose}>Content</Modal>)
    
    const overlay = screen.getByText('Content').closest('.modal-overlay')
    fireEvent.click(overlay)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose when clicking modal content', () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose}>Content</Modal>)
    
    fireEvent.click(screen.getByText('Content'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose on Escape key', () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose}>Content</Modal>)
    
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('applies size classes', () => {
    render(<Modal isOpen={true} onClose={() => {}} size="lg">Content</Modal>)
    const modal = screen.getByText('Content').closest('.modal')
    expect(modal).toHaveClass('max-w-lg')
  })
})

describe('ModalFooter', () => {
  it('renders children', () => {
    render(<ModalFooter><button>Save</button></ModalFooter>)
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })

  it('applies custom className', () => {
    render(<ModalFooter className="custom-class"><span>Footer</span></ModalFooter>)
    const footer = screen.getByText('Footer').parentElement
    expect(footer).toHaveClass('custom-class')
  })
})
