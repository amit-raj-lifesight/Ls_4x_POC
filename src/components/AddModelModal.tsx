import { useEffect, useState, type FormEvent } from 'react'
import { CATEGORIES, STATUSES, type CreateModelInput, type ModelCategory, type ModelStatus } from '@/api/models'

interface AddModelModalProps {
  open: boolean
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (input: CreateModelInput) => void
}

const EMPTY_FORM: CreateModelInput = {
  title: '',
  body: '',
  category: 'attribution',
  status: 'draft',
  userId: 1,
}

export default function AddModelModal({ open, isSubmitting, onClose, onSubmit }: AddModelModalProps) {
  const [form, setForm] = useState<CreateModelInput>(EMPTY_FORM)

  useEffect(() => {
    if (!open) setForm(EMPTY_FORM)
  }, [open])

  if (!open) return null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!form.title.trim() || !form.body.trim()) return
    onSubmit({
      ...form,
      title: form.title.trim(),
      body: form.body.trim(),
    })
  }

  const handleClose = () => {
    if (isSubmitting) return
    setForm(EMPTY_FORM)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-card" onClick={event => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-title">Add Model</div>
            <div className="modal-subtitle">Updates list cache instantly via React Query setQueryData</div>
          </div>
          <button className="modal-close" onClick={handleClose} disabled={isSubmitting}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="field">
            <span>Title</span>
            <input
              className="field-input"
              value={form.title}
              onChange={event => setForm(current => ({ ...current, title: event.target.value }))}
              placeholder="Q2 Media Mix Model"
              required
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              className="field-input field-textarea"
              value={form.body}
              onChange={event => setForm(current => ({ ...current, body: event.target.value }))}
              placeholder="Model notes, assumptions, channel breakdown…"
              rows={4}
              required
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Category</span>
              <select
                className="field-input"
                value={form.category}
                onChange={event => setForm(current => ({ ...current, category: event.target.value as ModelCategory }))}
              >
                {CATEGORIES.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Status</span>
              <select
                className="field-input"
                value={form.status}
                onChange={event => setForm(current => ({ ...current, status: event.target.value as ModelStatus }))}
              >
                {STATUSES.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>User</span>
              <select
                className="field-input"
                value={form.userId}
                onChange={event => setForm(current => ({ ...current, userId: Number(event.target.value) }))}
              >
                {Array.from({ length: 10 }, (_, index) => index + 1).map(userId => (
                  <option key={userId} value={userId}>User {userId}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Adding…' : 'Add model'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(3, 6, 9, 0.72);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          z-index: 1000;
        }
        .modal-card {
          width: min(520px, 100%);
          background: #0a1018;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 24px 80px rgba(0,0,0,0.45);
        }
        .modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }
        .modal-title {
          font-family: var(--font-display);
          font-size: var(--text-xl);
          font-weight: 700;
          color: #f8fafc;
          margin-bottom: 4px;
        }
        .modal-subtitle {
          font-size: var(--text-xs);
          color: #64748b;
        }
        .modal-close {
          background: none;
          border: none;
          color: #64748b;
          font-size: 24px;
          line-height: 1;
          cursor: pointer;
          padding: 0 4px;
        }
        .modal-close:hover { color: #e2e8f0; }
        .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 14px;
        }
        .field span {
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #64748b;
        }
        .field-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }
        .field-input {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          color: #e2e8f0;
          
          font-size: var(--text-sm);
          padding: 10px 12px;
        }
        .field-textarea {
          resize: vertical;
          min-height: 96px;
        }
        .field-input:focus {
          outline: none;
          border-color: rgba(0,188,188,0.35);
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 8px;
        }
        .btn-primary,
        .btn-secondary {
          border-radius: 8px;
          
          font-size: var(--text-sm);
          padding: 10px 14px;
          cursor: pointer;
        }
        .btn-primary {
          background: rgba(0,188,188,0.15);
          border: 1px solid rgba(0,188,188,0.35);
          color: #00bcbc;
        }
        .btn-primary:disabled,
        .btn-secondary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .btn-secondary {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          color: #94a3b8;
        }
      `}</style>
    </div>
  )
}
