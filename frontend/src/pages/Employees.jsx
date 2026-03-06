import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { showToast } from '../components/Toast'
import ConfirmDialog from '../components/ConfirmDialog'
import Pagination from '../components/Pagination'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { Plus, Search, Edit2, Trash2, Eye } from 'lucide-react'

export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [deleteId, setDeleteId] = useState(null)
  const navigate = useNavigate()

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/employees', {
        params: { search, department: deptFilter, status: statusFilter, page, per_page: 10 }
      })
      setEmployees(res.data.employees)
      setPages(res.data.pages)
      setTotal(res.data.total)
    } finally {
      setLoading(false)
    }
  }, [search, deptFilter, statusFilter, page])

  useEffect(() => { fetchEmployees() }, [fetchEmployees])
  useEffect(() => {
    api.get('/departments').then(r => setDepartments(r.data))
  }, [])

  const handleDelete = async () => {
    await api.delete(`/employees/${deleteId}`)
    showToast('Employee deleted successfully')
    setDeleteId(null)
    fetchEmployees()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">{total} employees found</p>
        <Link to="/employees/new" className="btn-primary">
          <Plus className="w-4 h-4" /> Add Employee
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-48">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9" placeholder="Search name, email, code..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
          <select className="input w-auto" value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1) }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          <select className="input w-auto" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {loading ? <LoadingSpinner /> : employees.length === 0 ? (
          <EmptyState title="No employees found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Code', 'Name', 'Email', 'Department', 'Designation', 'Salary', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase pb-3 px-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-2 text-sm text-blue-600 font-mono">{emp.employee_code}</td>
                    <td className="py-3 px-2 text-sm font-medium text-gray-900">{emp.full_name}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">{emp.email}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">{emp.department || '—'}</td>
                    <td className="py-3 px-2 text-sm text-gray-600">{emp.designation || '—'}</td>
                    <td className="py-3 px-2 text-sm text-gray-900">${emp.basic_salary?.toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <span className={`badge-${emp.status.toLowerCase()}`}>{emp.status}</span>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex gap-1">
                        <button onClick={() => navigate(`/employees/${emp.id}`)}
                          className="p-1.5 hover:bg-blue-50 rounded text-blue-600">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => navigate(`/employees/${emp.id}/edit`)}
                          className="p-1.5 hover:bg-yellow-50 rounded text-yellow-600">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(emp.id)}
                          className="p-1.5 hover:bg-red-50 rounded text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={page} pages={pages} onPage={setPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} title="Delete Employee"
        message="Are you sure you want to delete this employee? This cannot be undone." danger
      />
    </div>
  )
}
