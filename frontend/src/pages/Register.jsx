import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { UserPlus, Mail, Lock, Phone, User as UserIcon, Building, Globe, FileText } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('JOB_SEEKER');

  // Employer Specific State
  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [website, setWebsite] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const urlRole = searchParams.get('role');
    if (urlRole === 'employer') {
      setRole('EMPLOYER');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const payload = {
      name,
      email,
      password,
      phone,
      role,
      ...(role === 'EMPLOYER' ? {
        companyName,
        companyEmail,
        companyDescription,
        website
      } : {})
    };

    try {
      await API.post('/api/auth/register', payload);
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'string') {
          setError(err.response.data);
        } else if (err.response.data.error) {
          setError(err.response.data.error);
        } else {
          // Field validation errors
          const validationErrors = Object.values(err.response.data).join(', ');
          setError(validationErrors || 'Registration failed');
        }
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: role === 'EMPLOYER' ? '850px' : '500px', padding: '40px', transition: 'all 0.3s ease' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Create an Account</h2>
          <p style={{ color: 'var(--text-muted)' }}>Choose your role and register details below</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--danger)', borderRadius: '8px', padding: '12px', marginBottom: '20px', color: '#fca5a5', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--accent)', borderRadius: '8px', padding: '12px', marginBottom: '20px', color: '#a7f3d0', fontSize: '0.9rem' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Role selector tab */}
          <div style={{ display: 'flex', gap: '10px', background: 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '10px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
            <button 
              type="button" 
              className="btn" 
              onClick={() => setRole('JOB_SEEKER')} 
              style={{ flex: '1', background: role === 'JOB_SEEKER' ? 'var(--primary)' : 'none', color: '#fff', padding: '8px', borderRadius: '6px' }}
            >
              Job Seeker
            </button>
            <button 
              type="button" 
              className="btn" 
              onClick={() => setRole('EMPLOYER')} 
              style={{ flex: '1', background: role === 'EMPLOYER' ? 'var(--primary)' : 'none', color: '#fff', padding: '8px', borderRadius: '6px' }}
            >
              Employer / Recruiter
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: role === 'EMPLOYER' ? '1fr 1fr' : '1fr', gap: '30px' }}>
            {/* Column 1: Basic credentials */}
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--primary)' }}>Personal Information</h3>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="John Doe" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    style={{ width: '100%', paddingLeft: '40px' }}
                  />
                  <UserIcon size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="email" 
                    className="form-control" 
                    placeholder="john@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ width: '100%', paddingLeft: '40px' }}
                  />
                  <Mail size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="password" 
                      className="form-control" 
                      placeholder="Min 6 chars" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      style={{ width: '100%', paddingLeft: '40px' }}
                    />
                    <Lock size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="tel" 
                      className="form-control" 
                      placeholder="+1 (555) 123-4567" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{ width: '100%', paddingLeft: '40px' }}
                    />
                    <Phone size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Employer specific fields */}
            {role === 'EMPLOYER' && (
              <div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--primary)' }}>Company Details</h3>

                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Acme Corporation" 
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required={role === 'EMPLOYER'}
                      style={{ width: '100%', paddingLeft: '40px' }}
                    />
                    <Building size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Company Email</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="email" 
                      className="form-control" 
                      placeholder="hiring@acme.com" 
                      value={companyEmail}
                      onChange={(e) => setCompanyEmail(e.target.value)}
                      required={role === 'EMPLOYER'}
                      style={{ width: '100%', paddingLeft: '40px' }}
                    />
                    <Mail size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Website URL</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="url" 
                      className="form-control" 
                      placeholder="https://acme.com" 
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      style={{ width: '100%', paddingLeft: '40px' }}
                    />
                    <Globe size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Company Description</label>
                  <div style={{ position: 'relative' }}>
                    <textarea 
                      className="form-control" 
                      rows="3" 
                      placeholder="Tell us about your company..." 
                      value={companyDescription}
                      onChange={(e) => setCompanyDescription(e.target.value)}
                      style={{ width: '100%', paddingLeft: '40px', resize: 'vertical' }}
                    />
                    <FileText size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '30px' }}>
            <button type="submit" className="btn btn-primary" style={{ minWidth: '180px', padding: '12px' }} disabled={loading}>
              {loading ? 'Creating account...' : (
                <>
                  <UserPlus size={18} /> Register
                </>
              )}
            </button>
          </div>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
