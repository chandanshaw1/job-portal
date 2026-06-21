import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import JobCard from '../components/JobCard';
import { Search, MapPin, Briefcase, Filter, X } from 'lucide-react';

const JobListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter States
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [experience, setExperience] = useState('');

  const [categories, setCategories] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize filters from query params on mount
  useEffect(() => {
    const qTitle = searchParams.get('title') || '';
    const qLocation = searchParams.get('location') || '';
    const qCategory = searchParams.get('category') || '';
    const qExperience = searchParams.get('experience') || '';

    setTitle(qTitle);
    setLocation(qLocation);
    setCategoryId(qCategory);
    setExperience(qExperience);

    // Fetch categories for filter dropdown
    API.get('/api/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => console.error('Error fetching categories:', err));
  }, [searchParams]);

  // Trigger search when query parameters change, or when form is submitted
  useEffect(() => {
    fetchJobs();
  }, [searchParams]);

  const fetchJobs = () => {
    setLoading(true);
    const params = {};
    if (searchParams.get('title')) params.title = searchParams.get('title');
    if (searchParams.get('location')) params.location = searchParams.get('location');
    if (searchParams.get('category')) params.categoryId = searchParams.get('category');
    if (searchParams.get('experience')) params.experience = searchParams.get('experience');

    API.get('/api/jobs', { params })
      .then((res) => {
        setJobs(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching jobs:', err);
        setLoading(false);
      });
  };

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    const newParams = {};
    if (title) newParams.title = title;
    if (location) newParams.location = location;
    if (categoryId) newParams.category = categoryId;
    if (experience) newParams.experience = experience;
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setTitle('');
    setLocation('');
    setCategoryId('');
    setExperience('');
    setSearchParams({});
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '30px 0 60px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Find Your Next Career Hive</h1>
          <p style={{ color: 'var(--text-muted)' }}>Showing {jobs.length} matching job opportunities</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px' }}>
        {/* Left Side: Filter Sidebar */}
        <aside className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} /> Filters
            </h3>
            <button 
              onClick={handleClearFilters} 
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: '500' }}
            >
              Clear All
            </button>
          </div>

          <form onSubmit={handleApplyFilters} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Job Title / Key Skills</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Developer, Designer" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ width: '100%', paddingLeft: '36px' }}
                />
                <Search size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Location</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Remote, San Francisco" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={{ width: '100%', paddingLeft: '36px' }}
                />
                <MapPin size={14} style={{ position: 'absolute', left: '12px', top: '16px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Category</label>
              <select 
                className="form-control" 
                value={categoryId} 
                onChange={(e) => setCategoryId(e.target.value)}
                style={{ width: '100%', background: 'var(--bg-secondary)', cursor: 'pointer' }}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '0' }}>
              <label className="form-label">Experience Required</label>
              <select 
                className="form-control" 
                value={experience} 
                onChange={(e) => setExperience(e.target.value)}
                style={{ width: '100%', background: 'var(--bg-secondary)', cursor: 'pointer' }}
              >
                <option value="">Any Experience</option>
                <option value="entry">Entry level (0-2 years)</option>
                <option value="mid">Mid level (3-5 years)</option>
                <option value="senior">Senior level (5+ years)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Right Side: Job Grid */}
        <main>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '100px' }}>
              <p style={{ color: 'var(--text-muted)' }}>Loading matching jobs...</p>
            </div>
          ) : jobs.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', gridColumn: 'span 2' }}>
              <X size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No jobs match your filters</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Try broadening your search terms or checking another category.</p>
              <button onClick={handleClearFilters} className="btn btn-secondary">
                Reset Search Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default JobListing;
