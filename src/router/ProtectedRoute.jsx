/**
 * Protected Routes - Route guards for authentication
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

/**
 * ProtectedRoute - Requires authentication
 */
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, profileCompleted } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Allow access to profile page even if profile not completed
  if (!profileCompleted && location.pathname !== '/user/profile') {
    return <Navigate to="/user/profile" replace />;
  }

  return children;
};

/**
 * AdminRoute - Requires admin role
 */
export const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin()) {
    return <Navigate to="/user/home" replace />;
  }

  return children;
};

/**
 * PublicRoute - Redirects authenticated users
 */
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading, profileCompleted } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (isAuthenticated()) {
    if (isAdmin()) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (!profileCompleted) {
      return <Navigate to="/user/profile" replace />;
    }
    return <Navigate to="/user/home" replace />;
  }

  return children;
};