import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import JobCard from '../components/JobCard';
import { Search, MapPin, Briefcase, TrendingUp, Users, Award } from 'lucide-react';

const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [latestJobs, setLatestJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch latest jobs
    API.get('/api/jobs')
      .then((res) => {
        // Take top 3 jobs as latest
        setLatestJobs(res.data.slice(0, 6));
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching jobs:', err);
        setLoading(false);
      });

    // Fetch categories
    API.get('/api/categories')
      .then((res) => {
        setCategories(res.data.slice(0, 4));
      })
      .catch((err) => console.error('Error categories:', err));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?title=${encodeURIComponent(title)}&location=${encodeURIComponent(location)}`);
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '20px 0 60px 0' }}>
      {/* Hero Section */}
      <section className="glass-panel" style={{ padding: '60px 40px', textAlign: 'center', marginBottom: '60px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-100px', left: '-100px', width: '300px', height: '300px', background: 'rgba(99, 102, 241, 0.15)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }}></div>
        <div style={{ position: 'absolute', bottom: '-100px', right: '-100px', width: '300px', height: '300px', background: 'rgba(168, 85, 247, 0.15)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }}></div>

        <h1 style={{ fontSize: '3.5rem', marginBottom: '20px', lineHeight: '1.2' }}>
          Find Your <span className="gradient-text">Dream Career</span> Today
        </h1>
        <p style={{ color: 'var(--text-medium)', fontSize: '1.15rem', maxWidth: '650px', margin: '0 auto 40px auto', lineHeight: '1.6' }}>
          Discover thousands of job opportunities from top verified employers. Build your profile, upload your resume, and start applying with a single click.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="glass-panel" style={{ display: 'flex', gap: '12px', padding: '10px', maxWidth: '850px', margin: '0 auto 40px auto', background: 'rgba(10, 14, 23, 0.65)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1', paddingLeft: '12px', borderRight: '1px solid var(--border-color)' }}>
            <Search size={18} style={{ color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Job Title, Skills, or Keyword" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ background: 'none', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '0.95rem' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1', paddingLeft: '12px' }}>
            <MapPin size={18} style={{ color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="City, State, or Remote" 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              style={{ background: 'none', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '0.95rem' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px' }}>
            Search Jobs
          </button>
        </form>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          {user?.role === 'EMPLOYER' ? (
            <Link to="/employer-dashboard" className="btn btn-primary">
              <TrendingUp size={18} /> Post a Job Now
            </Link>
          ) : user?.role === 'ADMIN' ? (
            <Link to="/admin-dashboard" className="btn btn-primary">
              Admin Dashboard
            </Link>
          ) : (
            <>
              <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
              <Link to="/register?role=employer" className="btn btn-secondary">Post a Job (For Employers)</Link>
            </>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px', marginBottom: '60px' }}>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="gradient-bg" style={{ width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContext: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}>
            <Briefcase size={24} style={{ color: '#fff' }} />
          </div>
          <div>
            <h4 style={{ fontSize: '1.5rem' }}>12,000+</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Active Job Postings</p>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="gradient-bg" style={{ width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContext: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(168,85,247,0.3)' }}>
            <Users size={24} style={{ color: '#fff' }} />
          </div>
          <div>
            <h4 style={{ fontSize: '1.5rem' }}>5,000+</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Verified Employers</p>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="gradient-bg" style={{ width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContext: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(10,185,129,0.3)' }}>
            <Award size={24} style={{ color: '#fff' }} />
          </div>
          <div>
            <h4 style={{ fontSize: '1.5rem' }}>8,500+</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Successful Placements</p>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section style={{ marginBottom: '60px' }}>
        <h2 style={{ fontSize: '1.85rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          Explore Popular <span className="gradient-text">Categories</span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {categories.map((cat) => (
            <Link 
              key={cat.id} 
              to={`/jobs?category=${cat.id}`} 
              className="glass-panel card-hover-effect" 
              style={{ padding: '24px', textAlign: 'center', display: 'block' }}
            >
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '8px' }}>{cat.categoryName}</h3>
              <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '500' }}>Explore Jobs &rarr;</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Jobs Section */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.85rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            Latest <span className="gradient-text">Job Openings</span>
          </h2>
          <Link to="/jobs" style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.95rem' }}>
            View All Jobs &rarr;
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: 'var(--text-muted)' }}>Loading latest jobs...</p>
          </div>
        ) : latestJobs.length > 0 ? (
          <div className="grid-3">
            {latestJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No jobs found. Be the first to post a job!
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
