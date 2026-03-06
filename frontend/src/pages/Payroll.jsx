import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { showToast } from '../components/Toast'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import { Plus, Eye, Zap } from 'lucide-react'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function Payroll() {
  const [payrolls, setPayrolls] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showGenModal, setShowGenModal] = useState(false)
  const [genForm, setGenForm] = useState({
    employee_id: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    allowances: 0, bonus: 0, deductions: 0
  })
  const [monthFilter, setMonthFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const { canManage } = useAuth()
  const navigate = useNavigate()

  const fetch = useCallback(async () => {
    setLoading(true)
    const res = await api.get('/payroll', { params: { month: monthFilter, year: yearFilter } })
    setPayrolls(res.data)
    setLoading(false)
  }, [monthFilter, yearFilter])

  useEffect(() => { fetch() }, [fetch])
  useEffect(() => {
    if (canManage) {
      api.get('/employees', { params: { status: 'Active', per_page: 100 } })
        .then(r => setEmployees(r.data.employees))
    }
  }, [canManage])

  const handleGenerate = async () => {
    try {
      await api.post('/payroll/generate', genForm)
      showToast('Payroll generated successfully')
      setShowGenModal(false)
      fetch()
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to generate payroll', 'error')
    }
  }

  const handleGenerateAll = async () => {
    try {
      await api.post('/payroll/generate-all', { month: genForm.month, year: genForm.year })
      showToast('Payroll generated for all employees')
      setShowGenModal(false)
      fetch()
    } catch {
      showToast('Failed to generate payroll', 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">{payrolls.length} records</p>
        {canManage && (
          <button onClick={() => setShowGenModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Generate Payroll
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex gap-3 mb-4">
          <select className="input w-auto" value={monthFilter} onChange={e => setMonthFilter(e.target.value)}>
            <option value="">All Months</option>
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select className="input w-auto" value={yearFilter} onChange={e => setYearFilter(e.target.value)}>
            <option value="">All Years</option>
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {loading ? <LoadingSpinner /> : payrolls.length === 0 ? <EmptyState title="No payroll records" /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  {['Employee', 'Period', 'Basic', 'Allowances', 'Deductions', 'Tax', 'Net Salary', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase pb-3 px-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payrolls.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="py-3 px-2">
                      <p className="text-sm font-medium text-gray-900">{p.employee_name}</p>
                      <p className="text-xs text-gray-400">{p.employee_code}</p>
                    </td>
                    <td className="py-3 px-2 text-sm text-gray-600">{MONTHS[p.month - 1]} {p.year}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">${p.basic_salary?.toLocaleString()}</td>
                    <td className="py-3 px-2 text-sm text-green-600">+${p.allowances?.toLocaleString()}</td>
                    <td className="py-3 px-2 text-sm text-red-600">
                      -${(p.deductions + p.unpaid_leave_deduction)?.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-sm text-orange-600">-${p.tax?.toLocaleString()}</td>
                    <td className="py-3 px-2 text-sm font-bold text-gray-900">${p.net_salary?.toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <button onClick={() => navigate(`/payroll/${p.id}`)}
                        className="p-1.5 hover:bg-blue-50 rounded text-blue-600">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showGenModal} onClose={() => setShowGenModal(false)} title="Generate Payroll" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Month</label>
              <select className="input" value={genForm.month}
                onChange={e => setGenForm(p => ({ ...p, month: e.target.value }))}>
                {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <select className="input" value={genForm.year}
                onChange={e => setGenForm(p => ({ ...p, year: e.target.value }))}>
                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Employee (leave blank for all)</label>
            <select className="input" value={genForm.employee_id}
              onChange={e => setGenForm(p => ({ ...p, employee_id: e.target.value }))}>
              <option value="">— All Active Employees —</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.full_name} ({e.employee_code})</option>
              ))}
            </select>
          </div>
          {genForm.employee_id && (
            <div className="grid grid-cols-3 gap-3">
              {['allowances', 'bonus', 'deductions'].map(f => (
                <div key={f}>
                  <label className="label capitalize">{f} ($)</label>
                  <input type="number" className="input" min="0" value={genForm[f]}
                    onChange={e => setGenForm(p => ({ ...p, [f]: e.target.value }))} />
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => setShowGenModal(false)} className="btn-secondary">Cancel</button>
            {genForm.employee_id ? (
              <button onClick={handleGenerate} className="btn-primary">Generate for Employee</button>
            ) : (
              <button onClick={handleGenerateAll} className="btn-primary">
                <Zap className="w-4 h-4" /> Generate for All
              </button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  )
}
