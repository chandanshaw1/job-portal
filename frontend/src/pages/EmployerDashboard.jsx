import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { 
  Building, Mail, Globe, Phone, FileText, Briefcase, Users, PlusCircle, Edit2, Trash2, 
  Check, X, Eye, ExternalLink, Calendar, HelpCircle 
} from 'lucide-react';

const EmployerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('jobs');

  // Company Profile State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [approved, setApproved] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Jobs States
  const [myJobs, setMyJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [categories, setCategories] = useState([]);

  // Job Modal State
  const [showJobModal, setShowJobModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // create or edit
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobExperience, setJobExperience] = useState('');
  const [jobCategoryId, setJobCategoryId] = useState('');
  const [jobError, setJobError] = useState('');
  const [savingJob, setSavingJob] = useState(false);

  // Applicants States
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(true);

  useEffect(() => {
    if (user) {
      fetchEmployerProfile();
      fetchMyJobs();
      fetchCategories();
      fetchApplicants();
    }
  }, [user]);

  const fetchEmployerProfile = async () => {
    try {
      const res = await API.get('/api/users/profile/employer');
      const data = res.data;
      setName(data.name || '');
      setPhone(data.phone || '');
      setCompanyName(data.companyName || '');
      setCompanyEmail(data.companyEmail || '');
      setCompanyDescription(data.companyDescription || '');
      setWebsite(data.website || '');
      setApproved(data.approved);
    } catch (err) {
      console.error('Error fetching employer profile:', err);
    }
  };

  const fetchMyJobs = async () => {
    setLoadingJobs(true);
    try {
      const res = await API.get('/api/jobs/my-jobs');
      setMyJobs(res.data);
    } catch (err) {
      console.error('Error fetching my jobs:', err);
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get('/api/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Error categories:', err);
    }
  };

  const fetchApplicants = async () => {
    setLoadingApplicants(true);
    try {
      const res = await API.get('/api/applications/employer');
      setApplicants(res.data);
    } catch (err) {
      console.error('Error fetching applicants:', err);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setSavingProfile(true);

    try {
      const res = await API.put('/api/users/profile/employer', {
        name,
        phone,
        companyName,
        companyEmail,
        companyDescription,
        website
      });
      setProfileSuccess('Company profile updated successfully!');
      setApproved(res.data.approved);
    } catch (err) {
      console.error(err);
      setProfileError('Failed to update company profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Job Modal Handlers
  const openCreateJobModal = () => {
    setModalMode('create');
    setSelectedJobId(null);
    setJobTitle('');
    setJobDescription('');
    setJobSalary('');
    setJobLocation('');
    setJobExperience('');
    setJobCategoryId(categories.length > 0 ? categories[0].id : '');
    setJobError('');
    setShowJobModal(true);
  };

  const openEditJobModal = (job) => {
    setModalMode('edit');
    setSelectedJobId(job.id);
    setJobTitle(job.title);
    setJobDescription(job.description);
    setJobSalary(job.salary);
    setJobLocation(job.location);
    setJobExperience(job.experience);
    setJobCategoryId(job.categoryId);
    setJobError('');
    setShowJobModal(true);
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setJobError('');
    setSavingJob(true);

    const payload = {
      title: jobTitle,
      description: jobDescription,
      salary: jobSalary,
      location: jobLocation,
      experience: jobExperience,
      categoryId: parseInt(jobCategoryId)
    };

    try {
      if (modalMode === 'create') {
        await API.post('/api/jobs', payload);
      } else {
        await API.put(`/api/jobs/${selectedJobId}`, payload);
      }
      fetchMyJobs();
      setShowJobModal(false);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        setJobError(err.response.data.error);
      } else {
        setJobError('Failed to save job listing. Make sure your account is approved.');
      }
    } finally {
      setSavingJob(false);
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job listing?')) return;
    try {
      await API.delete(`/api/jobs/${id}`);
      fetchMyJobs();
      fetchApplicants(); // applicants list might change
    } catch (err) {
      console.error('Error deleting job:', err);
      alert('Failed to delete job listing.');
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await API.put(`/api/applications/${appId}/status?status=${newStatus}`);
      fetchApplicants(); // refresh applications list
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update applicant status.');
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '30px 0 60px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>
            Employer <span className="gradient-text">Portal</span>
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your jobs, company information, and evaluate candidates</p>
        </div>
        {approved ? (
          <span className="badge badge-success" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Approved Account
          </span>
        ) : (
          <span className="badge badge-warning" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Awaiting Admin Approval
          </span>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-color)', marginBottom: '30px' }}>
        <button 
          onClick={() => setActiveTab('jobs')} 
          style={{ background: 'none', border: 'none', padding: '12px 16px', color: activeTab === 'jobs' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'jobs' ? '2px solid var(--primary)' : 'none', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Briefcase size={16} /> Posted Jobs
        </button>
        <button 
          onClick={() => setActiveTab('applicants')} 
          style={{ background: 'none', border: 'none', padding: '12px 16px', color: activeTab === 'applicants' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'applicants' ? '2px solid var(--primary)' : 'none', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Users size={16} /> Applicants ({applicants.length})
        </button>
        <button 
          onClick={() => setActiveTab('profile')} 
          style={{ background: 'none', border: 'none', padding: '12px 16px', color: activeTab === 'profile' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'profile' ? '2px solid var(--primary)' : 'none', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Building size={16} /> Company Profile
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {/* Jobs Tab */}
        {activeTab === 'jobs' && (
          <div className="glass-panel" style={{ padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.4rem' }}>Your Posted Listings</h2>
              <button onClick={openCreateJobModal} className="btn btn-primary" disabled={!approved}>
                <PlusCircle size={16} /> Post a New Job
              </button>
            </div>

            {!approved && (
              <div style={{ background: 'rgba(245, 158, 11, 0.12)', border: '1px solid var(--warning)', color: '#fde68a', padding: '16px', borderRadius: '10px', fontSize: '0.9rem', marginBottom: '24px' }}>
                <strong>⚠️ Verification Required:</strong> Your company profile is pending approval. You will be able to post job listings as soon as the system administrator approves your account.
              </div>
            )}

            {loadingJobs ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '30px' }}>Loading your listings...</p>
            ) : myJobs.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <th style={{ padding: '12px' }}>Role Title</th>
                      <th style={{ padding: '12px' }}>Category</th>
                      <th style={{ padding: '12px' }}>Location</th>
                      <th style={{ padding: '12px' }}>Experience</th>
                      <th style={{ padding: '12px' }}>Salary</th>
                      <th style={{ padding: '12px' }}>Posted Date</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myJobs.map((j) => (
                      <tr key={j.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                        <td style={{ padding: '16px 12px', fontWeight: '600' }}>
                          <Link to={`/jobs/${j.id}`} style={{ color: '#fff', textDecoration: 'underline' }}>{j.title}</Link>
                        </td>
                        <td style={{ padding: '16px 12px' }}>{j.categoryName}</td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-medium)' }}>{j.location}</td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>{j.experience}</td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>{j.salary}</td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>
                          {new Date(j.createdDate).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button onClick={() => openEditJobModal(j)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                              <Edit2 size={12} /> Edit
                            </button>
                            <button onClick={() => handleDeleteJob(j.id)} className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <p>You haven't posted any job openings yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Applicants Tab */}
        {activeTab === 'applicants' && (
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Evaluate Candidates</h2>

            {loadingApplicants ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '30px' }}>Loading applicant files...</p>
            ) : applicants.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <th style={{ padding: '12px' }}>Candidate</th>
                      <th style={{ padding: '12px' }}>Contact</th>
                      <th style={{ padding: '12px' }}>Job Role</th>
                      <th style={{ padding: '12px' }}>Applied Date</th>
                      <th style={{ padding: '12px' }}>Resume</th>
                      <th style={{ padding: '12px' }}>Status</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Evaluate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((app) => (
                      <tr key={app.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                        <td style={{ padding: '16px 12px', fontWeight: '600' }}>{app.userName}</td>
                        <td style={{ padding: '16px 12px', fontSize: '0.85rem' }}>
                          <span style={{ display: 'block', color: 'var(--text-medium)' }}>{app.userEmail}</span>
                          <span style={{ display: 'block', color: 'var(--text-muted)' }}>{app.userPhone}</span>
                        </td>
                        <td style={{ padding: '16px 12px' }}>{app.jobTitle}</td>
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
                          ) : 'No file'}
                        </td>
                        <td style={{ padding: '16px 12px' }}>
                          {app.status === 'ACCEPTED' ? (
                            <span className="badge badge-success">Accepted</span>
                          ) : app.status === 'REJECTED' ? (
                            <span className="badge badge-danger">Rejected</span>
                          ) : (
                            <span className="badge badge-warning">Pending Review</span>
                          )}
                        </td>
                        <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                          {app.status === 'PENDING' ? (
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                              <button onClick={() => handleStatusChange(app.id, 'ACCEPTED')} className="btn btn-success" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                                <Check size={12} /> Accept
                              </button>
                              <button onClick={() => handleStatusChange(app.id, 'REJECTED')} className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                                <X size={12} /> Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Decided</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <p>No job applications have been submitted for your listings yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>Company Information</h2>

            <form onSubmit={handleProfileSubmit} style={{ maxWidth: '700px' }}>
              {profileSuccess && (
                <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid var(--accent)', color: '#a7f3d0', padding: '12px', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '20px' }}>
                  {profileSuccess}
                </div>
              )}
              {profileError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid var(--danger)', color: '#fca5a5', padding: '12px', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '20px' }}>
                  {profileError}
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Recruiter Contact Name</label>
                  <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Recruiter Contact Phone</label>
                  <input type="text" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Official Company Name</label>
                  <div style={{ position: 'relative' }}>
                    <input type="text" className="form-control" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required style={{ paddingLeft: '36px' }} />
                    <Building size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Official Company Email</label>
                  <div style={{ position: 'relative' }}>
                    <input type="email" className="form-control" value={companyEmail} onChange={(e) => setCompanyEmail(e.target.value)} required style={{ paddingLeft: '36px' }} />
                    <Mail size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Website URL</label>
                <div style={{ position: 'relative' }}>
                  <input type="url" className="form-control" value={website} onChange={(e) => setWebsite(e.target.value)} style={{ paddingLeft: '36px' }} />
                  <Globe size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Company Description</label>
                <textarea className="form-control" rows="4" value={companyDescription} onChange={(e) => setCompanyDescription(e.target.value)} style={{ resize: 'vertical' }} />
              </div>

              <button type="submit" className="btn btn-primary" style={{ minWidth: '150px' }} disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Job Create/Edit Modal */}
      {showJobModal && (
        <div style={{ position: 'fixed', top: '0', left: '0', width: '100%', height: '100%', background: 'rgba(5, 7, 12, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: '2000', padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '700px', padding: '32px', background: 'var(--bg-secondary)', position: 'relative', overflowY: 'auto', maxHeight: '90vh' }}>
            <button 
              onClick={() => setShowJobModal(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.5rem', cursor: 'pointer' }}
            >
              &times;
            </button>

            <form onSubmit={handleJobSubmit}>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                {modalMode === 'create' ? 'Post a New Job Listing' : 'Edit Job Listing'}
              </h3>

              {jobError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid var(--danger)', borderRadius: '8px', padding: '12px', marginBottom: '20px', color: '#fca5a5', fontSize: '0.9rem' }}>
                  {jobError}
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input type="text" className="form-control" placeholder="e.g. Lead React Architect" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Job Category</label>
                  <select className="form-control" value={jobCategoryId} onChange={(e) => setJobCategoryId(e.target.value)} required style={{ background: 'var(--bg-primary)' }}>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Job Location</label>
                  <input type="text" className="form-control" placeholder="e.g. Remote / San Francisco, CA" value={jobLocation} onChange={(e) => setJobLocation(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience Required</label>
                  <input type="text" className="form-control" placeholder="e.g. 3-5 years, Entry level" value={jobExperience} onChange={(e) => setJobExperience(e.target.value)} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Salary Range</label>
                <input type="text" className="form-control" placeholder="e.g. $120,000 - $140,000 / year" value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} required />
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Detailed Job Description & Requirements</label>
                <textarea className="form-control" rows="8" placeholder="Outline primary responsibilities, engineering stack, and benefits..." value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} required style={{ resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowJobModal(false)} className="btn btn-secondary" disabled={savingJob}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingJob}>
                  {savingJob ? 'Saving...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;
