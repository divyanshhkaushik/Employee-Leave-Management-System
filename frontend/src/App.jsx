import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import EmployeeDashboard from './pages/Employee Pages/EmployeeDashboard.jsx'
import EmployeeRequests from './pages/Employee Pages/EmployeeRequests.jsx'
import LeaveForm from './pages/Employee Pages/LeaveForm.jsx'
import AdminDashboard from './pages/Admin Pages/AdminDashboard.jsx'
import AddEmployee from './pages/Admin Pages/AddEmployee.jsx'
import ManageEmployees from './pages/Admin Pages/ManageEmployees.jsx'
import ManagerDashboard from './pages/Manager Pages/ManagerDashboard.jsx'
import ManagerLeaveRequests from './pages/Manager Pages/LeaveRequests.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<EmployeeDashboard />} />
        <Route path="/employee/requests" element={<EmployeeRequests />} />
        <Route path="/leave-form" element={<LeaveForm />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/add-employee" element={<AddEmployee />} />
        <Route path="/admin/manage-employees" element={<ManageEmployees />} />
        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        <Route path="/manager/requests" element={<ManagerLeaveRequests />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
