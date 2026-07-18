import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import ResetPassword from "../pages/ResetPassword";   // ⭐ ADDED

/* ================= ADMIN ================= */
/* ================= ADMIN ================= */
import DashboardLayout from "../components/Admin/DashboardLayout";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import AdminCustomersPage from "../pages/Admin/AdminCustomersPage";
import TechniciansPage from "../pages/Admin/TechniciansPage";
import TasksPage from "../pages/Admin/TasksPage";
import NotificationsPage from "../pages/Admin/NotificationsPage";
import SettingsPage from "../pages/Admin/SettingsPage";
import TechnicianRequests from "../pages/Admin/TechnicianRequests";
import AdminProfile from "../pages/Admin/AdminProfile";

/* ================= USER ================= */
import TaskLimitPage from "../pages/User/TaskLimitPage";
import UserLiveTracking from "../pages/User/UserLiveTracking";
import UserTechnicianStatus from "../pages/User/UserTechnicianStatus";
import UserSettings from "../pages/User/UserSettings";
import UserLayout from "../pages/User/UserLayout";
import UserDashboard from "../pages/User/UserDashboard";
import CreateTask from "../pages/User/CreateTask";
import MyTasks from "../pages/User/MyTasks";
import TaskDetail from "../pages/User/TaskDetail";
import TechnicianApply from "../pages/User/TechnicianApply";
import TechnicianSuccess from "../pages/User/TechnicianSuccess";
/* ⭐ PAYMENT */
import PaymentPage from "../pages/User/PaymentPage";
import PaymentSuccess from "../pages/User/PaymentSuccess";
import RateTechnician from "../pages/User/RateTechnician";

/* ================= TECHNICIAN ================= */
import TechnicianTasksNew from "../pages/Technician/TechnicianTasksNew";
import TechnicianHistory from "../pages/Technician/TechnicianHistory";
import TechnicianDashboard from "../pages/Technician/TechnicianDashboard";
import TechnicianTaskDetail from "../pages/Technician/TechnicianMyTasks";
import TechnicianJobs from "../pages/Technician/TechnicianJobs";
import TechnicianMap from "../pages/Technician/TechnicianMap";
import TechnicianLiveMap from "../pages/Technician/TechnicianLiveMap";
import TechnicianMyTasks from "../pages/Technician/TechnicianMyTasks";
import TechnicianEarnings from "../pages/Technician/TechnicianEarnings";

/* ================= PROTECTED ================= */
import ProtectedRoute from "../components/ProtectedRoute";

export default function AppRoutes() {
  return (
    
    <Routes>

      <Route path="/" element={<Login />} />

      {/* ⭐ RESET PASSWORD ROUTE */}
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* ================= ADMIN ================= */}
    { /* ================= ADMIN ================= */}

 <Route
  path="/admin"
  element={
    <ProtectedRoute role="admin">
      <DashboardLayout />
    </ProtectedRoute>
  }
>
  <Route path="dashboard" element={<AdminDashboard />} />
  <Route path="customers" element={<AdminCustomersPage />} />
  <Route path="technicians" element={<TechniciansPage />} />
  <Route path="tasks" element={<TasksPage />} />
  <Route path="notifications" element={<NotificationsPage />} />
  <Route path="settings" element={<SettingsPage />} />
  <Route path="technician-requests" element={<TechnicianRequests />} />
  <Route path="profile" element={<AdminProfile />} />
</Route>



      {/* ================= USER ================= */}
    <Route path="/limit-reached" element={<TaskLimitPage />} />
     
      

      <Route path="/technician-success" element={<TechnicianSuccess/>}/>
      
      <Route
        path="/user"
        element={
          <ProtectedRoute role="user">
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        
        <Route path="technician-status" element={<UserTechnicianStatus />} />
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="create-task/:category" element={<CreateTask />} />
        <Route path="my-tasks" element={<MyTasks />} />
        <Route path="task/:id" element={<TaskDetail />} />
        <Route path="track/:id" element={<UserLiveTracking />} />
        <Route path="payment/:taskId" element={<PaymentPage />} />
        <Route path="payment-success/:taskId" element={<PaymentSuccess />} />
        <Route path="rate/:taskId" element={<RateTechnician />} />

        <Route path="apply-technician" element={<TechnicianApply />} />
        <Route path="settings" element={<UserSettings />} />
      </Route>

      {/* ================= TECHNICIAN ================= */}
      <Route
  path="/technician/my-tasks-new"
  element={
    <ProtectedRoute role="technician">
      <TechnicianTasksNew />
    </ProtectedRoute>
  }
/>
      <Route
  path="/technician/history"
  element={
    <ProtectedRoute role="technician">
      <TechnicianHistory />
    </ProtectedRoute>
  }
/>
      <Route
        path="/technician/dashboard"
        element={
          <ProtectedRoute role="technician">
            <TechnicianDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technician/jobs"
        element={
          <ProtectedRoute role="technician">
            <TechnicianJobs />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technician/map"
        element={
          <ProtectedRoute role="technician">
            <TechnicianMap />
          </ProtectedRoute>
        }
      />

      <Route
  path="/technician/live-map/:id"
  element={
    <ProtectedRoute role="technician">
      <TechnicianLiveMap />
    </ProtectedRoute>
  }
/>

      <Route
        path="/technician/my-tasks"
        element={
          <ProtectedRoute role="technician">
            <TechnicianMyTasks />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technician/earnings"
        element={
          <ProtectedRoute role="technician">
            <TechnicianEarnings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technician/task/:id"
        element={
          <ProtectedRoute role="technician">
            <TechnicianTaskDetail />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  
  );
}