import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { User, Mail, Phone, Calendar, Briefcase, FileText, CheckCircle2, XCircle, AlertCircle, ExternalLink } from 'lucide-react';

const SeekerDashboard = () => {
  const { user, updateUserProfile } = useContext(AuthContext);

  // Profile States
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Applications State
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
      fetchApplications();
    }
  }, [user]);

  const fetchApplications = () => {
    setLoadingApps(true);
    API.get('/api/applications/user')
      .then((res) => {
        setApplications(res.data);
        setLoadingApps(false);
      })
      .catch((err) => {
        console.error('Error fetching applications:', err);
        setLoadingApps(false);
      });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setUpdatingProfile(true);

    try {
      const res = await API.put('/api/users/profile/seeker', { name, phone });
      updateUserProfile({ name: res.data.name, phone: res.data.phone });
      setProfileSuccess('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      setProfileError('Failed to update profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><CheckCircle2 size={12} /> Accepted</span>;
      case 'REJECTED':
        return <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><XCircle size={12} /> Rejected</span>;
      default:
        return <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><AlertCircle size={12} /> Pending</span>;
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '30px 0 60px 0' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '30px' }}>
        Job Seeker <span className="gradient-text">Dashboard</span>
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '30px' }}>
        {/* Profile Card */}
        <aside className="glass-panel" style={{ padding: '30px', height: 'fit-content' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
            <div className="gradient-bg" style={{ width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 16px auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: '800', color: '#fff', boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)' }}>
              {name.charAt(0).toUpperCase()}
            </div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>{name}</h3>
            <span className="badge badge-primary" style={{ marginTop: '8px' }}>Job Seeker</span>
          </div>

          <form onSubmit={handleProfileSubmit}>
            {profileSuccess && (
              <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid var(--accent)', color: '#a7f3d0', padding: '10px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px' }}>
                {profileSuccess}
              </div>
            )}
            {profileError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid var(--danger)', color: '#fca5a5', padding: '10px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px' }}>
                {profileError}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  className="form-control" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{ width: '100%', paddingLeft: '36px' }}
                />
                <User size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (Read-only)</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="email" 
                  className="form-control" 
                  value={email}
                  readOnly
                  style={{ width: '100%', paddingLeft: '36px', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.01)', cursor: 'not-allowed' }}
                />
                <Mail size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">Phone Number</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  className="form-control" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ width: '100%', paddingLeft: '36px' }}
                />
                <Phone size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={updatingProfile}>
              {updatingProfile ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </aside>

        {/* Applications Panel */}
        <main className="glass-panel" style={{ padding: '30px' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            Applied Job History
          </h2>

          {loadingApps ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: 'var(--text-muted)' }}>Loading your application history...</p>
            </div>
          ) : applications.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <th style={{ padding: '12px' }}>Job Role</th>
                    <th style={{ padding: '12px' }}>Company</th>
                    <th style={{ padding: '12px' }}>Location</th>
                    <th style={{ padding: '12px' }}>Applied Date</th>
                    <th style={{ padding: '12px' }}>Resume</th>
                    <th style={{ padding: '12px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                      <td style={{ padding: '16px 12px', fontWeight: '600' }}>
                        <Link to={`/jobs/${app.jobId}`} style={{ color: '#fff', textDecoration: 'underline' }}>{app.jobTitle}</Link>
                      </td>
                      <td style={{ padding: '16px 12px', color: 'var(--text-medium)' }}>{app.companyName}</td>
                      <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>{app.location}</td>
                      <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>
                        {new Date(app.appliedDate).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        {app.resumeUrl ? (
                          <a 
                            href={`http://localhost:8080${app.resumeUrl}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            style={{ color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}
                          >
                            <FileText size={14} /> Resume <ExternalLink size={10} />
                          </a>
                        ) : 'None'}
                      </td>
                      <td style={{ padding: '16px 12px' }}>{getStatusBadge(app.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <Briefcase size={40} style={{ marginBottom: '12px', strokeWidth: '1.5' }} />
              <p>You haven't applied for any jobs yet.</p>
              <Link to="/jobs" className="btn btn-primary" style={{ marginTop: '16px', padding: '8px 16px', fontSize: '0.9rem' }}>
                Browse Openings
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default SeekerDashboard;
