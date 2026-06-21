import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  ShieldAlert, Users, Briefcase, FileText, Check, Trash2, Plus, 
  Settings, FolderKanban, CheckSquare, X 
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalSeekers: 0,
    totalEmployers: 0,
    totalJobs: 0,
    totalApplications: 0,
    pendingEmployersCount: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  // Pending Employers State
  const [pendingEmployers, setPendingEmployers] = useState([]);
  const [loadingPending, setLoadingPending] = useState(true);

  // Categories Manager State
  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState('');
  const [loadingCats, setLoadingCats] = useState(true);

  // Users Audit State
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchPendingEmployers();
    fetchCategories();
    fetchUsers();
  }, []);

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await API.get('/api/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchPendingEmployers = async () => {
    setLoadingPending(true);
    try {
      const res = await API.get('/api/admin/employers/pending');
      setPendingEmployers(res.data);
    } catch (err) {
      console.error('Error fetching pending employers:', err);
    } finally {
      setLoadingPending(false);
    }
  };

  const fetchCategories = async () => {
    setLoadingCats(true);
    try {
      const res = await API.get('/api/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Error categories:', err);
    } finally {
      setLoadingCats(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await API.get('/api/admin/users');
      setAllUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleApproveEmployer = async (empId) => {
    try {
      await API.put(`/api/admin/employers/${empId}/approve`);
      fetchPendingEmployers();
      fetchStats();
      fetchUsers();
    } catch (err) {
      console.error('Error approving employer:', err);
      alert('Failed to approve employer.');
    }
  };

  const handleRejectEmployer = async (empId) => {
    if (!window.confirm('Are you sure you want to reject this employer? Their user account will also be removed.')) return;
    try {
      await API.put(`/api/admin/employers/${empId}/reject`);
      fetchPendingEmployers();
      fetchStats();
      fetchUsers();
    } catch (err) {
      console.error('Error rejecting employer:', err);
      alert('Failed to reject employer.');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      await API.post('/api/categories', { categoryName: newCatName });
      setNewCatName('');
      fetchCategories();
      fetchStats();
    } catch (err) {
      console.error('Error adding category:', err);
      alert(err.response?.data?.error || 'Failed to add category. Category may already exist.');
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm('Are you sure you want to delete this category? All jobs mapped to it must be removed first.')) return;
    try {
      await API.delete(`/api/categories/${catId}`);
      fetchCategories();
    } catch (err) {
      console.error('Error deleting category:', err);
      alert('Failed to delete category. Ensure no jobs are using this category.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? All their details will be permanently removed.')) return;
    try {
      await API.delete(`/api/admin/users/${userId}`);
      fetchUsers();
      fetchStats();
      fetchPendingEmployers();
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user.');
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '30px 0 60px 0' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '30px' }}>
        Administrator <span className="gradient-text">Control Center</span>
      </h1>

      {/* Analytics Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', marginBottom: '40px' }}>
        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
          <Briefcase size={20} style={{ color: 'var(--primary)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{stats.totalJobs}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Active Jobs</p>
        </div>
        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
          <Users size={20} style={{ color: 'var(--accent)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{stats.totalSeekers}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Job Seekers</p>
        </div>
        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
          <Building size={20} style={{ color: 'var(--secondary)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{stats.totalEmployers}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Total Companies</p>
        </div>
        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
          <FileText size={20} style={{ color: '#06b6d4', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{stats.totalApplications}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Applications</p>
        </div>
        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', borderColor: stats.pendingEmployersCount > 0 ? 'var(--border-hover)' : 'var(--border-color)' }}>
          <ShieldAlert size={20} style={{ color: stats.pendingEmployersCount > 0 ? 'var(--warning)' : 'var(--text-muted)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '4px', color: stats.pendingEmployersCount > 0 ? 'var(--warning)' : '#fff' }}>{stats.pendingEmployersCount}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Pending Approval</p>
        </div>
      </section>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-color)', marginBottom: '30px' }}>
        <button 
          onClick={() => setActiveTab('pending')} 
          style={{ background: 'none', border: 'none', padding: '12px 16px', color: activeTab === 'pending' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'pending' ? '2px solid var(--primary)' : 'none', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <ShieldAlert size={16} /> Pending Approvals ({pendingEmployers.length})
        </button>
        <button 
          onClick={() => setActiveTab('categories')} 
          style={{ background: 'none', border: 'none', padding: '12px 16px', color: activeTab === 'categories' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'categories' ? '2px solid var(--primary)' : 'none', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <FolderKanban size={16} /> Categories Manager
        </button>
        <button 
          onClick={() => setActiveTab('users')} 
          style={{ background: 'none', border: 'none', padding: '12px 16px', color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'users' ? '2px solid var(--primary)' : 'none', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Users size={16} /> Users Directory
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {/* Pending Approvals Tab */}
        {activeTab === 'pending' && (
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Pending Employer Accounts</h2>

            {loadingPending ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>Loading verification requests...</p>
            ) : pendingEmployers.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <th style={{ padding: '12px' }}>Company</th>
                      <th style={{ padding: '12px' }}>Company Email</th>
                      <th style={{ padding: '12px' }}>Website</th>
                      <th style={{ padding: '12px' }}>Contact Name</th>
                      <th style={{ padding: '12px' }}>Phone</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingEmployers.map((emp) => (
                      <tr key={emp.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                        <td style={{ padding: '16px 12px', fontWeight: '600' }}>
                          <span style={{ display: 'block' }}>{emp.companyName}</span>
                          <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '400', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{emp.companyDescription}</span>
                        </td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-medium)' }}>{emp.companyEmail}</td>
                        <td style={{ padding: '16px 12px' }}>
                          {emp.website ? <a href={emp.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>{emp.website} &rarr;</a> : 'None'}
                        </td>
                        <td style={{ padding: '16px 12px' }}>{emp.name}</td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>{emp.phone}</td>
                        <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button onClick={() => handleApproveEmployer(emp.id)} className="btn btn-success" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                              <Check size={12} /> Approve
                            </button>
                            <button onClick={() => handleRejectEmployer(emp.id)} className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                              <Trash2 size={12} /> Reject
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
                <p>No employers are awaiting verification.</p>
              </div>
            )}
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '30px' }}>
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Job Category Catalog</h2>

              {loadingCats ? (
                <p style={{ color: 'var(--text-muted)' }}>Loading categories...</p>
              ) : categories.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {categories.map((cat) => (
                    <div key={cat.id} className="glass-panel" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
                      <span style={{ fontWeight: '500' }}>{cat.categoryName}</span>
                      <button onClick={() => handleDeleteCategory(cat.id)} className="btn btn-danger" style={{ padding: '4px', borderRadius: '6px' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No categories configured.</p>
              )}
            </div>

            <div className="glass-panel" style={{ padding: '30px', height: 'fit-content' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Create Category</h3>
              <form onSubmit={handleAddCategory}>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label className="form-label">Category Title</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. Artificial Intelligence" 
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <Plus size={16} /> Add Category
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>System Users Directory</h2>

            {loadingUsers ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>Loading directory list...</p>
            ) : allUsers.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <th style={{ padding: '12px' }}>Name</th>
                      <th style={{ padding: '12px' }}>Email</th>
                      <th style={{ padding: '12px' }}>Phone</th>
                      <th style={{ padding: '12px' }}>User Role</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map((u) => (
                      <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.95rem' }}>
                        <td style={{ padding: '16px 12px', fontWeight: '600' }}>{u.name}</td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-medium)' }}>{u.email}</td>
                        <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>{u.phone || 'None'}</td>
                        <td style={{ padding: '16px 12px' }}>
                          {u.role === 'ADMIN' ? (
                            <span className="badge badge-danger">Admin</span>
                          ) : u.role === 'EMPLOYER' ? (
                            <span className="badge badge-primary">Employer</span>
                          ) : (
                            <span className="badge badge-success">Seeker</span>
                          )}
                        </td>
                        <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                          {u.role !== 'ADMIN' ? (
                            <button onClick={() => handleDeleteUser(u.id)} className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                              <Trash2 size={12} /> Delete User
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No users found.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
