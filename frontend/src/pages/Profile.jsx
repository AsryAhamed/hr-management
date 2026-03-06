import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { User, Phone, Building2, Calendar, DollarSign, Clock } from 'lucide-react'

export default function Profile() {
  const { user } = useAuth()
  const [employee, setEmployee] = useState(null)
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        if (user.employee_id) {
          const [empRes, leaveRes] = await Promise.all([
            api.get(`/employees/${user.employee_id}`),
            api.get('/leaves/my')
          ])
          setEmployee(empRes.data)
          setLeaves(leaveRes.data)
        }
      } finally { setLoading(false) }
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white">
            {user.name?.[0]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
            <p className="text-gray-500">{user.email}</p>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full capitalize font-medium mt-1 inline-block">
              {user.role}
            </span>
          </div>
        </div>
      </div>

      {employee && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Employee Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { icon: User, label: 'Employee Code', value: employee.employee_code },
              { icon: Building2, label: 'Department', value: employee.department || '—' },
              { icon: User, label: 'Designation', value: employee.designation || '—' },
              { icon: Phone, label: 'Phone', value: employee.phone || '—' },
              { icon: Calendar, label: 'Joining Date', value: employee.joining_date || '—' },
              { icon: DollarSign, label: 'Basic Salary', value: `$${employee.basic_salary?.toLocaleString()}` },
              { icon: Clock, label: 'Leave Balance', value: `${employee.leave_balance} days` },
              { icon: User, label: 'Status', value: employee.status },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Icon className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-sm font-medium text-gray-900">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">My Recent Leaves</h3>
        {leaves.length === 0 ? (
          <p className="text-gray-400 text-sm">No leave history yet.</p>
        ) : (
          <div className="space-y-2">
            {leaves.slice(0, 5).map(l => (
              <div key={l.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{l.leave_type} Leave</p>
                  <p className="text-xs text-gray-500">{l.start_date} → {l.end_date} ({l.days_count} days)</p>
                </div>
                <span className={`badge-${l.status.toLowerCase()}`}>{l.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
