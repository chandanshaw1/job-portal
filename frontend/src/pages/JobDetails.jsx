import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { MapPin, DollarSign, Briefcase, Calendar, ChevronLeft, ArrowRight, Upload, CheckCircle2 } from 'lucide-react';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Resume Upload State
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/api/jobs/${id}`);
      setJob(res.data);

      // If seeker is logged in, check if they have already applied to this job
      if (user && user.role === 'JOB_SEEKER') {
        const appsRes = await API.get('/api/applications/user');
        const applied = appsRes.data.some(app => app.jobId === parseInt(id));
        setHasApplied(applied);
      }
    } catch (err) {
      console.error('Error fetching job details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setResumeFile(e.target.files[0]);
    setErrorMessage('');
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      setErrorMessage('Please select a resume file (PDF or DOC).');
      return;
    }

    setUploading(true);
    setErrorMessage('');

    // Step 1: Upload resume file to server
    const formData = new FormData();
    formData.append('file', resumeFile);

    try {
      const uploadRes = await API.post('/api/users/upload-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const resumeUrl = uploadRes.data.resumeUrl;

      // Step 2: Apply to the job
      await API.post('/api/applications/apply', {
        jobId: job.id,
        resumeUrl
      });

      setApplySuccess(true);
      setHasApplied(true);
      setTimeout(() => {
        setShowApplyModal(false);
        setApplySuccess(false);
        setResumeFile(null);
      }, 3000);
    } catch (err) {
      console.error('Error applying:', err);
      if (err.response && err.response.data) {
        setErrorMessage(typeof err.response.data === 'string' ? err.response.data : err.response.data.error || 'Failed to submit application.');
      } else {
        setErrorMessage('File upload or application failed. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '100px 0' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading job description details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '100px 0' }}>
        <h2 style={{ marginBottom: '16px' }}>Job listing not found</h2>
        <Link to="/jobs" className="btn btn-secondary">Back to Listings</Link>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '30px 0 60px 0' }}>
      {/* Back button */}
      <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', transition: 'color var(--transition-fast)' }} className="nav-item">
        <ChevronLeft size={16} /> Back to Job Listings
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px' }}>
        {/* Main Details Panel */}
        <main className="glass-panel" style={{ padding: '40px' }}>
          {/* Header section */}
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '30px', marginBottom: '30px' }}>
            <span className="badge badge-primary" style={{ marginBottom: '16px' }}>{job.categoryName}</span>
            <h1 style={{ fontSize: '2.25rem', marginBottom: '12px' }}>{job.title}</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: '600', marginBottom: '24px' }}>{job.companyName}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', color: 'var(--text-medium)' }}>
                <MapPin size={16} style={{ color: 'var(--text-muted)' }} />
                <span>{job.location}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', color: 'var(--text-medium)' }}>
                <DollarSign size={16} style={{ color: 'var(--text-muted)' }} />
                <span>{job.salary}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', color: 'var(--text-medium)' }}>
                <Briefcase size={16} style={{ color: 'var(--text-muted)' }} />
                <span>{job.experience} Required</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', color: 'var(--text-medium)' }}>
                <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
                <span>Posted on {new Date(job.createdDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '16px', color: 'var(--text-main)' }}>Job Description</h2>
            <div style={{ color: 'var(--text-medium)', lineHeight: '1.8', fontSize: '1.05rem', whiteSpace: 'pre-line' }}>
              {job.description}
            </div>
          </div>
        </main>

        {/* Sidebar Panel */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Action Card */}
          <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Ready to Apply?</h3>

            {!user ? (
              <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                Log in to Apply <ArrowRight size={16} />
              </Link>
            ) : user.role === 'JOB_SEEKER' ? (
              hasApplied ? (
                <button className="btn btn-secondary" style={{ width: '100%', cursor: 'not-allowed', color: 'var(--accent)' }} disabled>
                  <CheckCircle2 size={16} /> Already Applied
                </button>
              ) : (
                <button onClick={() => setShowApplyModal(true)} className="btn btn-primary" style={{ width: '100%' }}>
                  Apply Now
                </button>
              )
            ) : (
              <div className="glass-panel" style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', borderColor: 'var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Only registered Job Seekers can submit applications.
              </div>
            )}
          </div>

          {/* Company Card */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>Company Information</h3>
            <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '8px' }}>{job.companyName}</h4>
            
            {job.companyDescription && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '16px' }}>
                {job.companyDescription}
              </p>
            )}

            {job.website && (
              <a href={job.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.9rem', display: 'inline-block' }}>
                Visit Website &rarr;
              </a>
            )}
          </div>
        </aside>
      </div>

      {/* Apply Modal overlay */}
      {showApplyModal && (
        <div style={{ position: 'fixed', top: '0', left: '0', width: '100%', height: '100%', background: 'rgba(5, 7, 12, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: '2000', padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '32px', background: 'var(--bg-secondary)', position: 'relative' }}>
            <button 
              onClick={() => setShowApplyModal(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.5rem', cursor: 'pointer' }}
            >
              &times;
            </button>

            {applySuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <CheckCircle2 size={56} style={{ color: 'var(--accent)', marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Application Submitted!</h3>
                <p style={{ color: 'var(--text-muted)' }}>Your resume has been uploaded and sent to the employer.</p>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '12px' }}>Apply for this Role</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  Please upload your resume to apply for <strong>{job.title}</strong> at <strong>{job.companyName}</strong>.
                </p>

                {errorMessage && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--danger)', borderRadius: '8px', padding: '12px', marginBottom: '20px', color: '#fca5a5', fontSize: '0.9rem' }}>
                    {errorMessage}
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Upload Resume (PDF, DOC, or DOCX)</label>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--border-color)', borderRadius: '12px', padding: '30px', cursor: 'pointer', background: 'rgba(255,255,255,0.01)', transition: 'all 0.2s' }}>
                    <Upload size={32} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
                    <input 
                      type="file" 
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      required
                      style={{ marginBottom: '8px', color: 'var(--text-medium)' }}
                    />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Max file size: 5MB</span>
                  </div>
                  {resumeFile && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--primary)', marginTop: '8px', fontWeight: '500' }}>
                      Selected: {resumeFile.name}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowApplyModal(false)} className="btn btn-secondary" disabled={uploading}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={uploading}>
                    {uploading ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
