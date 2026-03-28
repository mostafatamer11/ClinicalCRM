const PHONE_REGEX = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function useFormValidation(rules = {}) {
  const validate = (values) => {
    const errors = {}

    Object.entries(rules).forEach(([field, fieldRules]) => {
      const value = values[field]

      if (fieldRules.required && (!value || (typeof value === 'string' && !value.trim()))) {
        errors[field] = fieldRules.requiredMessage || `${field} is required`
        return
      }

      if (value && fieldRules.email && !EMAIL_REGEX.test(value)) {
        errors[field] = fieldRules.emailMessage || 'Please enter a valid email address'
        return
      }

      if (value && fieldRules.phone && !PHONE_REGEX.test(value.replace(/\s/g, ''))) {
        errors[field] = fieldRules.phoneMessage || 'Please enter a valid phone number'
        return
      }

      if (value && fieldRules.minLength && value.length < fieldRules.minLength) {
        errors[field] = fieldRules.minLengthMessage || `Must be at least ${fieldRules.minLength} characters`
        return
      }

      if (value && fieldRules.maxLength && value.length > fieldRules.maxLength) {
        errors[field] = fieldRules.maxLengthMessage || `Must be at most ${fieldRules.maxLength} characters`
        return
      }

      if (value && fieldRules.min !== undefined && Number(value) < fieldRules.min) {
        errors[field] = fieldRules.minMessage || `Must be at least ${fieldRules.min}`
        return
      }

      if (value && fieldRules.max !== undefined && Number(value) > fieldRules.max) {
        errors[field] = fieldRules.maxMessage || `Must be at most ${fieldRules.max}`
        return
      }

      if (value && fieldRules.pattern && !fieldRules.pattern.test(value)) {
        errors[field] = fieldRules.patternMessage || 'Invalid format'
        return
      }

      if (value && fieldRules.notFutureDate) {
        const date = new Date(value)
        const today = new Date()
        today.setHours(23, 59, 59, 999)
        if (date > today) {
          errors[field] = fieldRules.notFutureDateMessage || 'Date cannot be in the future'
        }
      }

      if (fieldRules.custom) {
        const customError = fieldRules.custom(value, values)
        if (customError) {
          errors[field] = customError
        }
      }
    })

    return errors
  }

  const validateField = (field, value, allValues = {}) => {
    if (!rules[field]) return null
    
    const errors = validate({ ...allValues, [field]: value })
    return errors[field] || null
  }

  const isValid = (values) => {
    const errors = validate(values)
    return Object.keys(errors).length === 0
  }

  return { validate, validateField, isValid }
}

export default useFormValidation
