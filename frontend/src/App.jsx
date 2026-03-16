import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Home           from './pages/Home';
import Jobs           from './pages/Jobs';
import JobDetail      from './pages/JobDetail';
import Login          from './pages/Login';
import Register       from './pages/Register';
import SeekerDashboard   from './pages/SeekerDashboard';
import EmployerDashboard from './pages/EmployerDashboard';
import PostJob        from './pages/PostJob';
import Profile        from './pages/Profile';
import NotFound       from './pages/NotFound';

// Layout
import Navbar from './components/common/Navbar';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin h-8 w-8 rounded-full border-4 border-blue-600 border-t-transparent"/></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/"         element={<Home />} />
          <Route path="/jobs"     element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={
            <PrivateRoute roles={['seeker']}>
              <SeekerDashboard />
            </PrivateRoute>
          } />

          <Route path="/employer" element={
            <PrivateRoute roles={['employer', 'admin']}>
              <EmployerDashboard />
            </PrivateRoute>
          } />

          <Route path="/employer/post-job" element={
            <PrivateRoute roles={['employer', 'admin']}>
              <PostJob />
            </PrivateRoute>
          } />

          <Route path="/employer/post-job/:id" element={
            <PrivateRoute roles={['employer', 'admin']}>
              <PostJob />
            </PrivateRoute>
          } />

          <Route path="/profile" element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
