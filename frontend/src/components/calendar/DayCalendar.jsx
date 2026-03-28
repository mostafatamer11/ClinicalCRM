import { useMemo } from 'react'
import TimeAxis from './TimeAxis'
import AppointmentBlock from './AppointmentBlock'
import { useDragDrop } from './useDragDrop'
import { timeToMinutes } from '../../utils/formatters'

const HOUR_HEIGHT = 60

function DayCalendar({
  date,
  appointments = [],
  officeHours,
  onAppointmentClick,
  onCreateAppointment,
  onMoveAppointment,
  onResizeAppointment,
  isPast = false,
}) {
  const { startHour, endHour } = useMemo(() => {
    if (!officeHours || !officeHours.is_working_day) {
      return { startHour: 8, endHour: 18 }
    }
    const start = officeHours.start_time.split(':').map(Number)
    const end = officeHours.end_time.split(':').map(Number)
    return {
      startHour: start[0],
      endHour: end[0],
    }
  }, [officeHours])

  const startMinutes = startHour * 60
  const endMinutes = endHour * 60
  const totalHeight = (endHour - startHour) * HOUR_HEIGHT

  const processedAppointments = useMemo(() => {
    return appointments.map(appt => ({
      ...appt,
      startMinutes: timeToMinutes(appt.time),
    })).sort((a, b) => a.startMinutes - b.startMinutes)
  }, [appointments])

  const {
    containerRef,
    dragState,
    handleGridMouseDown,
    handleBlockDragStart,
    handleResizeStart,
    handleMouseMove,
    handleMouseUp,
    getPreviewBlock,
    isDragging,
    isResizing,
    isCreating,
  } = useDragDrop({
    hourHeight: HOUR_HEIGHT,
    startMinutes,
    endMinutes,
    onCreate: onCreateAppointment,
    onMove: onMoveAppointment,
    onResize: onResizeAppointment,
  })

  const previewBlock = getPreviewBlock()
  const draggingId = dragState?.type === 'move' ? dragState.appointment.id : null
  const resizingId = dragState?.type === 'resize' ? dragState.appointment.id : null

  const hours = []
  for (let h = startHour; h <= endHour; h++) {
    hours.push(h)
  }

  return (
    <div className="flex bg-surface-container-lowest rounded-lg overflow-hidden border border-outline-ghost">
      <TimeAxis startHour={startHour} endHour={endHour} hourHeight={HOUR_HEIGHT} />
      
      <div
        ref={containerRef}
        className="flex-1 relative select-none"
        style={{ height: totalHeight + HOUR_HEIGHT }}
        onMouseDown={!isPast ? handleGridMouseDown : undefined}
        onMouseMove={dragState ? handleMouseMove : undefined}
        onMouseUp={dragState ? handleMouseUp : undefined}
        onMouseLeave={dragState ? handleMouseUp : undefined}
      >
        {hours.slice(0, -1).map((hour) => (
          <div
            key={hour}
            className="absolute left-0 right-0 border-t border-outline-ghost"
            style={{
              top: (hour - startHour) * HOUR_HEIGHT,
            }}
          />
        ))}

        {processedAppointments.map((appt) => (
          <AppointmentBlock
            key={appt.id}
            appointment={appt}
            startMinutes={startMinutes}
            hourHeight={HOUR_HEIGHT}
            onClick={onAppointmentClick}
            onDragStart={handleBlockDragStart}
            onResizeStart={handleResizeStart}
            isDragging={draggingId === appt.id}
            isResizing={resizingId === appt.id}
            isPast={isPast}
          />
        ))}

        {previewBlock && (isCreating || isDragging || isResizing) && (
          <AppointmentBlock
            appointment={previewBlock}
            startMinutes={startMinutes}
            hourHeight={HOUR_HEIGHT}
            isPreview={isCreating}
            isDragging={isDragging && !isCreating}
          />
        )}

        {!officeHours && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-container/80">
            <p className="text-muted">No office hours configured for this day</p>
          </div>
        )}

        {officeHours && !officeHours.is_working_day && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-container/80">
            <p className="text-muted">Closed on this day</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DayCalendar
