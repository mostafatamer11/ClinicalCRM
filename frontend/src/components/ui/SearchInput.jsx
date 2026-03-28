import { useState, useEffect, useRef } from 'react'

function SearchInput({
  value,
  onChange,
  onSearch,
  placeholder = 'Search...',
  debounceMs = 300,
  loading = false,
  className = '',
}) {
  const [internalValue, setInternalValue] = useState(value || '')
  const debounceRef = useRef(null)

  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value)
    }
  }, [value])

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [])

  const handleChange = (e) => {
    const newValue = e.target.value
    setInternalValue(newValue)

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (onSearch) {
      debounceRef.current = setTimeout(() => {
        onSearch(newValue)
      }, debounceMs)
    } else if (onChange) {
      onChange(e)
    }
  }

  const handleClear = () => {
    setInternalValue('')
    if (onSearch) {
      onSearch('')
    }
    if (onChange) {
      onChange({ target: { value: '' } })
    }
  }

  return (
    <div className={`relative ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <input
        type="text"
        className="form-input pl-10 pr-10"
        placeholder={placeholder}
        value={internalValue}
        onChange={handleChange}
        aria-label={placeholder}
      />
      {loading && (
        <div className="absolute right-10 top-1/2 -translate-y-1/2" aria-hidden="true">
          <svg
            className="animate-spin w-5 h-5 text-muted"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>
      )}
      {internalValue && !loading && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-on-surface transition-colors"
          aria-label="Clear search"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-4 h-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}

export default SearchInput
