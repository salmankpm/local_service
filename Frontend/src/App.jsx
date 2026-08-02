import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './routes/PrivateRoute';

// Auth
import Login    from './pages/auth/Login';
import Signup   from './pages/auth/Signup';
import OTP      from './pages/auth/OTP';

// User
import Home          from './pages/user/Home';
import Services      from './pages/user/Services';
import Search        from './pages/user/Search';
import WorkerProfile from './pages/user/WorkerProfile';
import Booking       from './pages/user/Booking';
import Payment       from './pages/user/Payment';
import MyBookings    from './pages/user/MyBookings';
import Profile       from './pages/user/Profile';

// Worker
import Dashboard         from './pages/worker/Dashboard';
import Requests          from './pages/worker/Requests';
import Jobs              from './pages/worker/Jobs';
import Earnings          from './pages/worker/Earnings';
import WorkerProfileEdit from './pages/worker/WorkerProfileEdit';

// Admin
import AdminLayout    from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers     from './pages/admin/Users';
import AdminWorkers   from './pages/admin/Workers';
import AdminBookings  from './pages/admin/Bookings';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/"         element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/search"   element={<Search />} />
        <Route path="/worker/:id" element={<WorkerProfile />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/signup"   element={<Signup />} />
        <Route path="/otp"      element={<OTP />} />

        {/* Protected — user */}
        <Route element={<PrivateRoute role="user" />}>
          <Route path="/book/:workerId"   element={<Booking />} />
          <Route path="/payment/:bookingId" element={<Payment />} />
          <Route path="/my-bookings"      element={<MyBookings />} />
          <Route path="/profile"          element={<Profile />} />
        </Route>

        {/* Protected — worker */}
        <Route element={<PrivateRoute role="worker" />}>
          <Route path="/worker-dashboard"    element={<Dashboard />} />
          <Route path="/worker-requests"     element={<Requests />} />
          <Route path="/worker-jobs"         element={<Jobs />} />
          <Route path="/worker-earnings"     element={<Earnings />} />
          <Route path="/worker-profile-edit" element={<WorkerProfileEdit />} />
        </Route>

        {/* Protected — admin */}
        <Route element={<PrivateRoute role="admin" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin"          element={<AdminDashboard />} />
            <Route path="/admin/users"    element={<AdminUsers />} />
            <Route path="/admin/workers"  element={<AdminWorkers />} />
            <Route path="/admin/bookings" element={<AdminBookings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AuthProvider>
  );
}