import { forwardRef } from 'react'

const Input = forwardRef(({ 
  label, 
  error, 
  required = false,
  className = '', 
  type = 'text',
  ...props 
}, ref) => {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={props.id}>
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        className={`form-input ${error ? 'border-error' : ''} ${className}`}
        aria-required={required}
        aria-invalid={error ? 'true' : undefined}
        {...props}
      />
      {error && (
        <p className="mt-1 text-label-md text-error" role="alert">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input
