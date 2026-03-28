import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import Chip from '../components/ui/Chip'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import { Modal, ModalFooter } from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { formatDate, formatTime, dayNames, appointmentStatuses } from '../utils/formatters'
import { useConfirm } from '../hooks/useConfirm'

function StatCard({ label, value, icon }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <span className="text-label-lg text-muted">{label}</span>
        <div className="p-2 bg-primary-light rounded-lg text-primary">
          {icon}
        </div>
      </div>
      <div className="text-headline-sm font-display font-bold text-on-surface">{value}</div>
    </div>
  )
}

function AppointmentItem({ appointment, onStatusChange, showActions = true }) {
  const { showSuccess, showError } = useToast()
  const queryClient = useQueryClient()

  const statusMutation = useMutation({
    mutationFn: (status) => api.appointments.updateStatus(appointment.id, status),
    onSuccess: () => {
      showSuccess('Status updated')
      queryClient.invalidateQueries(['dashboard'])
    },
    onError: () => {
      showError('Failed to update status')
    },
  })

  return (
    <div className="flex items-center justify-between py-3 border-b border-outline-ghost last:border-b-0">
      <div>
        <p className="font-medium text-on-surface">{appointment.patient_name}</p>
        <p className="text-body-sm text-muted">
          {formatDate(appointment.date)} at {formatTime(appointment.time)}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Chip status={appointment.status} />
        {showActions && (
          <>
            {appointment.status === 'pending' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => statusMutation.mutate('confirmed')}
              >
                Confirm
              </Button>
            )}
            {appointment.status === 'confirmed' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => statusMutation.mutate('completed')}
              >
                Complete
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (confirm('Are you sure you want to cancel this appointment?')) {
                  statusMutation.mutate('cancelled')
                }
              }}
            >
              Cancel
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

function DashboardPage() {
  const { showSuccess, showError } = useToast()
  const queryClient = useQueryClient()
  const [officeHoursModalOpen, setOfficeHoursModalOpen] = useState(false)

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: api.dashboard.stats,
  })

  const { data: pendingData, isLoading: pendingLoading } = useQuery({
    queryKey: ['dashboard', 'pending'],
    queryFn: api.dashboard.pending,
  })

  const { data: confirmedData, isLoading: confirmedLoading } = useQuery({
    queryKey: ['dashboard', 'confirmed'],
    queryFn: api.dashboard.confirmed,
  })

  const { data: leadsData, isLoading: leadsLoading } = useQuery({
    queryKey: ['dashboard', 'recentLeads'],
    queryFn: api.dashboard.recentLeads,
  })

  const { data: officeHoursData, isLoading: officeHoursLoading } = useQuery({
    queryKey: ['officeHours'],
    queryFn: api.officeHours.list,
  })

  const officeHours = officeHoursData?.data || []
  const officeHoursMap = {}
  officeHours.forEach((h) => {
    officeHoursMap[h.day_of_week] = h
  })

  const saveOfficeHoursMutation = useMutation({
    mutationFn: async (data) => {
      const promises = data.map((day) => {
        const existing = officeHoursMap[day.day_of_week]
        if (existing?.id) {
          return api.officeHours.update(existing.id, day)
        }
        return api.officeHours.create(day)
      })
      return Promise.all(promises)
    },
    onSuccess: () => {
      showSuccess('Office hours saved')
      setOfficeHoursModalOpen(false)
      queryClient.invalidateQueries(['officeHours'])
    },
    onError: () => {
      showError('Failed to save office hours')
    },
  })

  const handleSubmitOfficeHours = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const days = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
      day_of_week: day,
      is_working_day: formData.get(`day_${day}_open`) === 'on',
      start_time: formData.get(`day_${day}_start_time`) || '09:00',
      end_time: formData.get(`day_${day}_end_time`) || '17:00',
    }))
    saveOfficeHoursMutation.mutate(days)
  }

  const stats = statsData?.data || {}

  return (
    <PageLayout
      title="Dashboard"
      actions={
        <Button variant="primary" onClick={() => setOfficeHoursModalOpen(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit Hours
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Patients"
          value={statsLoading ? '-' : stats.totalPatients || 0}
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <StatCard
          label="Upcoming Appointments"
          value={statsLoading ? '-' : stats.upcomingAppointments || 0}
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatCard
          label="Active Leads"
          value={statsLoading ? '-' : stats.activeLeads || 0}
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          }
        />
        <StatCard
          label="Conversion Rate"
          value={statsLoading ? '-' : `${stats.conversionRate || 0}%`}
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-title-md font-semibold text-on-surface">Pending Confirmation</h3>
            <a href="/appointments?status=pending" className="text-body-sm text-primary hover:underline">
              View All
            </a>
          </div>
          <div>
            {pendingLoading ? (
              <Spinner />
            ) : pendingData?.data?.length > 0 ? (
              pendingData.data.map((apt) => (
                <AppointmentItem key={apt.id} appointment={apt} />
              ))
            ) : (
              <EmptyState message="No pending appointments" />
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-title-md font-semibold text-on-surface">Confirmed (Awaiting Completion)</h3>
            <a href="/appointments?status=confirmed" className="text-body-sm text-primary hover:underline">
              View All
            </a>
          </div>
          <div>
            {confirmedLoading ? (
              <Spinner />
            ) : confirmedData?.data?.length > 0 ? (
              confirmedData.data.map((apt) => (
                <AppointmentItem key={apt.id} appointment={apt} />
              ))
            ) : (
              <EmptyState message="No confirmed appointments" />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-title-md font-semibold text-on-surface">Recent Leads</h3>
          </div>
          <div>
            {leadsLoading ? (
              <Spinner />
            ) : leadsData?.data?.length > 0 ? (
              leadsData.data.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between py-3 border-b border-outline-ghost last:border-b-0">
                  <div>
                    <p className="font-medium text-on-surface">{lead.name}</p>
                    <p className="text-body-sm text-muted">{lead.phone}</p>
                  </div>
                  <Chip status={lead.status} />
                </div>
              ))
            ) : (
              <EmptyState message="No recent leads" />
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-title-md font-semibold text-on-surface">Office Hours</h3>
          </div>
          <div>
            {officeHoursLoading ? (
              <Spinner />
            ) : (
              <div className="space-y-2">
                {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                  const hours = officeHoursMap[day]
                  return (
                    <div
                      key={day}
                      className="flex items-center justify-between p-2 bg-surface-container-low rounded-md"
                    >
                      <span className="font-medium">{dayNames[day]}</span>
                      {hours?.is_working_day ? (
                        <span className="text-primary">
                          {formatTime(hours.start_time)} - {formatTime(hours.end_time)}
                        </span>
                      ) : (
                        <span className="text-muted">Closed</span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={officeHoursModalOpen}
        onClose={() => setOfficeHoursModalOpen(false)}
        title="Configure Office Hours"
        size="lg"
      >
        <form onSubmit={handleSubmitOfficeHours}>
          <div className="space-y-3">
            {[0, 1, 2, 3, 4, 5, 6].map((day) => {
              const hours = officeHoursMap[day] || {}
              const isWorkingDay = hours.is_working_day !== false
              return (
                <div
                  key={day}
                  className="grid grid-cols-[120px_80px_1fr_1fr] gap-4 items-center py-2 border-b border-outline-ghost"
                >
                  <span className="font-medium">{dayNames[day]}</span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name={`day_${day}_open`}
                      defaultChecked={isWorkingDay}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-body-sm">Open</span>
                  </label>
                  <input
                    type="time"
                    name={`day_${day}_start_time`}
                    defaultValue={hours.start_time || '09:00'}
                    className="form-input"
                  />
                  <input
                    type="time"
                    name={`day_${day}_end_time`}
                    defaultValue={hours.end_time || '17:00'}
                    className="form-input"
                  />
                </div>
              )
            })}
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setOfficeHoursModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saveOfficeHoursMutation.isPending}>
              {saveOfficeHoursMutation.isPending ? 'Saving...' : 'Save Hours'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </PageLayout>
  )
}

export default DashboardPage
