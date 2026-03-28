import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import { Modal, ModalFooter } from '../components/ui/Modal'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { formatDate, sourceOptions, appointmentTypes, getDefaultDuration, formatTime } from '../utils/formatters'

function PatientCard({ patient, onEdit, onDelete, onSchedule }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <h4 className="text-title-md font-semibold text-on-surface">{patient.name}</h4>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onSchedule(patient)} title="Schedule Appointment">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onEdit(patient)} title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(patient.id)} title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </Button>
        </div>
      </div>
      <div className="space-y-1 text-body-sm">
        <p><strong className="text-muted">Phone:</strong> {patient.phone}</p>
        {patient.email && <p><strong className="text-muted">Email:</strong> {patient.email}</p>}
        {patient.dob && <p><strong className="text-muted">DOB:</strong> {formatDate(patient.dob)}</p>}
        {patient.source && <p><strong className="text-muted">Source:</strong> {patient.source.replace('_', ' ')}</p>}
      </div>
    </div>
  )
}

function PatientsPage() {
  const queryClient = useQueryClient()
  const { showSuccess, showError } = useToast()

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [searchTimeout, setSearchTimeout] = useState(null)
  const [scheduleDate, setScheduleDate] = useState(new Date().toISOString().split('T')[0])
  const [scheduleTime, setScheduleTime] = useState('')
  const [scheduleType, setScheduleType] = useState('consultation')
  const [scheduleDuration, setScheduleDuration] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['patients', { page, search }],
    queryFn: () => api.patients.list({ page, search: search || undefined }),
  })

  const patients = data?.results?.data || []
  const total = data?.count || 0
  const totalPages = Math.ceil(total / 20)

  const { data: slotsData, isLoading: slotsLoading } = useQuery({
    queryKey: ['availableSlots', scheduleDate],
    queryFn: () => api.availableSlots.get(scheduleDate),
    enabled: scheduleModalOpen,
  })

  const availableSlots = slotsData?.data?.slots || []

  const createMutation = useMutation({
    mutationFn: api.patients.create,
    onSuccess: () => {
      showSuccess('Patient created')
      setModalOpen(false)
      queryClient.invalidateQueries(['patients'])
    },
    onError: () => showError('Failed to create patient'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.patients.update(id, data),
    onSuccess: () => {
      showSuccess('Patient updated')
      setModalOpen(false)
      queryClient.invalidateQueries(['patients'])
    },
    onError: () => showError('Failed to update patient'),
  })

  const deleteMutation = useMutation({
    mutationFn: api.patients.delete,
    onSuccess: () => {
      showSuccess('Patient deleted')
      queryClient.invalidateQueries(['patients'])
    },
    onError: () => showError('Failed to delete patient'),
  })

  const createAppointmentMutation = useMutation({
    mutationFn: api.appointments.create,
    onSuccess: () => {
      showSuccess('Appointment scheduled')
      setScheduleModalOpen(false)
      setSelectedPatient(null)
      setScheduleDate(new Date().toISOString().split('T')[0])
      setScheduleTime('')
      setScheduleType('consultation')
      setScheduleDuration('')
    },
    onError: () => showError('Failed to schedule appointment'),
  })

  const handleOpenModal = (patient = null) => {
    setEditingPatient(patient)
    setModalOpen(true)
  }

  const handleOpenScheduleModal = (patient) => {
    setSelectedPatient(patient)
    setScheduleDate(new Date().toISOString().split('T')[0])
    setScheduleTime('')
    setScheduleType('consultation')
    setScheduleDuration('')
    setScheduleModalOpen(true)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this patient?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email') || null,
      dob: formData.get('dob') || null,
      source: formData.get('source') || null,
      notes: formData.get('notes') || null,
    }

    if (editingPatient) {
      updateMutation.mutate({ id: editingPatient.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleScheduleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const durationValue = formData.get('duration')
    
    if (!scheduleTime) {
      showError('Please select a time slot')
      return
    }
    
    createAppointmentMutation.mutate({
      patientId: selectedPatient.id,
      date: formData.get('date'),
      time: scheduleTime,
      type: formData.get('type'),
      duration: durationValue ? parseInt(durationValue, 10) : null,
      notes: formData.get('notes') || '',
    })
  }

  const handleSearchChange = (e) => {
    clearTimeout(searchTimeout)
    setSearchTimeout(setTimeout(() => {
      setSearch(e.target.value)
      setPage(1)
    }, 300))
  }

  return (
    <PageLayout
      title="Patients"
      actions={
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Patient
        </Button>
      }
    >
      <div className="mb-6">
        <div className="relative max-w-xs">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search patients..."
            className="form-input pl-10"
            onChange={handleSearchChange}
          />
        </div>
      </div>

      {isLoading ? (
        <Spinner className="py-12" />
      ) : patients.length === 0 ? (
        <EmptyState message="No patients found. Add your first patient to get started." />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {patients.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onEdit={handleOpenModal}
                onDelete={handleDelete}
                onSchedule={handleOpenScheduleModal}
              />
            ))}
          </div>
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
          setEditingPatient(null)
        }}
        title={editingPatient ? 'Edit Patient' : 'Add Patient'}
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="name"
              name="name"
              label="Name"
              required
              defaultValue={editingPatient?.name || ''}
            />
            <Input
              id="phone"
              name="phone"
              label="Phone"
              type="tel"
              required
              defaultValue={editingPatient?.phone || ''}
            />
            <Input
              id="email"
              name="email"
              label="Email"
              type="email"
              defaultValue={editingPatient?.email || ''}
            />
            <Input
              id="dob"
              name="dob"
              label="Date of Birth"
              type="date"
              defaultValue={editingPatient?.dob || ''}
            />
            <Select
              id="source"
              name="source"
              label="Source"
              options={sourceOptions}
              defaultValue={editingPatient?.source || ''}
              placeholder="Select source"
            />
          </div>
          <div className="mt-4">
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              className="form-input form-textarea"
              rows={2}
              defaultValue={editingPatient?.notes || ''}
            />
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingPatient ? 'Save Changes' : 'Add Patient'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      <Modal
        isOpen={scheduleModalOpen}
        onClose={() => {
          setScheduleModalOpen(false)
          setSelectedPatient(null)
        }}
        title="Schedule Appointment"
      >
        <form onSubmit={handleScheduleSubmit}>
          <div className="p-4 bg-surface-container-high rounded-lg mb-4">
            <p className="font-medium">{selectedPatient?.name}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="date"
              name="date"
              label="Date"
              type="date"
              required
              value={scheduleDate}
              onChange={(e) => {
                setScheduleDate(e.target.value)
                setScheduleTime('')
              }}
            />
            <div>
              <label className="form-label">Time</label>
              <input type="hidden" name="time" value={scheduleTime} />
              <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-surface-container-low rounded-lg">
                {slotsLoading ? (
                  <div className="col-span-4 text-center py-4 text-muted">Loading slots...</div>
                ) : availableSlots.length === 0 ? (
                  <div className="col-span-4 text-center py-4 text-muted">No slots available</div>
                ) : (
                  availableSlots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setScheduleTime(slot.time)}
                      className={`p-2 text-sm rounded-md transition-colors ${
                        scheduleTime === slot.time
                          ? 'bg-primary text-on-primary'
                          : slot.available
                          ? 'bg-surface-container-high hover:bg-primary-light hover:text-primary'
                          : 'bg-surface-container-highest text-muted cursor-not-allowed opacity-50'
                      }`}
                    >
                      {formatTime(slot.time)}
                    </button>
                  ))
                )}
              </div>
              {!scheduleTime && (
                <p className="text-body-sm text-error mt-1">Please select a time slot</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Select
              id="type"
              name="type"
              label="Type"
              options={appointmentTypes}
              value={scheduleType}
              onChange={(e) => setScheduleType(e.target.value)}
              required
            />
            <Input
              id="duration"
              name="duration"
              label="Duration (minutes)"
              type="number"
              min="5"
              step="5"
              placeholder={`Default: ${getDefaultDuration(scheduleType)} min`}
              value={scheduleDuration}
              onChange={(e) => setScheduleDuration(e.target.value)}
            />
          </div>
          <p className="text-body-sm text-muted mt-1">
            Leave duration empty to use default ({getDefaultDuration(scheduleType)} min for {appointmentTypes.find(t => t.value === scheduleType)?.label})
          </p>
          <div className="mt-4">
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              className="form-input form-textarea"
              rows={2}
            />
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setScheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={createAppointmentMutation.isPending}>
              Schedule
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </PageLayout>
  )
}

export default PatientsPage
