import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import { Modal, ModalFooter } from '../components/ui/Modal'
import Chip from '../components/ui/Chip'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { formatDate, formatTime, appointmentTypes, appointmentStatuses } from '../utils/formatters'

function AppointmentCard({ appointment, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="card mb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
        <div>
          <h4 className="text-title-md font-semibold text-on-surface">{appointment.patient_name}</h4>
          <p className="text-body-sm text-muted">
            {formatDate(appointment.date)} at {formatTime(appointment.time)}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Chip status={appointment.status} />
          <select
            className="form-input form-select text-body-sm"
            style={{ width: '130px', padding: '0.5rem' }}
            value={appointment.status}
            onChange={(e) => onStatusChange(appointment.id, e.target.value)}
          >
            {appointmentStatuses.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <Button variant="ghost" size="icon" onClick={() => onEdit(appointment)} title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(appointment.id)} title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </Button>
        </div>
      </div>
      <div className="text-body-sm text-muted">
        <strong>Type:</strong> {appointment.type?.replace('_', ' ')}
        {appointment.notes && <><br /><strong>Notes:</strong> {appointment.notes}</>}
      </div>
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
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState(null)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientSearch, setPatientSearch] = useState('')
  const [patientSearchResults, setPatientSearchResults] = useState([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const searchRef = useRef(null)

  const { data, isLoading } = useQuery({
    queryKey: ['appointments', { page, status: statusFilter, date: dateFilter }],
    queryFn: () => api.appointments.list({
      page,
      status: statusFilter || undefined,
      date: dateFilter || undefined,
    }),
  })

  const appointments = data?.results?.data || []
  const total = data?.count || 0
  const totalPages = Math.ceil(total / 20)

  const createMutation = useMutation({
    mutationFn: api.appointments.create,
    onSuccess: () => {
      showSuccess('Appointment created')
      setModalOpen(false)
      resetForm()
      queryClient.invalidateQueries(['appointments'])
    },
    onError: () => showError('Failed to create appointment'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.appointments.update(id, data),
    onSuccess: () => {
      showSuccess('Appointment updated')
      setModalOpen(false)
      resetForm()
      queryClient.invalidateQueries(['appointments'])
    },
    onError: () => showError('Failed to update appointment'),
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

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const searchPatients = async (query) => {
    if (query.length < 2) {
      setPatientSearchResults([])
      return
    }
    const response = await api.patients.list({ search: query, limit: 10 })
    setPatientSearchResults(response?.results?.data || [])
  }

  const handlePatientSearchChange = (e) => {
    setPatientSearch(e.target.value)
    setShowSearchResults(true)
    setTimeout(() => searchPatients(e.target.value), 300)
  }

  const selectPatient = (patient) => {
    setSelectedPatient(patient)
    setPatientSearch('')
    setShowSearchResults(false)
    setPatientSearchResults([])
  }

  const clearSelectedPatient = () => {
    setSelectedPatient(null)
  }

  const resetForm = () => {
    setEditingAppointment(null)
    setSelectedPatient(null)
    setPatientSearch('')
  }

  const handleOpenModal = (appointment = null) => {
    if (appointment) {
      setEditingAppointment(appointment)
      setSelectedPatient({ id: appointment.patient, name: appointment.patient_name })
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
    if (status === 'cancelled') {
      if (!confirm('Are you sure you want to cancel this appointment?')) {
        return
      }
    }
    statusMutation.mutate({ id, status })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      patientId: selectedPatient?.id,
      date: formData.get('date'),
      time: formData.get('time'),
      type: formData.get('type'),
      notes: formData.get('notes') || '',
    }

    if (!selectedPatient) {
      showError('Please select a patient')
      return
    }

    if (editingAppointment) {
      updateMutation.mutate({
        id: editingAppointment.id,
        data: {
          patient: data.patientId,
          date: data.date,
          time: data.time,
          type: data.type,
          notes: data.notes,
        },
      })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <PageLayout
      title="Appointments"
      actions={
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          New Appointment
        </Button>
      }
    >
      <div className="flex flex-wrap gap-3 mb-4">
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
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <input
          type="date"
          className="form-input"
          style={{ maxWidth: '200px' }}
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {isLoading ? (
        <Spinner className="py-12" />
      ) : appointments.length === 0 ? (
        <EmptyState message="No appointments found. Create your first appointment to get started." />
      ) : (
        <>
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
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
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Patient *</label>
            {selectedPatient ? (
              <div className="p-3 bg-surface-container-high rounded-lg mb-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{selectedPatient.name}</span>
                  <Button variant="ghost" size="sm" type="button" onClick={clearSelectedPatient}>
                    Change
                  </Button>
                </div>
              </div>
            ) : (
              <div ref={searchRef} className="relative">
                <div className="relative">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    className="form-input pl-10"
                    placeholder="Search patients by name or phone..."
                    value={patientSearch}
                    onChange={handlePatientSearchChange}
                    autoComplete="off"
                  />
                </div>
                {showSearchResults && patientSearchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-surface-container-lowest rounded-lg shadow-ambient max-h-60 overflow-y-auto z-10 mt-1">
                    {patientSearchResults.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 cursor-pointer hover:bg-surface-container-high"
                        onClick={() => selectPatient(p)}
                      >
                        <div className="font-medium">{p.name}</div>
                        <div className="text-body-sm text-muted">{p.phone}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <Input
              id="date"
              name="date"
              label="Date"
              type="date"
              required
              defaultValue={editingAppointment?.date || new Date().toISOString().split('T')[0]}
            />
            <Input
              id="time"
              name="time"
              label="Time"
              type="time"
              required
              defaultValue={editingAppointment?.time || '09:00'}
            />
          </div>

          <div className="mt-4">
            <Select
              id="type"
              name="type"
              label="Type"
              options={appointmentTypes}
              defaultValue={editingAppointment?.type || 'consultation'}
              required
            />
          </div>

          <div className="mt-4">
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              className="form-input form-textarea"
              rows={2}
              defaultValue={editingAppointment?.notes || ''}
            />
          </div>

          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingAppointment ? 'Save Changes' : 'Create Appointment'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </PageLayout>
  )
}

export default AppointmentsPage
