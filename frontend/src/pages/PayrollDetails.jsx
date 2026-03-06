import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { ArrowLeft, Printer } from 'lucide-react'

const MONTHS = ['January','February','March','April','May','June',
  'July','August','September','October','November','December']

export default function PayrollDetails() {
  const { id } = useParams()
  const [payroll, setPayroll] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/payroll/${id}`).then(r => setPayroll(r.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSpinner />
  if (!payroll) return <p className="text-gray-500">Not found.</p>

  const rows = [
    { label: 'Basic Salary', value: payroll.basic_salary, type: 'base' },
    { label: 'Allowances', value: payroll.allowances, type: 'add' },
    { label: 'Bonus', value: payroll.bonus, type: 'add' },
    { label: 'Deductions', value: payroll.deductions, type: 'sub' },
    { label: 'Unpaid Leave Deduction', value: payroll.unpaid_leave_deduction, type: 'sub' },
    { label: 'Tax (10%)', value: payroll.tax, type: 'sub' },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/payroll')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button onClick={() => window.print()} className="btn-secondary ml-auto">
          <Printer className="w-4 h-4" /> Print Payslip
        </button>
      </div>

      <div className="card">
        <div className="text-center border-b pb-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">PAYSLIP</h2>
          <p className="text-gray-500">{MONTHS[payroll.month - 1]} {payroll.year}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div><span className="text-gray-500">Employee: </span><strong>{payroll.employee_name}</strong></div>
          <div><span className="text-gray-500">Code: </span><strong>{payroll.employee_code}</strong></div>
          <div><span className="text-gray-500">Department: </span><strong>{payroll.department || '—'}</strong></div>
          <div><span className="text-gray-500">Generated: </span>
            <strong>{new Date(payroll.generated_at).toLocaleDateString()}</strong>
          </div>
        </div>

        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left p-3 font-semibold">Description</th>
              <th className="text-right p-3 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, value, type }) => (
              <tr key={label} className="border-b">
                <td className="p-3 text-gray-700">{label}</td>
                <td className={`p-3 text-right font-medium
                  ${type === 'add' ? 'text-green-600' : type === 'sub' ? 'text-red-600' : 'text-gray-900'}`}>
                  {type === 'add' ? '+' : type === 'sub' ? '-' : ''}${value?.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-blue-50">
              <td className="p-3 font-bold text-gray-900 text-base">Net Salary</td>
              <td className="p-3 text-right font-bold text-blue-700 text-base">
                ${payroll.net_salary?.toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>

        <p className="text-xs text-gray-400 text-center mt-4">
          This is a computer-generated payslip. No signature required.
        </p>
      </div>
    </div>
  )
}
