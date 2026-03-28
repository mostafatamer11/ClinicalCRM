import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useToast, ToastProvider, ToastContainer } from '../context/ToastContext'

function TestToastComponent() {
  const { showSuccess, showError } = useToast()
  return (
    <div>
      <button onClick={() => showSuccess('Success message')}>Show Success</button>
      <button onClick={() => showError('Error message')}>Show Error</button>
    </div>
  )
}

describe('ToastContext', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.restoreAllTimers()
  })

  it('shows success toast', async () => {
    render(
      <ToastProvider>
        <TestToastComponent />
        <ToastContainer />
      </ToastProvider>
    )

    fireEvent.click(screen.getByText('Show Success'))

    await waitFor(() => {
      expect(screen.getByText('Success message')).toBeInTheDocument()
    })
  })

  it('shows error toast', async () => {
    render(
      <ToastProvider>
        <TestToastComponent />
        <ToastContainer />
      </ToastProvider>
    )

    fireEvent.click(screen.getByText('Show Error'))

    await waitFor(() => {
      expect(screen.getByText('Error message')).toBeInTheDocument()
    })
  })

  it('removes toast after duration', async () => {
    render(
      <ToastProvider>
        <TestToastComponent />
        <ToastContainer />
      </ToastProvider>
    )

    fireEvent.click(screen.getByText('Show Success'))

    await waitFor(() => {
      expect(screen.getByText('Success message')).toBeInTheDocument()
    })

    vi.advanceTimersByTime(5000)

    await waitFor(() => {
      expect(screen.queryByText('Success message')).not.toBeInTheDocument()
    })
  })
})
