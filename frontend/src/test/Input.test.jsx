import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from './utils'
import Input from '../components/ui/Input'

describe('Input', () => {
  it('renders an input', () => {
    render(<Input id="test" />)
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('renders label when provided', () => {
    render(<Input id="test" label="Name" />)
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
  })

  it('does not render label when not provided', () => {
    render(<Input id="test" />)
    expect(screen.queryByRole('label')).not.toBeInTheDocument()
  })

  it('shows error message', () => {
    render(<Input id="test" error="This field is required" />)
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('applies error styling when error is present', () => {
    render(<Input id="test" error="Error" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveClass('border-error')
  })

  it('handles value changes', () => {
    render(<Input id="test" />)
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'test value' } })
    expect(input.value).toBe('test value')
  })

  it('accepts placeholder', () => {
    render(<Input id="test" placeholder="Enter name" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('placeholder', 'Enter name')
  })

  it('can be required', () => {
    render(<Input id="test" required />)
    const input = screen.getByRole('textbox')
    expect(input).toBeRequired()
  })

  it('supports different types', () => {
    render(<Input id="test" type="email" />)
    const input = screen.getByDisplayValue('')
    expect(input).toHaveAttribute('type', 'email')
  })

  it('accepts custom className', () => {
    render(<Input id="test" className="custom-class" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveClass('custom-class')
  })
})
