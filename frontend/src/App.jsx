import { BrowserRouter, Routes, Route } from 'react-router-dom'
import RequireRole from './components/RequireRole.jsx';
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
        <Route path="/dashboard" element={<RequireRole allowedRoles={['employee', 'manager']}> <EmployeeDashboard /></RequireRole>} />
        <Route path="/employee/requests" element={<RequireRole allowedRoles={['employee', 'manager']}><EmployeeRequests /> </RequireRole>} />
        <Route path="/leave-form" element={<RequireRole allowedRoles={['employee', 'manager']}><LeaveForm /> </RequireRole>} />
        <Route path="/admin/dashboard" element={<RequireRole allowedRoles={['admin']}><AdminDashboard /></RequireRole>} />
        <Route path="/admin/add-employee" element={<RequireRole allowedRoles={['admin']}><AddEmployee /></RequireRole>} />
        <Route path="/admin/manage-employees" element={<RequireRole allowedRoles={['admin']}><ManageEmployees /> </RequireRole>} />
        <Route path="/manager/dashboard" element={<RequireRole allowedRoles={['manager']}><ManagerDashboard /></RequireRole>} />
        <Route path="/manager/requests" element={<RequireRole allowedRoles={['manager']}><ManagerLeaveRequests /> </RequireRole>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
