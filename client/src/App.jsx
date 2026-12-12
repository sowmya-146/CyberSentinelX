import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Risk from "./pages/Risk";
import SecurityOperations from "./pages/SecurityOperations";
import Compliance from "./pages/Compliance";
import { useAuth } from "./context/AuthContext";
import Assets from "./pages/Assets";
import Reports from "./pages/Reports";
import UserManagement from "./pages/UserManagement";
import WazuhAlertDetails from "./pages/WazuhAlertDetails";

function ProtectedRoute({ children }) {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Login />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/soc"
        element={
          <ProtectedRoute>
            <SecurityOperations />
          </ProtectedRoute>
        }
      />

      <Route
        path="/risk"
        element={
          <ProtectedRoute>
            <Risk />
          </ProtectedRoute>
        }
      />

      {/* Future Modules */}

      <Route
        path="/compliance"
        element={
          <ProtectedRoute>
            <Compliance />
          </ProtectedRoute>
        }
      />

      <Route
        path="/assets"
        element={
          <ProtectedRoute>
            <Assets />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={<UserManagement />}
      />
      
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/wazuh-alert/:id"
        element={<WazuhAlertDetails />}
      />

    </Routes>
  );
}

export default App;