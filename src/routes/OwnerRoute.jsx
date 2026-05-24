import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OwnerRoute({ children }) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'owner') {
    return <Navigate to="/renter-dashboard" replace />;
  }

  return children;
}
