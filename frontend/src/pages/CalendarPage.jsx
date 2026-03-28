import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import DayCalendar from '../components/calendar/DayCalendar'
import CalendarModal from '../components/calendar/CalendarModal'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../utils/formatters'

function CalendarPage() {
  const queryClient = useQueryClient()
  const { showSuccess, showError } = useToast()
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState(null)
  const [createData, setCreateData] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['calendarDay', selectedDate],
    queryFn: () => api.appointments.dayView(selectedDate),
  })

  const appointments = data?.data?.appointments || []
  const officeHours = data?.data?.office_hours
  const dayName = data?.data?.day_name

  const createMutation = useMutation({
    mutationFn: api.appointments.create,
    onSuccess: () => {
      showSuccess('Appointment created')
      queryClient.invalidateQueries(['calendarDay', selectedDate])
      queryClient.invalidateQueries(['appointments'])
    },
    onError: (err) => {
      showError(err.response?.error?.message || 'Failed to create appointment')
    },
  })

  const rescheduleMutation = useMutation({
    mutationFn: ({ id, data }) => api.appointments.reschedule(id, data),
    onSuccess: () => {
      showSuccess('Appointment rescheduled')
      queryClient.invalidateQueries(['calendarDay', selectedDate])
      queryClient.invalidateQueries(['appointments'])
    },
    onError: (err) => {
      showError(err.response?.error?.message || 'Failed to reschedule appointment')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.appointments.update(id, data),
    onSuccess: () => {
      showSuccess('Appointment updated')
      queryClient.invalidateQueries(['calendarDay', selectedDate])
      queryClient.invalidateQueries(['appointments'])
    },
    onError: (err) => {
      showError(err.response?.error?.message || 'Failed to update appointment')
    },
  })

  const isPast = useCallback(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const selected = new Date(selectedDate + 'T00:00:00')
    return selected < today
  }, [selectedDate])

  const handlePrevDay = () => {
    const current = new Date(selectedDate + 'T00:00:00')
    current.setDate(current.getDate() - 1)
    setSelectedDate(current.toISOString().split('T')[0])
  }

  const handleNextDay = () => {
    const current = new Date(selectedDate + 'T00:00:00')
    current.setDate(current.getDate() + 1)
    setSelectedDate(current.toISOString().split('T')[0])
  }

  const handleToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0])
  }

  const handleAppointmentClick = (appointment) => {
    setEditingAppointment(appointment)
    setCreateData(null)
    setModalOpen(true)
  }

  const handleCreateAppointment = useCallback((data) => {
    setCreateData({
      time: data.time,
      duration: data.duration,
    })
    setEditingAppointment(null)
    setModalOpen(true)
  }, [])

  const handleMoveAppointment = useCallback(async (appointment, newTime) => {
    const result = await api.appointments.findAvailableTime({
      date: selectedDate,
      time: newTime,
      duration: appointment.duration,
      exclude_id: appointment.id,
    })

    let timeToUse = newTime
    if (result?.data?.suggested_time && !result?.data?.valid) {
      timeToUse = result.data.suggested_time
      showSuccess(`Moved to next available time: ${timeToUse.slice(0, 5)}`)
    }

    rescheduleMutation.mutate({
      id: appointment.id,
      data: {
        date: selectedDate,
        time: timeToUse,
        duration: appointment.duration,
      },
    })
  }, [selectedDate, rescheduleMutation, showSuccess])

  const handleResizeAppointment = useCallback((appointment, newDuration) => {
    rescheduleMutation.mutate({
      id: appointment.id,
      data: {
        date: selectedDate,
        time: appointment.time,
        duration: newDuration,
      },
    })
  }, [selectedDate, rescheduleMutation])

  const handleModalSave = async (data) => {
    if (editingAppointment) {
      await updateMutation.mutateAsync({
        id: editingAppointment.id,
        data,
      })
    } else {
      await createMutation.mutateAsync(data)
    }
    setModalOpen(false)
    setEditingAppointment(null)
    setCreateData(null)
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setEditingAppointment(null)
    setCreateData(null)
  }

  const dateDisplay = () => {
    const date = new Date(selectedDate + 'T00:00:00')
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <PageLayout
      title="Calendar"
      actions={
        <Button
          variant="primary"
          onClick={() => {
            setEditingAppointment(null)
            setCreateData({ time: null, duration: 30 })
            setModalOpen(true)
          }}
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Appointment
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handlePrevDay}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleToday}>
              Today
            </Button>
            <Button variant="ghost" size="sm" onClick={handleNextDay}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Button>
          </div>
          <div className="text-title-md font-semibold text-on-surface">
            {dateDisplay()}
          </div>
          <input
            type="date"
            className="form-input"
            style={{ maxWidth: '180px' }}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        {isLoading ? (
          <Spinner className="py-12" />
        ) : (
          <DayCalendar
            date={selectedDate}
            appointments={appointments}
            officeHours={officeHours}
            onAppointmentClick={handleAppointmentClick}
            onCreateAppointment={handleCreateAppointment}
            onMoveAppointment={handleMoveAppointment}
            onResizeAppointment={handleResizeAppointment}
            isPast={isPast()}
          />
        )}

        {!isLoading && appointments.length === 0 && officeHours?.is_working_day && (
          <p className="text-center text-muted py-8">
            Click and drag on the calendar to create an appointment
          </p>
        )}
      </div>

      <CalendarModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        appointment={editingAppointment}
        initialTime={createData?.time}
        initialDuration={createData?.duration}
        date={selectedDate}
        isPast={isPast()}
      />
    </PageLayout>
  )
}

export default CalendarPage
