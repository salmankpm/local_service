import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ role }) {
  const { isLoggedIn, user } = useAuth();

  if (!isLoggedIn) return <Navigate to="/login" replace />;

  if (role === 'worker' && user?.role !== 'worker' && user?.role !== 'admin')
    return <Navigate to="/" replace />;

  if (role === 'admin' && user?.role !== 'admin')
    return <Navigate to="/" replace />;

  return <Outlet />;
}