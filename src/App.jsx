import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserAvailability from "./pages/UserAvailability";
import MentorAvailability from "./pages/MentorAvailability";
import RequestCall from "./pages/RequestCall";
import AdminDashboard from "./pages/AdminDashboard";
import AdminSettings from "./pages/AdminSettings";
import AdminSchedules from "./pages/AdminSchedules";
import AdminRequests from "./pages/AdminRequests";
import AdminMentors from "./pages/AdminMentors";

const LOGIN_PATH = "/login";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const loginTo = location.search ? `${LOGIN_PATH}${location.search}` : LOGIN_PATH;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={loginTo} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function DefaultRedirect() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const loginTo = location.search ? `${LOGIN_PATH}${location.search}` : LOGIN_PATH;
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }
  if (!user) return <Navigate to={loginTo} replace />;
  if (user.role === "MENTOR") return <Navigate to="/mentor" replace />;
  if (user.role === "ADMIN") return <Navigate to="/admin" replace />;
  return <Navigate to="/availability" replace />;
}

function NormalizePathname({ children }) {
  const location = useLocation();
  const pathname = location.pathname;
  if (pathname.startsWith("//")) {
    const fixed = pathname.replace(/\/+/g, "/") + location.search;
    return <Navigate to={fixed} replace />;
  }
  return children;
}

export default function App() {
  return (
    <NormalizePathname>
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path={LOGIN_PATH} element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DefaultRedirect />} />
          <Route
            path="availability"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <UserAvailability />
              </ProtectedRoute>
            }
          />
          <Route
            path="requests"
            element={
              <ProtectedRoute allowedRoles={["USER"]}>
                <RequestCall />
              </ProtectedRoute>
            }
          />
          <Route
            path="mentor"
            element={
              <ProtectedRoute allowedRoles={["MENTOR"]}>
                <MentorAvailability />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/requests"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/mentors"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminMentors />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/schedules"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminSchedules />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/settings"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminSettings />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </NormalizePathname>
  );
}
