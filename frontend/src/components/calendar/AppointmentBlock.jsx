import { getAppointmentTypeColor, formatTime } from '../../utils/formatters'

function AppointmentBlock({
  appointment,
  startMinutes,
  hourHeight = 60,
  onClick,
  onDragStart,
  onResizeStart,
  isDragging = false,
  isResizing = false,
  isPreview = false,
  isPast = false,
}) {
  const colors = getAppointmentTypeColor(appointment.type)
  const top = ((appointment.startMinutes - startMinutes) / 60) * hourHeight
  const height = (appointment.duration / 60) * hourHeight

  const handleMouseDown = (e) => {
    e.stopPropagation()
    if (isPast) return
    
    const rect = e.currentTarget.getBoundingClientRect()
    const clickY = e.clientY - rect.top
    const isResizeZone = clickY > rect.height - 10

    if (isResizeZone) {
      onResizeStart?.(appointment, e)
    } else {
      onDragStart?.(appointment, e)
    }
  }

  if (isPreview) {
    return (
      <div
        className="absolute left-1 right-1 border-2 border-dashed rounded-lg p-2 pointer-events-none"
        style={{
          top,
          height: Math.max(height, 30),
          borderColor: colors.border,
          backgroundColor: colors.bgLight,
        }}
      >
        <div className={`text-body-sm font-medium ${colors.textDark}`}>
          New Appointment
        </div>
        <div className={`text-body-xs ${colors.textDark}`}>
          {formatTime(appointment.time)} · {appointment.duration} min
        </div>
      </div>
    )
  }

  return (
    <div
      className={`absolute left-1 right-1 rounded-lg p-2 shadow-sm transition-shadow ${
        colors.bg} ${colors.text} ${
        isDragging ? 'opacity-50 shadow-lg' : ''
      } ${isResizing ? 'shadow-lg' : ''} ${
        isPast ? 'opacity-60' : 'cursor-grab hover:shadow-md'
      }`}
      style={{
        top,
        height: Math.max(height, 30),
        minHeight: 30,
      }}
      onClick={(e) => {
        e.stopPropagation()
        if (!isDragging && !isResizing) {
          onClick?.(appointment)
        }
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="text-body-sm font-medium truncate">
        {appointment.patient_name}
      </div>
      {height >= 50 && (
        <div className="text-body-xs opacity-90 truncate">
          {appointment.type_display || appointment.type?.replace('_', ' ')} · {appointment.duration} min
        </div>
      )}
      {height >= 70 && appointment.notes && (
        <div className="text-body-xs opacity-75 truncate mt-0.5">
          {appointment.notes}
        </div>
      )}
      <div
        className={`absolute bottom-0 left-0 right-0 h-2.5 cursor-ns-resize rounded-b-lg ${colors.bg}`}
        style={{ opacity: 0.7 }}
      />
    </div>
  )
}

export default AppointmentBlock
