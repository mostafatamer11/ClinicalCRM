import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from './utils'
import { useToast } from '../context/ToastContext'
import ToastContainer from '../components/ui/ToastContainer'

function TestToastComponent() {
  const { showSuccess, showError, addToast } = useToast()
  
  return (
    <div>
      <button onClick={() => showSuccess('Success message')}>Show Success</button>
      <button onClick={() => showError('Error message')}>Show Error</button>
      <button onClick={() => addToast('Custom message', 'success', 1000)}>Custom Toast</button>
    </div>
  )
}

describe('ToastContext', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows success toast', () => {
    render(
      <>
        <TestToastComponent />
        <ToastContainer />
      </>
    )
    
    fireEvent.click(screen.getByText('Show Success'))
    expect(screen.getByText('Success message')).toBeInTheDocument()
  })

  it('shows error toast', () => {
    render(
      <>
        <TestToastComponent />
        <ToastContainer />
      </>
    )
    
    fireEvent.click(screen.getByText('Show Error'))
    expect(screen.getByText('Error message')).toBeInTheDocument()
  })

  it('removes toast after duration', async () => {
    render(
      <>
        <TestToastComponent />
        <ToastContainer />
      </>
    )
    
    fireEvent.click(screen.getByText('Custom Toast'))
    expect(screen.getByText('Custom message')).toBeInTheDocument()
    
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    
    expect(screen.queryByText('Custom message')).not.toBeInTheDocument()
  })
})
