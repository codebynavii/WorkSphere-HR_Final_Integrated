import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import { HOME_BY_ROLE } from './utils/roleNav';

import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Unauthorized from './pages/auth/Unauthorized';
import NotFound from './pages/auth/NotFound';

import AdminDashboard from './pages/admin/Dashboard';
import Employees from './pages/admin/Employees';
import EmployeeForm from './pages/admin/EmployeeForm';
import EmployeeDetails from './pages/admin/EmployeeDetails';
import Departments from './pages/admin/Departments';
import Designations from './pages/admin/Designations';
import AdminAttendance from './pages/admin/Attendance';
import AdminLeaveRequests from './pages/admin/LeaveRequests';
import AdminAnnouncements from './pages/admin/Announcements';
import AdminReports from './pages/admin/Reports';
import AdminNotifications from './pages/admin/Notifications';
import AdminSettings from './pages/admin/Settings';
import AdminProfile from './pages/admin/Profile';

import ManagerDashboard from './pages/manager/Dashboard';
import MyTeam from './pages/manager/MyTeam';
import TeamAttendance from './pages/manager/TeamAttendance';
import ManagerLeaveRequests from './pages/manager/LeaveRequests';
import ManagerAnnouncements from './pages/manager/Announcements';
import ManagerReports from './pages/manager/Reports';
import ManagerProfile from './pages/manager/Profile';

import EmployeeDashboard from './pages/employee/Dashboard';
import MyProfile from './pages/employee/MyProfile';
import MyAttendance from './pages/employee/MyAttendance';
import ApplyLeave from './pages/employee/ApplyLeave';
import MyLeave from './pages/employee/MyLeave';
import EmployeeAnnouncements from './pages/employee/Announcements';
import EmployeeNotifications from './pages/employee/Notifications';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route element={<AppLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/employees" element={<Employees />} />
                <Route path="/admin/employees/new" element={<EmployeeForm />} />
                <Route path="/admin/employees/:id/edit" element={<EmployeeForm />} />
                <Route path="/admin/employees/:id" element={<EmployeeDetails />} />
                <Route path="/admin/departments" element={<Departments />} />
                <Route path="/admin/designations" element={<Designations />} />
                <Route path="/admin/attendance" element={<AdminAttendance />} />
                <Route path="/admin/leaves" element={<AdminLeaveRequests />} />
                <Route path="/admin/announcements" element={<AdminAnnouncements />} />
                <Route path="/admin/reports" element={<AdminReports />} />
                <Route path="/admin/notifications" element={<AdminNotifications />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
                <Route path="/admin/profile" element={<AdminProfile />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
              <Route element={<AppLayout />}>
                <Route path="/manager/dashboard" element={<ManagerDashboard />} />
                <Route path="/manager/team" element={<MyTeam />} />
                <Route path="/manager/team/:id" element={<EmployeeDetails backTo="/manager/team" />} />
                <Route path="/manager/attendance" element={<TeamAttendance />} />
                <Route path="/manager/leaves" element={<ManagerLeaveRequests />} />
                <Route path="/manager/announcements" element={<ManagerAnnouncements />} />
                <Route path="/manager/reports" element={<ManagerReports />} />
                <Route path="/manager/profile" element={<ManagerProfile />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['EMPLOYEE']} />}>
              <Route element={<AppLayout />}>
                <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
                <Route path="/employee/profile" element={<MyProfile />} />
                <Route path="/employee/attendance" element={<MyAttendance />} />
                <Route path="/employee/leaves/apply" element={<ApplyLeave />} />
                <Route path="/employee/leaves" element={<MyLeave />} />
                <Route path="/employee/announcements" element={<EmployeeAnnouncements />} />
                <Route path="/employee/notifications" element={<EmployeeNotifications />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
