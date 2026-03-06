import { useState, useEffect } from 'react'
import api from '../api/axios'
import DashboardCard from '../components/DashboardCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { Users, Calendar, DollarSign, Building2, Clock } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const PIE_COLORS = ['#f59e0b', '#10b981', '#ef4444', '#6366f1']

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/summary').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />
  if (!data) return null

  const monthlyData = data.monthly_payroll_chart.map(d => ({
    name: MONTHS[d.month - 1],
    total: d.total
  }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <DashboardCard title="Total Employees" value={data.total_employees} icon={Users} color="blue" />
        <DashboardCard title="On Leave Today" value={data.on_leave_today} icon={Calendar} color="yellow" />
        <DashboardCard title="Pending Leaves" value={data.pending_leaves} icon={Clock} color="red" />
        <DashboardCard title="Departments" value={data.total_departments} icon={Building2} color="purple" />
        <DashboardCard
          title="Monthly Payroll"
          value={`$${data.monthly_payroll_total.toLocaleString()}`}
          icon={DollarSign}
          color="green"
          subtitle="Current month"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Monthly Payroll ({new Date().getFullYear()})</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => [`$${v.toLocaleString()}`, 'Payroll']} />
              <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Leave Requests by Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data.leave_by_status} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label>
                {data.leave_by_status.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Employees by Department</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.employees_by_dept} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="department" type="category" tick={{ fontSize: 12 }} width={100} />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Leave Requests</h3>
          <div className="space-y-3">
            {data.recent_leaves.length === 0 && (
              <p className="text-gray-400 text-sm">No recent requests</p>
            )}
            {data.recent_leaves.map(l => (
              <div key={l.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{l.employee_name}</p>
                  <p className="text-xs text-gray-500">{l.leave_type} · {l.days_count} day(s)</p>
                </div>
                <span className={`badge-${l.status.toLowerCase()}`}>{l.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
