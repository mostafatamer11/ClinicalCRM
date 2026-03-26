import { getStatusChipClass } from '../../utils/formatters'

function Chip({ status, className = '' }) {
  return (
    <span className={`chip ${getStatusChipClass(status)} ${className}`}>
      {status}
    </span>
  )
}

export default Chip
