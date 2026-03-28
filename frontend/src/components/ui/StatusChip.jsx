import { useState, useRef, useEffect } from 'react'
import { getStatusChipClass, appointmentStatuses, leadStatuses } from '../../utils/formatters'

function StatusChip({
  status,
  statusType = 'appointment',
  onChange,
  disabled = false,
  confirmCancel = true,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [pendingStatus, setPendingStatus] = useState(null)
  const dropdownRef = useRef(null)

  const statuses = statusType === 'appointment' ? appointmentStatuses : leadStatuses

  const currentStatus = statuses.find((s) => s.value === status)
  const displayLabel = currentStatus?.label || status

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      return () => document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
    }
  }

  const handleSelect = (newStatus) => {
    if (newStatus === status) {
      setIsOpen(false)
      return
    }

    if (
      confirmCancel &&
      newStatus === 'cancelled' &&
      statusType === 'appointment'
    ) {
      setPendingStatus(newStatus)
      setIsOpen(false)
    } else {
      setIsOpen(false)
      onChange?.(newStatus)
    }
  }

  const handleConfirmCancel = () => {
    onChange?.(pendingStatus)
    setPendingStatus(null)
  }

  const handleCancelConfirm = () => {
    setPendingStatus(null)
  }

  if (pendingStatus) {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <span className="text-body-sm text-on-surface">Cancel appointment?</span>
        <button
          type="button"
          onClick={handleConfirmCancel}
          className="text-body-sm text-error hover:text-error font-medium"
        >
          Yes
        </button>
        <button
          type="button"
          onClick={handleCancelConfirm}
          className="text-body-sm text-on-surface-variant hover:text-on-surface font-medium"
        >
          No
        </button>
      </div>
    )
  }

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`chip ${getStatusChipClass(status)} ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-80'
        } transition-opacity flex items-center gap-1`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {displayLabel}
        {!disabled && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {isOpen && (
        <div
          className="absolute top-full left-0 mt-1 min-w-[140px] bg-surface-container-lowest rounded-lg shadow-ambient-lg z-20 py-1"
          role="listbox"
          aria-label="Change status"
        >
          {statuses.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => handleSelect(s.value)}
              className={`w-full text-left px-3 py-2 text-body-sm hover:bg-surface-container-high transition-colors flex items-center gap-2 ${
                s.value === status ? 'bg-surface-container' : ''
              }`}
              role="option"
              aria-selected={s.value === status}
            >
              <span className={`chip ${getStatusChipClass(s.value)} text-xs`}>
                {s.label}
              </span>
              {s.value === status && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-4 h-4 text-primary ml-auto"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default StatusChip
