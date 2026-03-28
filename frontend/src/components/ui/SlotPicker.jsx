import { useState, useRef, useEffect } from 'react'
import { formatTime } from '../../utils/formatters'

function SlotPicker({
  slots = [],
  selectedTime,
  onSelectTime,
  loading = false,
  officeHours = null,
  dateInfo = null,
  disabled = false,
  columns = 4,
}) {
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const gridRef = useRef(null)

  useEffect(() => {
    if (slots.length > 0 && focusedIndex === -1) {
      const firstAvailableIndex = slots.findIndex((s) => s.available)
      if (firstAvailableIndex !== -1) {
        setFocusedIndex(firstAvailableIndex)
      }
    }
  }, [slots, focusedIndex])

  const handleKeyDown = (e) => {
    if (disabled || loading) return

    const availableSlots = slots
      .map((s, i) => ({ slot: s, index: i }))
      .filter(({ slot }) => slot.available)

    if (availableSlots.length === 0) return

    const currentAvailableIndex = availableSlots.findIndex(
      ({ index }) => index === focusedIndex
    )

    switch (e.key) {
      case 'ArrowRight': {
        e.preventDefault()
        const nextIdx = Math.min(currentAvailableIndex + 1, availableSlots.length - 1)
        setFocusedIndex(availableSlots[nextIdx]?.index ?? focusedIndex)
        break
      }
      case 'ArrowLeft': {
        e.preventDefault()
        const prevIdx = Math.max(currentAvailableIndex - 1, 0)
        setFocusedIndex(availableSlots[prevIdx]?.index ?? focusedIndex)
        break
      }
      case 'ArrowDown': {
        e.preventDefault()
        const downIdx = Math.min(currentAvailableIndex + columns, availableSlots.length - 1)
        setFocusedIndex(availableSlots[downIdx]?.index ?? focusedIndex)
        break
      }
      case 'ArrowUp': {
        e.preventDefault()
        const upIdx = Math.max(currentAvailableIndex - columns, 0)
        setFocusedIndex(availableSlots[upIdx]?.index ?? focusedIndex)
        break
      }
      case 'Enter':
      case ' ': {
        e.preventDefault()
        const focusedSlot = slots[focusedIndex]
        if (focusedSlot?.available) {
          onSelectTime(focusedSlot.time)
        }
        break
      }
    }
  }

  const handleSlotClick = (slot) => {
    if (slot.available && !disabled) {
      onSelectTime(slot.time)
    }
  }

  const handleSlotFocus = (index) => {
    setFocusedIndex(index)
  }

  const renderTooltip = (slot) => {
    if (slot.available || !slot.blocked_by) return null
    const { patient_name, type, duration } = slot.blocked_by
    return (
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-surface-container-highest text-on-surface text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
        {patient_name} ({type?.replace('_', ' ')}, {duration}min)
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-4 bg-surface-container-low rounded-lg">
        <div className="text-center text-muted">Loading slots...</div>
      </div>
    )
  }

  if (!dateInfo?.is_working_day) {
    return (
      <div className="p-4 bg-surface-container-low rounded-lg">
        <div className="text-center text-muted">
          {dateInfo?.reason || 'Not a working day'}
        </div>
      </div>
    )
  }

  if (slots.length === 0) {
    return (
      <div className="p-4 bg-surface-container-low rounded-lg">
        <div className="text-center text-muted">No slots available</div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {officeHours && (
        <div className="text-body-sm text-muted flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {formatTime(officeHours.start_time)} - {formatTime(officeHours.end_time)}
          {dateInfo && <span className="text-on-surface-variant">({dateInfo.day_name})</span>}
        </div>
      )}
      <div
        ref={gridRef}
        className={`grid grid-cols-${columns} gap-2 max-h-48 overflow-y-auto p-2 bg-surface-container-low rounded-lg`}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        role="listbox"
        aria-label="Available time slots"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {slots.map((slot, index) => (
          <div key={slot.time} className="relative group">
            <button
              type="button"
              disabled={!slot.available || disabled}
              onClick={() => handleSlotClick(slot)}
              onFocus={() => handleSlotFocus(index)}
              role="option"
              aria-selected={selectedTime === slot.time}
              aria-disabled={!slot.available}
              className={`w-full p-2 text-sm rounded-md transition-colors ${
                selectedTime === slot.time
                  ? 'bg-primary text-on-primary ring-2 ring-primary-focus'
                  : slot.available
                  ? 'bg-surface-container-high hover:bg-primary-light hover:text-primary focus:ring-2 focus:ring-primary-focus'
                  : 'bg-surface-container-highest text-muted cursor-not-allowed opacity-50'
              } ${focusedIndex === index && selectedTime !== slot.time ? 'ring-2 ring-outline' : ''}`}
            >
              {formatTime(slot.time)}
            </button>
            {renderTooltip(slot)}
          </div>
        ))}
      </div>
      <p className="text-body-xs text-muted">
        Hover over unavailable slots to see why. Use arrow keys to navigate.
      </p>
    </div>
  )
}

export default SlotPicker
