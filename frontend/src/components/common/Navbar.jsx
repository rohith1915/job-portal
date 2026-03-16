import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout, isEmployer } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const active = (path) => location.pathname === path ? 'text-blue-600 font-medium' : 'text-gray-600 hover:text-blue-600';

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">JP</span>
            </div>
            <span className="text-xl font-bold text-gray-900">JobPortal</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/jobs"    className={`text-sm transition-colors ${active('/jobs')}`}>Browse Jobs</Link>
            {isEmployer && (
              <>
                <Link to="/employer"          className={`text-sm transition-colors ${active('/employer')}`}>Dashboard</Link>
                <Link to="/employer/post-job" className={`text-sm transition-colors ${active('/employer/post-job')}`}>Post a Job</Link>
              </>
            )}
            {user?.role === 'seeker' && (
              <Link to="/dashboard" className={`text-sm transition-colors ${active('/dashboard')}`}>My Applications</Link>
            )}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/profile" className="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-medium text-xs">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:block">{user.name}</span>
                </Link>
                <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-600 transition-colors">
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login"    className="text-sm text-gray-600 hover:text-blue-600 transition-colors">Login</Link>
                <Link to="/register" className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            <div className="space-y-1.5">
              <span className={`block w-6 h-0.5 bg-gray-600 transition-transform ${open ? 'rotate-45 translate-y-2' : ''}`}/>
              <span className={`block w-6 h-0.5 bg-gray-600 transition-opacity ${open ? 'opacity-0' : ''}`}/>
              <span className={`block w-6 h-0.5 bg-gray-600 transition-transform ${open ? '-rotate-45 -translate-y-2' : ''}`}/>
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden py-4 border-t border-gray-100 space-y-3">
            <Link to="/jobs"     className="block text-sm text-gray-700 py-2" onClick={() => setOpen(false)}>Browse Jobs</Link>
            {isEmployer && <>
              <Link to="/employer"          className="block text-sm text-gray-700 py-2" onClick={() => setOpen(false)}>Dashboard</Link>
              <Link to="/employer/post-job" className="block text-sm text-gray-700 py-2" onClick={() => setOpen(false)}>Post a Job</Link>
            </>}
            {user?.role === 'seeker' && <Link to="/dashboard" className="block text-sm text-gray-700 py-2" onClick={() => setOpen(false)}>My Applications</Link>}
            {user ? (
              <button onClick={() => { handleLogout(); setOpen(false); }} className="block text-sm text-red-600 py-2">Logout</button>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link to="/login"    className="flex-1 text-center text-sm border border-gray-300 rounded-lg py-2" onClick={() => setOpen(false)}>Login</Link>
                <Link to="/register" className="flex-1 text-center text-sm bg-blue-600 text-white rounded-lg py-2" onClick={() => setOpen(false)}>Sign Up</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
