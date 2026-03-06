import { useState, useEffect } from 'react'
import api from '../api/axios'
import { showToast } from '../components/Toast'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { Plus, Edit2, Trash2, Building2 } from 'lucide-react'

export default function Departments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editDept, setEditDept] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [deleteId, setDeleteId] = useState(null)

  const fetch = async () => {
    setLoading(true)
    api.get('/departments').then(r => setDepartments(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { fetch() }, [])

  const openModal = (dept = null) => {
    setEditDept(dept)
    setForm(dept ? { name: dept.name, description: dept.description || '' } : { name: '', description: '' })
    setShowModal(true)
  }

  const handleSave = async () => {
    try {
      if (editDept) await api.put(`/departments/${editDept.id}`, form)
      else await api.post('/departments', form)
      showToast(`Department ${editDept ? 'updated' : 'created'} successfully`)
      setShowModal(false)
      fetch()
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to save', 'error')
    }
  }

  const handleDelete = async () => {
    await api.delete(`/departments/${deleteId}`)
    showToast('Department deleted')
    setDeleteId(null)
    fetch()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => openModal()} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Department
        </button>
      </div>

      {loading ? <LoadingSpinner /> : departments.length === 0 ? <EmptyState title="No departments yet" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {departments.map(d => (
            <div key={d.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{d.name}</h3>
                    <p className="text-xs text-gray-500">{d.employee_count} employees</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openModal(d)} className="p-1.5 hover:bg-yellow-50 rounded text-yellow-600">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteId(d.id)} className="p-1.5 hover:bg-red-50 rounded text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {d.description && <p className="text-sm text-gray-500 mt-3">{d.description}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}
        title={editDept ? 'Edit Department' : 'New Department'} size="sm">
        <div className="space-y-3">
          <div>
            <label className="label">Department Name *</label>
            <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Save</button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} title="Delete Department" message="Delete this department?" danger />
    </div>
  )
}
