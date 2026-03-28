import { useState, useEffect } from 'react'
import Modal, { ModalFooter } from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import PatientSelector from '../appointments/PatientSelector'
import { appointmentTypes, formatTime, getDefaultDuration } from '../../utils/formatters'
import { api } from '../../api'

function CalendarModal({
  isOpen,
  onClose,
  onSave,
  appointment = null,
  initialTime = null,
  initialDuration = null,
  date,
  isPast = false,
}) {
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [selectedTime, setSelectedTime] = useState('')
  const [selectedType, setSelectedType] = useState('consultation')
  const [customDuration, setCustomDuration] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (appointment) {
        setSelectedPatient({ id: appointment.patient_id, name: appointment.patient_name })
        setSelectedTime(appointment.time)
        setSelectedType(appointment.type)
        setCustomDuration(appointment.duration?.toString() || '')
        setNotes(appointment.notes || '')
      } else {
        setSelectedPatient(null)
        setSelectedTime(initialTime || '')
        setSelectedType('consultation')
        setCustomDuration(initialDuration?.toString() || '')
        setNotes('')
      }
      setErrors({})
    }
  }, [isOpen, appointment, initialTime, initialDuration])

  const searchPatients = async (query) => {
    const response = await api.patients.list({ search: query, limit: 10 })
    return response?.results?.data || []
  }

  const validate = () => {
    const newErrors = {}
    if (!selectedPatient) {
      newErrors.patient = 'Please select a patient'
    }
    if (!selectedTime) {
      newErrors.time = 'Time is required'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const duration = customDuration ? parseInt(customDuration, 10) : getDefaultDuration(selectedType)
      
      await onSave({
        id: appointment?.id,
        patientId: selectedPatient.id,
        date,
        time: selectedTime,
        type: selectedType,
        duration,
        notes,
      })
      
      onClose()
    } catch (error) {
      setErrors({ submit: error.message || 'Failed to save appointment' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!appointment) return
    if (!confirm('Are you sure you want to delete this appointment?')) return

    setIsSubmitting(true)
    try {
      await api.appointments.delete(appointment.id)
      onClose()
    } catch (error) {
      setErrors({ submit: error.message || 'Failed to delete appointment' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const timeDisplay = selectedTime ? formatTime(selectedTime) : ''
  const durationDisplay = customDuration || getDefaultDuration(selectedType)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={appointment ? 'Edit Appointment' : 'New Appointment'}
      size="md"
    >
      <form onSubmit={handleSubmit}>
        {errors.submit && (
          <div className="mb-4 p-3 bg-error-light text-error rounded-lg text-body-sm">
            {errors.submit}
          </div>
        )}

        {isPast && (
          <div className="mb-4 p-3 bg-warning-light text-warning rounded-lg text-body-sm">
            This appointment is in the past. Changes may be limited.
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Patient *</label>
          <PatientSelector
            selectedPatient={selectedPatient}
            onSelectPatient={setSelectedPatient}
            onSearch={searchPatients}
            disabled={!!appointment}
          />
          {errors.patient && (
            <p className="text-body-sm text-error mt-1">{errors.patient}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <Input
            id="time"
            label="Time *"
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            error={errors.time}
            required
          />
          <Input
            id="duration"
            label="Duration (min)"
            type="number"
            min="5"
            step="5"
            value={customDuration}
            onChange={(e) => setCustomDuration(e.target.value)}
            placeholder={`Default: ${getDefaultDuration(selectedType)}`}
          />
        </div>

        <div className="mt-4">
          <Select
            id="type"
            label="Type"
            options={appointmentTypes}
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            required
          />
        </div>

        <p className="text-body-sm text-muted mt-1">
          {timeDisplay && `${timeDisplay} · ${durationDisplay} min · ${appointmentTypes.find(t => t.value === selectedType)?.label}`}
        </p>

        <div className="mt-4">
          <label className="form-label" htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            className="form-input form-textarea"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <ModalFooter>
          {appointment && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleDelete}
              className="text-error hover:bg-error-light"
              disabled={isSubmitting}
            >
              Delete
            </Button>
          )}
          <div className="flex-1" />
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : appointment ? 'Save' : 'Create'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  )
}

export default CalendarModal
