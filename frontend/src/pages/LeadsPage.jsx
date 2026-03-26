import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import PageLayout from '../components/layout/PageLayout'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import { Modal, ModalFooter } from '../components/ui/Modal'
import Chip from '../components/ui/Chip'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { sourceOptions, leadStatuses } from '../utils/formatters'

function LeadCard({ lead, onEdit, onDelete, onConvert }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <h4 className="text-title-md font-semibold text-on-surface">{lead.name}</h4>
          <Chip status={lead.status} />
        </div>
        <div className="flex items-center gap-1">
          {lead.status !== 'converted' && (
            <Button variant="ghost" size="icon" onClick={() => onConvert(lead.id)} title="Convert to Patient">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={() => onEdit(lead)} title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(lead.id)} title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </Button>
        </div>
      </div>
      <div className="space-y-1 text-body-sm">
        <p><strong className="text-muted">Phone:</strong> {lead.phone}</p>
        {lead.email && <p><strong className="text-muted">Email:</strong> {lead.email}</p>}
        {lead.source && <p><strong className="text-muted">Source:</strong> {lead.source.replace('_', ' ')}</p>}
        {lead.notes && <p><strong className="text-muted">Notes:</strong> {lead.notes}</p>}
      </div>
    </div>
  )
}

function LeadsPage() {
  const queryClient = useQueryClient()
  const { showSuccess, showError } = useToast()

  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['leads', { page, status: statusFilter }],
    queryFn: () => api.leads.list({ page, status: statusFilter || undefined }),
  })

  const leads = data?.results?.data || []
  const total = data?.count || 0
  const totalPages = Math.ceil(total / 20)

  const createMutation = useMutation({
    mutationFn: api.leads.create,
    onSuccess: () => {
      showSuccess('Lead created')
      setModalOpen(false)
      setEditingLead(null)
      queryClient.invalidateQueries(['leads'])
    },
    onError: () => showError('Failed to create lead'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.leads.update(id, data),
    onSuccess: () => {
      showSuccess('Lead updated')
      setModalOpen(false)
      setEditingLead(null)
      queryClient.invalidateQueries(['leads'])
    },
    onError: () => showError('Failed to update lead'),
  })

  const deleteMutation = useMutation({
    mutationFn: api.leads.delete,
    onSuccess: () => {
      showSuccess('Lead deleted')
      queryClient.invalidateQueries(['leads'])
    },
    onError: () => showError('Failed to delete lead'),
  })

  const convertMutation = useMutation({
    mutationFn: api.leads.convert,
    onSuccess: () => {
      showSuccess('Lead converted to patient')
      queryClient.invalidateQueries(['leads'])
    },
    onError: () => showError('Failed to convert lead'),
  })

  const handleOpenModal = (lead = null) => {
    setEditingLead(lead)
    setModalOpen(true)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this lead?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleConvert = (id) => {
    if (confirm('Convert this lead to a patient?')) {
      convertMutation.mutate(id)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email') || null,
      source: formData.get('source') || null,
      notes: formData.get('notes') || null,
    }

    if (editingLead) {
      updateMutation.mutate({ id: editingLead.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <PageLayout
      title="Leads"
      actions={
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Lead
        </Button>
      }
    >
      <div className="mb-6">
        <select
          className="form-input form-select"
          style={{ maxWidth: '200px' }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All statuses</option>
          {leadStatuses.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <Spinner className="py-12" />
      ) : leads.length === 0 ? (
        <EmptyState message="No leads found. Add your first lead to get started." />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {leads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onEdit={handleOpenModal}
                onDelete={handleDelete}
                onConvert={handleConvert}
              />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingLead(null)
        }}
        title={editingLead ? 'Edit Lead' : 'Add Lead'}
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="name"
              name="name"
              label="Name"
              required
              defaultValue={editingLead?.name || ''}
            />
            <Input
              id="phone"
              name="phone"
              label="Phone"
              type="tel"
              required
              defaultValue={editingLead?.phone || ''}
            />
            <Input
              id="email"
              name="email"
              label="Email"
              type="email"
              defaultValue={editingLead?.email || ''}
            />
            <Select
              id="source"
              name="source"
              label="Source"
              options={sourceOptions}
              defaultValue={editingLead?.source || ''}
              placeholder="Select source"
            />
          </div>
          <div className="mt-4">
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              className="form-input form-textarea"
              rows={3}
              defaultValue={editingLead?.notes || ''}
            />
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingLead ? 'Save Changes' : 'Add Lead'}
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </PageLayout>
  )
}

export default LeadsPage
