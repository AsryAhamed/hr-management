import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { useLocation } from 'react-router-dom'

const titles = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/leaves': 'Leave Management',
  '/payroll': 'Payroll',
  '/departments': 'Departments',
  '/profile': 'My Profile',
}

export default function Layout({ children }) {
  const location = useLocation()
  const title = Object.entries(titles).find(([path]) => location.pathname.startsWith(path))?.[1] || 'HR System'

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  )
}
