import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { token, role } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallbackRoute =
      role === 'doctor' ? '/doctor' : role === 'patient' ? '/my-appointments' : '/';
    return <Navigate to={fallbackRoute} replace />;
  }

  return children;
}
