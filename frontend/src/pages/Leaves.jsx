import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { showToast } from '../components/Toast'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import { Plus, CheckCircle, XCircle } from 'lucide-react'

export default function Leaves() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [actionLeave, setActionLeave] = useState(null)
  const [actionType, setActionType] = useState('')
  const [comment, setComment] = useState('')
  const { canManage } = useAuth()

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/leaves', { params: { status: statusFilter, leave_type: typeFilter } })
      setLeaves(res.data)
    } finally { setLoading(false) }
  }, [statusFilter, typeFilter])

  useEffect(() => { fetch() }, [fetch])

  const handleAction = async () => {
    try {
      await api.put(`/leaves/${actionLeave.id}/status`, { status: actionType, comments: comment })
      showToast(`Leave ${actionType.toLowerCase()} successfully`)
      setActionLeave(null)
      setComment('')
      fetch()
    } catch (err) {
      showToast(err.response?.data?.error || 'Action failed', 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">{leaves.length} requests</p>
        <Link to="/leaves/apply" className="btn-primary">
          <Plus className="w-4 h-4" /> Apply Leave
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 mb-4">
          <select className="input w-auto" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {['Pending', 'Approved', 'Rejected'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-auto" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            {['Annual', 'Sick', 'Casual', 'Unpaid'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {loading ? <LoadingSpinner /> : leaves.length === 0 ? <EmptyState title="No leave requests found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  {['Employee', 'Type', 'From', 'To', 'Days', 'Reason', 'Status',
                    ...(canManage ? ['Actions'] : [])].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase pb-3 px-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {leaves.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50">
                    <td className="py-3 px-2 text-sm font-medium text-gray-900">{l.employee_name}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">{l.leave_type}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">{l.start_date}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">{l.end_date}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">{l.days_count}</td>
                    <td className="py-3 px-2 text-sm text-gray-600 max-w-32 truncate">{l.reason || '—'}</td>
                    <td className="py-3 px-2">
                      <span className={`badge-${l.status.toLowerCase()}`}>{l.status}</span>
                    </td>
                    {canManage && (
                      <td className="py-3 px-2">
                        {l.status === 'Pending' && (
                          <div className="flex gap-1">
                            <button onClick={() => { setActionLeave(l); setActionType('Approved') }}
                              className="p-1.5 hover:bg-green-50 rounded text-green-600" title="Approve">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => { setActionLeave(l); setActionType('Rejected') }}
                              className="p-1.5 hover:bg-red-50 rounded text-red-600" title="Reject">
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={!!actionLeave} onClose={() => { setActionLeave(null); setComment('') }}
        title={`${actionType} Leave Request`} size="sm">
        {actionLeave && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              <strong>{actionLeave.employee_name}</strong> — {actionLeave.leave_type} ({actionLeave.days_count} days)
            </p>
            <div>
              <label className="label">Comment (optional)</label>
              <textarea className="input" rows={3} value={comment} onChange={e => setComment(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setActionLeave(null); setComment('') }} className="btn-secondary flex-1 justify-center">
                Cancel
              </button>
              <button onClick={handleAction}
                className={`flex-1 justify-center ${actionType === 'Approved' ? 'btn-primary' : 'btn-danger'}`}>
                {actionType}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
