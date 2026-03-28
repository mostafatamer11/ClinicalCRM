import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import { Modal, ModalFooter } from '../components/ui/Modal'
import StatusChip from '../components/ui/StatusChip'
import SlotPicker from '../components/ui/SlotPicker'
import PatientSelector from '../components/appointments/PatientSelector'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import {
  formatDate,
  formatTime,
  appointmentTypes,
  appointmentStatuses,
  getDefaultDuration,
} from '../utils/formatters'

function DateFilterChips({ activeFilter, onSelect }) {
  const filters = [
    { value: 'today', label: 'Today' },
    { value: 'tomorrow', label: 'Tomorrow' },
    { value: 'week', label: 'This Week' },
    { value: '', label: 'All' },
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((filter) => (
        <button
          key={filter.value}
          type="button"
          onClick={() => onSelect(filter.value)}
          className={`px-3 py-1.5 text-body-sm rounded-full transition-colors ${
            activeFilter === filter.value
              ? 'bg-primary text-on-primary'
              : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  )
}

function getDateFromFilter(filter) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  switch (filter) {
    case 'today':
      return today.toISOString().split('T')[0]
    case 'tomorrow': {
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      return tomorrow.toISOString().split('T')[0]
    }
    case 'week': {
      const weekEnd = new Date(today)
      weekEnd.setDate(weekEnd.getDate() + 7)
      return null
    }
    default:
      return null
  }
}

function groupAppointmentsByDate(appointments) {
  const groups = {}
  appointments.forEach((appt) => {
    const dateKey = appt.date
    if (!groups[dateKey]) {
      groups[dateKey] = []
    }
    groups[dateKey].push(appt)
  })
  return groups
}

function getDateLabel(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const date = new Date(dateStr + 'T00:00:00')
  date.setHours(0, 0, 0, 0)

  const diffDays = Math.floor((date - today) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays === -1) return 'Yesterday'
  if (diffDays < 0) return `Past (${formatDate(dateStr)})`
  return formatDate(dateStr)
}

function getDateGroupClass(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const date = new Date(dateStr + 'T00:00:00')
  date.setHours(0, 0, 0, 0)

  const diffDays = Math.floor((date - today) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'border-l-4 border-l-primary bg-primary-light'
  if (diffDays < 0) return 'opacity-60'
  return ''
}

function AppointmentCard({ appointment, onEdit, onDelete, onStatusChange }) {
  return (
    <div className={`card mb-3 ${getDateGroupClass(appointment.date)}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-on-surface text-title-md">
              {formatTime(appointment.time)}
            </span>
            <StatusChip
              status={appointment.status}
              statusType="appointment"
              onChange={(status) => onStatusChange(appointment.id, status)}
            />
          </div>
          <h4 className="text-body-md font-medium text-on-surface mt-1">
            {appointment.patient_name}
          </h4>
          <p className="text-body-sm text-muted mt-0.5">
            <strong>Type:</strong>{' '}
            {appointment.type_display || appointment.type?.replace('_', ' ')}
            {appointment.duration && (
              <span className="text-primary ml-1">({appointment.duration} min)</span>
            )}
          </p>
          {appointment.notes && (
            <p className="text-body-sm text-muted mt-1 truncate">
              <strong>Notes:</strong> {appointment.notes}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(appointment)}
            title="Edit"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(appointment.id)}
            title="Delete"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  )
}

function AppointmentDateGroup({ date, appointments, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="mb-6">
      <div className="sticky top-0 bg-background z-10 py-2 border-b border-outline-ghost mb-3">
        <h3 className="text-title-md font-semibold text-on-surface">
          {getDateLabel(date)}
        </h3>
      </div>
      {appointments.map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  )
}

function AppointmentsPage() {
  const queryClient = useQueryClient()
  const { showSuccess, showError } = useToast()
  const [searchParams] = useSearchParams()

  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '')
  const [dateFilter, setDateFilter] = useState('')
  const [quickDateFilter, setQuickDateFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState(null)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedTime, setSelectedTime] = useState('')
  const [selectedType, setSelectedType] = useState('consultation')
  const [customDuration, setCustomDuration] = useState('')
  const [formErrors, setFormErrors] = useState({})

  const effectiveDateFilter = quickDateFilter
    ? getDateFromFilter(quickDateFilter)
    : dateFilter || undefined

  const { data, isLoading } = useQuery({
    queryKey: ['appointments', { page, status: statusFilter, date: effectiveDateFilter, search: searchQuery }],
    queryFn: () =>
      api.appointments.list({
        page,
        status: statusFilter || undefined,
        date: effectiveDateFilter,
        search: searchQuery || undefined,
      }),
  })

  const appointments = data?.results?.data || []
  const total = data?.count || 0
  const totalPages = Math.ceil(total / 20)

  const { data: slotsData, isLoading: slotsLoading } = useQuery({
    queryKey: ['availableSlots', selectedDate],
    queryFn: () => api.availableSlots.get(selectedDate),
    enabled: modalOpen,
  })

  const availableSlots = slotsData?.data?.slots || []
  const officeHours = slotsData?.data?.office_hours
  const dateInfo = slotsData?.data?.date_info

  const groupedAppointments = useMemo(() => {
    return groupAppointmentsByDate(appointments)
  }, [appointments])

  const sortedDates = useMemo(() => {
    return Object.keys(groupedAppointments).sort()
  }, [groupedAppointments])

  const createMutation = useMutation({
    mutationFn: api.appointments.create,
    onSuccess: () => {
      showSuccess('Appointment created')
      setModalOpen(false)
      resetForm()
      queryClient.invalidateQueries(['appointments'])
    },
    onError: (err) => {
      showError(err.response?.error?.message || 'Failed to create appointment')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.appointments.update(id, data),
    onSuccess: () => {
      showSuccess('Appointment updated')
      setModalOpen(false)
      resetForm()
      queryClient.invalidateQueries(['appointments'])
    },
    onError: (err) => {
      showError(err.response?.error?.message || 'Failed to update appointment')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: api.appointments.delete,
    onSuccess: () => {
      showSuccess('Appointment deleted')
      queryClient.invalidateQueries(['appointments'])
    },
    onError: () => showError('Failed to delete appointment'),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.appointments.updateStatus(id, status),
    onSuccess: (_, { status }) => {
      const messages = {
        pending: 'Appointment set to pending',
        confirmed: 'Appointment confirmed',
        completed: 'Appointment completed',
        cancelled: 'Appointment cancelled',
      }
      showSuccess(messages[status] || 'Status updated')
      queryClient.invalidateQueries(['appointments'])
    },
    onError: () => showError('Failed to update status'),
  })

  const searchPatients = async (query) => {
    const response = await api.patients.list({ search: query, limit: 10 })
    return response?.results?.data || []
  }

  const resetForm = () => {
    setEditingAppointment(null)
    setSelectedPatient(null)
    setSelectedDate(new Date().toISOString().split('T')[0])
    setSelectedTime('')
    setSelectedType('consultation')
    setCustomDuration('')
    setFormErrors({})
  }

  const handleOpenModal = (appointment = null) => {
    if (appointment) {
      setEditingAppointment(appointment)
      setSelectedPatient({ id: appointment.patient, name: appointment.patient_name })
      setSelectedDate(appointment.date)
      setSelectedTime(appointment.time)
      setSelectedType(appointment.type)
      setCustomDuration(appointment.duration || '')
    } else {
      resetForm()
    }
    setModalOpen(true)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this appointment?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleStatusChange = (id, status) => {
    statusMutation.mutate({ id, status })
  }

  const validateForm = () => {
    const errors = {}
    if (!selectedPatient) {
      errors.patient = 'Please select a patient'
    }
    if (!selectedTime) {
      errors.time = 'Please select a time slot'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validateForm()) return

    const formData = new FormData(e.target)
    const durationValue = formData.get('duration')
    const data = {
      patientId: selectedPatient?.id,
      date: formData.get('date'),
      time: selectedTime,
      type: formData.get('type'),
      duration: durationValue ? parseInt(durationValue, 10) : null,
      notes: formData.get('notes') || '',
    }

    if (editingAppointment) {
      updateMutation.mutate({
        id: editingAppointment.id,
        data,
      })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleQuickDateFilter = (filter) => {
    setQuickDateFilter(filter)
    setDateFilter('')
    setPage(1)
  }

  return (
    <PageLayout
      title="Appointments"
      actions={
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            className="w-4 h-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Appointment
        </Button>
      }
    >
      <div className="space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <DateFilterChips
            activeFilter={quickDateFilter}
            onSelect={handleQuickDateFilter}
          />
          <input
            type="date"
            className="form-input"
            style={{ maxWidth: '200px' }}
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value)
              setQuickDateFilter('')
              setPage(1)
            }}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            className="form-input form-select"
            style={{ maxWidth: '200px' }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="">All statuses</option>
            {appointmentStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              className="form-input pl-10"
              placeholder="Search by patient name..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <Spinner className="py-12" />
      ) : appointments.length === 0 ? (
        <EmptyState message="No appointments found. Create your first appointment to get started." />
      ) : (
        <>
          {sortedDates.map((date) => (
            <AppointmentDateGroup
              key={date}
              date={date}
              appointments={groupedAppointments[date]}
              onEdit={handleOpenModal}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          ))}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false)
          resetForm()
        }}
        title={editingAppointment ? 'Edit Appointment' : 'New Appointment'}
        size="lg"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Patient *</label>
            <PatientSelector
              selectedPatient={selectedPatient}
              onSelectPatient={setSelectedPatient}
              onSearch={searchPatients}
              disabled={!!editingAppointment}
            />
            {formErrors.patient && (
              <p className="text-body-sm text-error mt-1">{formErrors.patient}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <Input
              id="date"
              name="date"
              label="Date *"
              type="date"
              required
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                setSelectedTime('')
              }}
            />
            <div>
              <label className="form-label">Time *</label>
              <SlotPicker
                slots={availableSlots}
                selectedTime={selectedTime}
                onSelectTime={setSelectedTime}
                loading={slotsLoading}
                officeHours={officeHours}
                dateInfo={dateInfo}
              />
              {formErrors.time && (
                <p className="text-body-sm text-error mt-1">{formErrors.time}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <Select
              id="type"
              name="type"
              label="Type"
              options={appointmentTypes}
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              required
            />
            <Input
              id="duration"
              name="duration"
              label="Duration (minutes)"
              type="number"
              min="5"
              step="5"
              placeholder={`Default: ${getDefaultDuration(selectedType)} min`}
              value={customDuration}
              onChange={(e) => setCustomDuration(e.target.value)}
            />
          </div>
          <p className="text-body-sm text-muted mt-1">
            Leave duration empty to use default ({getDefaultDuration(selectedType)} min for{' '}
            {appointmentTypes.find((t) => t.value === selectedType)?.label})
          </p>

          <div className="mt-4">
            <label className="form-label" htmlFor="notes">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              className="form-input form-textarea"
              rows={2}
              defaultValue={editingAppointment?.notes || ''}
            />
          </div>

          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {editingAppointment ? 'Save Changes' : 'Create Appointment'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </PageLayout>
  )
}

export default AppointmentsPage
