import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Briefcase, User as UserIcon, LogOut, PlusCircle, LayoutDashboard, Settings } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <Briefcase className="gradient-text" style={{ color: 'var(--primary)' }} size={28} />
        <span>Career<span className="gradient-text">Hive</span></span>
      </Link>

      <div className="nav-links">
        <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
          Home
        </Link>
        <Link to="/jobs" className={`nav-item ${isActive('/jobs') ? 'active' : ''}`}>
          Find Jobs
        </Link>

        {user ? (
          <>
            {user.role === 'JOB_SEEKER' && (
              <>
                <Link to="/seeker-dashboard" className={`nav-item ${isActive('/seeker-dashboard') ? 'active' : ''}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <LayoutDashboard size={16} /> Dashboard
                  </div>
                </Link>
              </>
            )}

            {user.role === 'EMPLOYER' && (
              <>
                <Link to="/employer-dashboard" className={`nav-item ${isActive('/employer-dashboard') ? 'active' : ''}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <LayoutDashboard size={16} /> Employer Portal
                  </div>
                </Link>
              </>
            )}

            {user.role === 'ADMIN' && (
              <>
                <Link to="/admin-dashboard" className={`nav-item ${isActive('/admin-dashboard') ? 'active' : ''}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Settings size={16} /> Admin Panel
                  </div>
                </Link>
              </>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginLeft: '12px' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-medium)' }}>
                Hi, <strong>{user.name}</strong>
                {user.role === 'EMPLOYER' && !user.approved && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--warning)', marginLeft: '6px' }}>(Pending Admin Approval)</span>
                )}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                <LogOut size={14} /> Log Out
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '12px', marginLeft: '12px' }}>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              Log In
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
