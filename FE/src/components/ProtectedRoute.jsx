import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role, children }) {
  const { isInstructorAuthenticated, isStudentAuthenticated } = useAuth();

  if (role === 'instructor' && !isInstructorAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'student' && !isStudentAuthenticated) {
    return <Navigate to="/student-login" replace />;
  }

  return children;
}
