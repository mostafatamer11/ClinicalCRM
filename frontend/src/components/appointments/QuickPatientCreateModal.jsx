import { useState } from 'react'
import Modal, { ModalFooter } from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'

function QuickPatientCreateModal({
  isOpen,
  onClose,
  onCreated,
  initialName = '',
}) {
  const [name, setName] = useState(initialName)
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const resetForm = () => {
    setName('')
    setPhone('')
    setEmail('')
    setErrors({})
    setIsSubmitting(false)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const validate = () => {
    const newErrors = {}
    if (!name.trim()) {
      newErrors.name = 'Name is required'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const { api } = await import('../../api')
      const response = await api.patients.quickCreate({
        name: name.trim(),
        phone: phone.trim() || null,
        email: email.trim() || null,
      })
      
      if (response?.data) {
        onCreated(response.data)
        resetForm()
      }
    } catch (error) {
      console.error('Failed to create patient:', error)
      setErrors({ submit: error.message || 'Failed to create patient' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Quick Create Patient"
      size="sm"
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <Input
              id="quick-patient-name"
              name="name"
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Patient name"
              required
              error={errors.name}
              autoFocus
            />
          </div>

          <div>
            <Input
              id="quick-patient-phone"
              name="phone"
              label="Phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number (optional)"
            />
          </div>

          <div>
            <Input
              id="quick-patient-email"
              name="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address (optional)"
            />
          </div>

          {errors.submit && (
            <p className="text-body-sm text-error">{errors.submit}</p>
          )}

          <p className="text-body-sm text-muted">
            You can add more details later from the Patients page.
          </p>
        </div>

        <ModalFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Patient'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  )
}

export default QuickPatientCreateModal
