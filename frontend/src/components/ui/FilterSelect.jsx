function FilterSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  className = '',
  disabled = false,
}) {
  return (
    <select
      className={`form-input form-select ${className}`}
      value={value}
      onChange={onChange}
      disabled={disabled}
      aria-label={placeholder}
    >
      {placeholder && (
        <option value="">{placeholder}</option>
      )}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export default FilterSelect
