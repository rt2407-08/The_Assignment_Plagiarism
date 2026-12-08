import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import InstructorLoginPage from './pages/auth/InstructorLoginPage';
import InstructorSignupPage from './pages/auth/InstructorSignupPage';
import StudentLoginPage from './pages/auth/StudentLoginPage';
import StudentSignupPage from './pages/auth/StudentSignupPage';
import StudentPage from './pages/StudentPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
        {/* Public & Auth Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<InstructorLoginPage />} />
        <Route path="/signup" element={<InstructorSignupPage />} />
        <Route path="/student-login" element={<StudentLoginPage />} />
        <Route path="/student-signup" element={<StudentSignupPage />} />

        {/* Student Portal */}
        <Route
          path="/student"
          element={
            <ProtectedRoute role="student">
              <StudentPage />
            </ProtectedRoute>
          }
        />

        {/* Unified Instructor Analytics Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="instructor">
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/instructor" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/report"
          element={
            <ProtectedRoute role="instructor">
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}
