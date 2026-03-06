import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import { showToast } from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { Save, ArrowLeft } from 'lucide-react'

const defaultForm = {
  employee_code: '', first_name: '', last_name: '', email: '', phone: '',
  department_id: '', designation: '', joining_date: '', basic_salary: '',
  leave_balance: 20, status: 'Active'
}

export default function AddEditEmployee() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(defaultForm)
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const isEdit = !!id

  useEffect(() => {
    api.get('/departments').then(r => setDepartments(r.data))
    if (isEdit) {
      setLoading(true)
      api.get(`/employees/${id}`).then(r => {
        const e = r.data
        setForm({
          employee_code: e.employee_code,
          first_name: e.first_name,
          last_name: e.last_name,
          email: e.email,
          phone: e.phone || '',
          department_id: e.department_id || '',
          designation: e.designation || '',
          joining_date: e.joining_date || '',
          basic_salary: e.basic_salary,
          leave_balance: e.leave_balance,
          status: e.status
        })
      }).finally(() => setLoading(false))
    }
  }, [id])

  const set = (field, value) => setForm(p => ({ ...p, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        basic_salary: parseFloat(form.basic_salary),
        department_id: form.department_id || null
      }
      if (isEdit) await api.put(`/employees/${id}`, payload)
      else await api.post('/employees', payload)
      showToast(`Employee ${isEdit ? 'updated' : 'created'} successfully`)
      navigate('/employees')
    } catch (err) {
      showToast(err.response?.data?.error || 'Something went wrong', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (loading && isEdit) return <LoadingSpinner />

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/employees')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h2 className="text-lg font-semibold">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h2>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Employee Code *</label>
            <input className="input" value={form.employee_code}
              onChange={e => set('employee_code', e.target.value)} required disabled={isEdit} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="label">First Name *</label>
            <input className="input" value={form.first_name}
              onChange={e => set('first_name', e.target.value)} required />
          </div>
          <div>
            <label className="label">Last Name *</label>
            <input className="input" value={form.last_name}
              onChange={e => set('last_name', e.target.value)} required />
          </div>
          <div>
            <label className="label">Email *</label>
            <input type="email" className="input" value={form.email}
              onChange={e => set('email', e.target.value)} required />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} />
          </div>
          <div>
            <label className="label">Department</label>
            <select className="input" value={form.department_id} onChange={e => set('department_id', e.target.value)}>
              <option value="">— Select Department —</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Designation</label>
            <input className="input" value={form.designation} onChange={e => set('designation', e.target.value)} />
          </div>
          <div>
            <label className="label">Joining Date</label>
            <input type="date" className="input" value={form.joining_date}
              onChange={e => set('joining_date', e.target.value)} />
          </div>
          <div>
            <label className="label">Basic Salary ($) *</label>
            <input type="number" className="input" value={form.basic_salary}
              onChange={e => set('basic_salary', e.target.value)} required min="0" />
          </div>
          <div>
            <label className="label">Leave Balance (days)</label>
            <input type="number" className="input" value={form.leave_balance}
              onChange={e => set('leave_balance', e.target.value)} min="0" />
          </div>

          <div className="md:col-span-2 flex justify-end gap-3 pt-2 border-t">
            <button type="button" onClick={() => navigate('/employees')} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              <Save className="w-4 h-4" />
              {loading ? 'Saving...' : (isEdit ? 'Update Employee' : 'Create Employee')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
