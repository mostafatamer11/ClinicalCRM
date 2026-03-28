import { useState, useCallback } from 'react'

export function useConfirm() {
  const [state, setState] = useState({
    isOpen: false,
    title: 'Confirm',
    message: '',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    variant: 'danger',
    resolvePromise: null,
  })

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      setState({
        isOpen: true,
        title: options.title || 'Confirm',
        message: options.message || 'Are you sure?',
        confirmLabel: options.confirmLabel || 'Confirm',
        cancelLabel: options.cancelLabel || 'Cancel',
        variant: options.variant || 'danger',
        resolvePromise: resolve,
      })
    })
  }, [])

  const confirmDelete = useCallback((itemName = 'this item') => {
    return confirm({
      title: 'Delete Confirmation',
      message: `Are you sure you want to delete ${itemName}? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    })
  }, [confirm])

  const confirmCancel = useCallback((itemName = 'this appointment') => {
    return confirm({
      title: 'Cancel Confirmation',
      message: `Are you sure you want to cancel ${itemName}?`,
      confirmLabel: 'Yes, Cancel',
      variant: 'warning',
    })
  }, [confirm])

  const handleConfirm = useCallback(() => {
    state.resolvePromise?.(true)
    setState(prev => ({ ...prev, isOpen: false, resolvePromise: null }))
  }, [state.resolvePromise])

  const handleCancel = useCallback(() => {
    state.resolvePromise?.(false)
    setState(prev => ({ ...prev, isOpen: false, resolvePromise: null }))
  }, [state.resolvePromise])

  const getDialogProps = useCallback(() => {
    if (!state.isOpen) return null
    return {
      isOpen: state.isOpen,
      title: state.title,
      message: state.message,
      confirmLabel: state.confirmLabel,
      cancelLabel: state.cancelLabel,
      variant: state.variant,
      onConfirm: handleConfirm,
      onCancel: handleCancel,
    }
  }, [state, handleConfirm, handleCancel])

  return {
    confirm,
    confirmDelete,
    confirmCancel,
    getDialogProps,
  }
}

export default useConfirm
