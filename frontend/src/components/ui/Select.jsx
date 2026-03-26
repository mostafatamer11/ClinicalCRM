import { forwardRef } from 'react'

const Select = forwardRef(({ 
  label, 
  error, 
  className = '', 
  options = [],
  placeholder = 'Select an option',
  ...props 
}, ref) => {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={props.id}>
          {label}
        </label>
      )}
      <select
        ref={ref}
        className={`form-input form-select ${error ? 'border-error' : ''} ${className}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-label-md text-error">{error}</p>
      )}
    </div>
  )
})

Select.displayName = 'Select'

export default Select
