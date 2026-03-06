import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { ArrowLeft, Edit2, Mail, Phone, Building2, Calendar, DollarSign, Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function EmployeeDetails() {
  const { id } = useParams()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const { canManage } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/employees/${id}`).then(r => setEmployee(r.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSpinner />
  if (!employee) return <p className="text-gray-500">Employee not found.</p>

  const fields = [
    { icon: Mail, label: 'Email', value: employee.email },
    { icon: Phone, label: 'Phone', value: employee.phone || '—' },
    { icon: Building2, label: 'Department', value: employee.department || '—' },
    { icon: Calendar, label: 'Joining Date', value: employee.joining_date || '—' },
    { icon: DollarSign, label: 'Basic Salary', value: `$${employee.basic_salary?.toLocaleString()}` },
    { icon: Clock, label: 'Leave Balance', value: `${employee.leave_balance} days` },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/employees')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        {canManage && (
          <button onClick={() => navigate(`/employees/${id}/edit`)} className="btn-primary ml-auto">
            <Edit2 className="w-4 h-4" /> Edit
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white">
            {employee.first_name?.[0]}{employee.last_name?.[0]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{employee.full_name}</h2>
            <p className="text-gray-500">{employee.designation || 'No designation'}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                {employee.employee_code}
              </span>
              <span className={`badge-${employee.status.toLowerCase()}`}>{employee.status}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-sm font-medium text-gray-900">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
