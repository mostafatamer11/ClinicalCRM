export function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function formatTime(timeStr) {
  if (!timeStr) return ''
  const [hours, minutes] = timeStr.split(':')
  const date = new Date()
  date.setHours(parseInt(hours), parseInt(minutes))
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

export function getStatusChipClass(status) {
  const classes = {
    pending: 'chip-pending',
    confirmed: 'chip-confirmed',
    completed: 'chip-completed',
    cancelled: 'chip-cancelled',
    new: 'chip-new',
    contacted: 'chip-contacted',
    qualified: 'chip-qualified',
    converted: 'chip-converted',
    lost: 'chip-lost',
  }
  return classes[status] || 'chip-pending'
}

export const dayNames = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday'
}

export const appointmentTypes = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'checkup', label: 'Checkup' },
  { value: 'procedure', label: 'Procedure' },
]

export const DEFAULT_DURATIONS = {
  consultation: 30,
  follow_up: 15,
  checkup: 30,
  procedure: 45,
}

export function getDefaultDuration(type) {
  return DEFAULT_DURATIONS[type] || 30
}

export const sourceOptions = [
  { value: 'website', label: 'Website' },
  { value: 'referral', label: 'Referral' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'walk_in', label: 'Walk-in' },
  { value: 'other', label: 'Other' },
]

export const leadStatuses = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'converted', label: 'Converted' },
  { value: 'lost', label: 'Lost' },
]

export const appointmentStatuses = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export const appointmentTypeColors = {
  consultation: {
    bg: 'bg-blue-500',
    bgLight: 'bg-blue-100',
    text: 'text-white',
    textDark: 'text-blue-700',
    border: 'border-blue-500',
  },
  follow_up: {
    bg: 'bg-green-500',
    bgLight: 'bg-green-100',
    text: 'text-white',
    textDark: 'text-green-700',
    border: 'border-green-500',
  },
  checkup: {
    bg: 'bg-purple-500',
    bgLight: 'bg-purple-100',
    text: 'text-white',
    textDark: 'text-purple-700',
    border: 'border-purple-500',
  },
  procedure: {
    bg: 'bg-red-500',
    bgLight: 'bg-red-100',
    text: 'text-white',
    textDark: 'text-red-700',
    border: 'border-red-500',
  },
}

export function getAppointmentTypeColor(type) {
  return appointmentTypeColors[type] || appointmentTypeColors.consultation
}

export function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`
}

export function timeToMinutes(timeStr) {
  if (!timeStr) return 0
  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + minutes
}

export function snapToInterval(minutes, interval = 15) {
  return Math.round(minutes / interval) * interval
}
