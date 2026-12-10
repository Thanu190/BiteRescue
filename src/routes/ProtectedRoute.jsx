import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingSkeleton } from '../components/common/StateFeedback';

/**
 * Frontend route guard for UX and role-aware navigation.
 * Real authorization must always be enforced on the Express backend.
 */
export function ProtectedRoute({ allowedRole }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ maxWidth: 720, margin: '64px auto', padding: '0 24px' }}>
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const fallback = user.role === 'ngo' ? '/ngo/overview' : '/donor/overview';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
