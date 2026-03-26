import { useEffect } from 'react'
import Button from './Button'

function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  }

  return (
    <div 
      className="modal-overlay active" 
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`modal ${sizeClasses[size]}`}>
        <div className="flex items-center justify-between p-6 border-b border-outline-ghost">
          <h3 className="text-title-lg font-semibold text-on-surface">{title}</h3>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close modal">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  )
}

function ModalFooter({ children, className = '' }) {
  return (
    <div className={`flex justify-end gap-3 pt-6 mt-6 border-t border-outline-ghost ${className}`}>
      {children}
    </div>
  )
}

export { Modal, ModalFooter }
export default Modal
