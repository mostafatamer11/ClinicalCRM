import { useState, useCallback, useRef } from 'react'
import { timeToMinutes, snapToInterval, formatTime } from '../../utils/formatters'

const SLOT_INTERVAL = 15
const MIN_DURATION = 15

export function useDragDrop({
  hourHeight = 60,
  startMinutes,
  endMinutes,
  onCreate,
  onMove,
  onResize,
  findAvailableTime,
}) {
  const [dragState, setDragState] = useState(null)
  const containerRef = useRef(null)

  const getYFromEvent = useCallback((e) => {
    if (!containerRef.current) return 0
    const rect = containerRef.current.getBoundingClientRect()
    return e.clientY - rect.top
  }, [])

  const getMinutesFromY = useCallback((y) => {
    const minutes = startMinutes + (y / hourHeight) * 60
    return snapToInterval(minutes, SLOT_INTERVAL)
  }, [startMinutes, hourHeight])

  const handleGridMouseDown = useCallback((e) => {
    if (e.button !== 0) return
    
    const y = getYFromEvent(e)
    const startMins = getMinutesFromY(y)
    
    if (startMins < startMinutes || startMins >= endMinutes) return

    setDragState({
      type: 'create',
      startMinutes: startMins,
      currentMinutes: startMins,
      initialY: y,
    })
  }, [getYFromEvent, getMinutesFromY, startMinutes, endMinutes])

  const handleBlockDragStart = useCallback((appointment, e) => {
    const y = getYFromEvent(e)
    const blockStartMinutes = timeToMinutes(appointment.time)
    
    setDragState({
      type: 'move',
      appointment,
      originalMinutes: blockStartMinutes,
      currentMinutes: blockStartMinutes,
      offsetY: y - ((blockStartMinutes - startMinutes) / 60) * hourHeight,
    })
  }, [getYFromEvent, startMinutes, hourHeight])

  const handleResizeStart = useCallback((appointment, e) => {
    setDragState({
      type: 'resize',
      appointment,
      originalDuration: appointment.duration,
      currentDuration: appointment.duration,
      startMinutes: timeToMinutes(appointment.time),
    })
  }, [])

  const handleMouseMove = useCallback((e) => {
    if (!dragState) return

    const y = getYFromEvent(e)

    if (dragState.type === 'create') {
      const currentMins = getMinutesFromY(y)
      const start = Math.min(dragState.startMinutes, currentMins)
      const end = Math.max(dragState.startMinutes, currentMins)
      const duration = Math.max(end - start, MIN_DURATION)

      setDragState(prev => ({
        ...prev,
        currentMinutes: start,
        duration,
      }))
    } else if (dragState.type === 'move') {
      const newMinutes = getMinutesFromY(y - dragState.offsetY)
      const snappedMinutes = snapToInterval(newMinutes, SLOT_INTERVAL)
      const duration = dragState.appointment.duration
      
      const maxStart = endMinutes - duration
      const clampedMinutes = Math.max(startMinutes, Math.min(snappedMinutes, maxStart))

      setDragState(prev => ({
        ...prev,
        currentMinutes: clampedMinutes,
      }))
    } else if (dragState.type === 'resize') {
      const blockY = ((dragState.startMinutes - startMinutes) / 60) * hourHeight
      const resizeY = y - blockY
      const newDuration = Math.max(snapToInterval((resizeY / hourHeight) * 60, SLOT_INTERVAL), MIN_DURATION)
      
      const maxDuration = endMinutes - dragState.startMinutes
      const clampedDuration = Math.min(newDuration, maxDuration)

      setDragState(prev => ({
        ...prev,
        currentDuration: clampedDuration,
      }))
    }
  }, [dragState, getYFromEvent, getMinutesFromY, startMinutes, endMinutes, hourHeight])

  const handleMouseUp = useCallback(async () => {
    if (!dragState) return

    if (dragState.type === 'create') {
      const duration = dragState.duration || MIN_DURATION
      const hours = Math.floor(dragState.currentMinutes / 60)
      const mins = dragState.currentMinutes % 60
      const timeStr = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:00`

      onCreate?.({
        time: timeStr,
        duration,
        startMinutes: dragState.currentMinutes,
      })
    } else if (dragState.type === 'move') {
      const originalMinutes = dragState.originalMinutes
      const newMinutes = dragState.currentMinutes
      
      if (newMinutes !== originalMinutes) {
        const hours = Math.floor(newMinutes / 60)
        const mins = newMinutes % 60
        const timeStr = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:00`

        onMove?.(dragState.appointment, timeStr)
      }
    } else if (dragState.type === 'resize') {
      const originalDuration = dragState.originalDuration
      const newDuration = dragState.currentDuration

      if (newDuration !== originalDuration) {
        onResize?.(dragState.appointment, newDuration)
      }
    }

    setDragState(null)
  }, [dragState, onCreate, onMove, onResize])

  const cancelDrag = useCallback(() => {
    setDragState(null)
  }, [])

  const getPreviewBlock = useCallback(() => {
    if (!dragState) return null

    if (dragState.type === 'create') {
      return {
        id: 'preview',
        patient_name: 'New Appointment',
        time: formatTimeFromMinutes(dragState.currentMinutes),
        startMinutes: dragState.currentMinutes,
        duration: dragState.duration || MIN_DURATION,
        type: 'consultation',
      }
    }

    if (dragState.type === 'move') {
      return {
        ...dragState.appointment,
        startMinutes: dragState.currentMinutes,
        time: formatTimeFromMinutes(dragState.currentMinutes),
      }
    }

    if (dragState.type === 'resize') {
      return {
        ...dragState.appointment,
        duration: dragState.currentDuration,
      }
    }

    return null
  }, [dragState])

  return {
    containerRef,
    dragState,
    handleGridMouseDown,
    handleBlockDragStart,
    handleResizeStart,
    handleMouseMove,
    handleMouseUp,
    cancelDrag,
    getPreviewBlock,
    isDragging: dragState?.type === 'move',
    isResizing: dragState?.type === 'resize',
    isCreating: dragState?.type === 'create',
  }
}

function formatTimeFromMinutes(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:00`
}

export default useDragDrop
