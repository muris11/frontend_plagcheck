import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingScreen from '../shared/LoadingScreen';

function ProtectedRoute({ children, allowAdminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    // If it's a dedicated page load, we might want full screen, 
    // but often this is inside a layout. Let's make it fill available space nicely.
    return <LoadingScreen fullScreen={true} />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowAdminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
