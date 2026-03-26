import { describe, it, expect } from 'vitest'
import {
  formatDate,
  formatTime,
  getStatusChipClass,
  sourceOptions,
  appointmentTypes,
  appointmentStatuses,
  leadStatuses,
} from '../utils/formatters'

describe('formatDate', () => {
  it('formats a date string to readable format', () => {
    expect(formatDate('2024-01-15')).toBe('Jan 15, 2024')
  })

  it('formats different months correctly', () => {
    expect(formatDate('2024-12-25')).toBe('Dec 25, 2024')
  })

  it('handles single digit days', () => {
    expect(formatDate('2024-03-05')).toBe('Mar 5, 2024')
  })

  it('returns empty string for null', () => {
    expect(formatDate(null)).toBe('')
  })

  it('returns empty string for undefined', () => {
    expect(formatDate(undefined)).toBe('')
  })

  it('returns Invalid Date for invalid input', () => {
    expect(formatDate('invalid')).toBe('Invalid Date')
  })
})

describe('formatTime', () => {
  it('formats 24-hour time to 12-hour format', () => {
    expect(formatTime('09:00')).toBe('9:00 AM')
  })

  it('handles afternoon times', () => {
    expect(formatTime('14:30')).toBe('2:30 PM')
  })

  it('handles midnight', () => {
    expect(formatTime('00:00')).toBe('12:00 AM')
  })

  it('handles noon', () => {
    expect(formatTime('12:00')).toBe('12:00 PM')
  })

  it('handles evening times', () => {
    expect(formatTime('23:59')).toBe('11:59 PM')
  })

  it('returns empty string for null', () => {
    expect(formatTime(null)).toBe('')
  })

  it('returns empty string for undefined', () => {
    expect(formatTime(undefined)).toBe('')
  })
})

describe('getStatusChipClass', () => {
  it('returns correct class for pending status', () => {
    expect(getStatusChipClass('pending')).toBe('chip-pending')
  })

  it('returns correct class for confirmed status', () => {
    expect(getStatusChipClass('confirmed')).toBe('chip-confirmed')
  })

  it('returns correct class for completed status', () => {
    expect(getStatusChipClass('completed')).toBe('chip-completed')
  })

  it('returns correct class for cancelled status', () => {
    expect(getStatusChipClass('cancelled')).toBe('chip-cancelled')
  })

  it('returns correct class for new status', () => {
    expect(getStatusChipClass('new')).toBe('chip-new')
  })

  it('returns correct class for contacted status', () => {
    expect(getStatusChipClass('contacted')).toBe('chip-contacted')
  })

  it('returns default for unknown status', () => {
    expect(getStatusChipClass('unknown')).toBe('chip-pending')
  })
})

describe('sourceOptions', () => {
  it('is an array of options', () => {
    expect(Array.isArray(sourceOptions)).toBe(true)
  })

  it('has value and label properties', () => {
    sourceOptions.forEach(option => {
      expect(option).toHaveProperty('value')
      expect(option).toHaveProperty('label')
    })
  })

  it('contains expected sources', () => {
    const values = sourceOptions.map(s => s.value)
    expect(values).toContain('website')
    expect(values).toContain('referral')
    expect(values).toContain('social_media')
  })
})

describe('appointmentTypes', () => {
  it('is an array of options', () => {
    expect(Array.isArray(appointmentTypes)).toBe(true)
  })

  it('contains consultation type', () => {
    expect(appointmentTypes.find(t => t.value === 'consultation')).toBeDefined()
  })

  it('contains follow_up type', () => {
    expect(appointmentTypes.find(t => t.value === 'follow_up')).toBeDefined()
  })
})

describe('appointmentStatuses', () => {
  it('is an array of options', () => {
    expect(Array.isArray(appointmentStatuses)).toBe(true)
  })

  it('contains required statuses', () => {
    const values = appointmentStatuses.map(s => s.value)
    expect(values).toContain('pending')
    expect(values).toContain('confirmed')
    expect(values).toContain('completed')
    expect(values).toContain('cancelled')
  })
})

describe('leadStatuses', () => {
  it('is an array of options', () => {
    expect(Array.isArray(leadStatuses)).toBe(true)
  })

  it('contains required statuses', () => {
    const values = leadStatuses.map(s => s.value)
    expect(values).toContain('new')
    expect(values).toContain('contacted')
    expect(values).toContain('qualified')
    expect(values).toContain('converted')
    expect(values).toContain('lost')
  })
})
