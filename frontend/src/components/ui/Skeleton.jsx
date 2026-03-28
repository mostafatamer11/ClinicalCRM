function Skeleton({ className = '', variant = 'text', width, height }) {
  const baseClasses = 'animate-pulse bg-surface-container-high rounded'
  
  const variantClasses = {
    text: 'h-4',
    title: 'h-6',
    circle: 'rounded-full',
    rect: '',
    card: 'h-32',
  }

  const style = {}
  if (width) style.width = width
  if (height) style.height = height

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={style}
      aria-hidden="true"
    />
  )
}

function SkeletonCard({ className = '' }) {
  return (
    <div className={`card ${className}`} aria-hidden="true">
      <div className="flex justify-between items-start mb-3">
        <Skeleton variant="title" width="40%" />
        <Skeleton variant="text" width="80px" />
      </div>
      <Skeleton variant="text" className="mb-2" />
      <Skeleton variant="text" width="60%" />
    </div>
  )
}

function SkeletonList({ count = 5, className = '' }) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} className="mb-4" />
      ))}
    </div>
  )
}

export { Skeleton, SkeletonCard, SkeletonList }
export default Skeleton
