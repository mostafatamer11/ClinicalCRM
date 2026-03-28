import { timeToMinutes, minutesToTime } from '../../utils/formatters'

function TimeAxis({ startHour, endHour, hourHeight = 60 }) {
  const hours = []
  for (let h = startHour; h <= endHour; h++) {
    hours.push(h)
  }

  return (
    <div className="flex-shrink-0 w-16 border-r border-outline-ghost">
      {hours.map((hour, index) => (
        <div
          key={hour}
          className="relative"
          style={{ height: index === hours.length - 1 ? 0 : hourHeight }}
        >
          <span className="absolute -top-2.5 right-2 text-body-sm text-muted">
            {minutesToTime(hour * 60).replace(' AM', '').replace(' PM', '')}
          </span>
        </div>
      ))}
    </div>
  )
}

export default TimeAxis
