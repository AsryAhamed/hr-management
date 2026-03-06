import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import ToastContainer from './components/Toast'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import EmployeeDetails from './pages/EmployeeDetails'
import AddEditEmployee from './pages/AddEditEmployee'
import Leaves from './pages/Leaves'
import ApplyLeave from './pages/ApplyLeave'
import Payroll from './pages/Payroll'
import PayrollDetails from './pages/PayrollDetails'
import Departments from './pages/Departments'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <AuthProvider>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>
        } />
        <Route path="/employees" element={
          <ProtectedRoute roles={['admin', 'hr']}><Layout><Employees /></Layout></ProtectedRoute>
        } />
        <Route path="/employees/new" element={
          <ProtectedRoute roles={['admin', 'hr']}><Layout><AddEditEmployee /></Layout></ProtectedRoute>
        } />
        <Route path="/employees/:id/edit" element={
          <ProtectedRoute roles={['admin', 'hr']}><Layout><AddEditEmployee /></Layout></ProtectedRoute>
        } />
        <Route path="/employees/:id" element={
          <ProtectedRoute><Layout><EmployeeDetails /></Layout></ProtectedRoute>
        } />
        <Route path="/leaves" element={
          <ProtectedRoute><Layout><Leaves /></Layout></ProtectedRoute>
        } />
        <Route path="/leaves/apply" element={
          <ProtectedRoute><Layout><ApplyLeave /></Layout></ProtectedRoute>
        } />
        <Route path="/payroll" element={
          <ProtectedRoute><Layout><Payroll /></Layout></ProtectedRoute>
        } />
        <Route path="/payroll/:id" element={
          <ProtectedRoute><Layout><PayrollDetails /></Layout></ProtectedRoute>
        } />
        <Route path="/departments" element={
          <ProtectedRoute roles={['admin', 'hr']}><Layout><Departments /></Layout></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>
        } />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  )
}
