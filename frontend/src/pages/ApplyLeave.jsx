import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { showToast } from '../components/Toast'
import { ArrowLeft, Send } from 'lucide-react'

export default function ApplyLeave() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ leave_type: 'Annual', start_date: '', end_date: '', reason: '' })
  const [days, setDays] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (form.start_date && form.end_date && form.end_date >= form.start_date) {
      const start = new Date(form.start_date)
      const end = new Date(form.end_date)
      setDays(Math.round((end - start) / 86400000) + 1)
    } else setDays(0)
  }, [form.start_date, form.end_date])

  const set = (field, value) => setForm(p => ({ ...p, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/leaves', form)
      showToast('Leave application submitted successfully')
      navigate('/leaves')
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to apply leave', 'error')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/leaves')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h2 className="text-lg font-semibold">Apply for Leave</h2>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Leave Type *</label>
            <select className="input" value={form.leave_type} onChange={e => set('leave_type', e.target.value)}>
              {['Annual', 'Sick', 'Casual', 'Unpaid'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date *</label>
              <input type="date" className="input" value={form.start_date}
                onChange={e => set('start_date', e.target.value)} required />
            </div>
            <div>
              <label className="label">End Date *</label>
              <input type="date" className="input" value={form.end_date}
                onChange={e => set('end_date', e.target.value)} required min={form.start_date} />
            </div>
          </div>
          {days > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-700">
              📅 Total leave days: <strong>{days}</strong>
            </div>
          )}
          <div>
            <label className="label">Reason</label>
            <textarea className="input" rows={3} value={form.reason}
              onChange={e => set('reason', e.target.value)} placeholder="Brief reason for leave..." />
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => navigate('/leaves')} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              <Send className="w-4 h-4" /> {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
