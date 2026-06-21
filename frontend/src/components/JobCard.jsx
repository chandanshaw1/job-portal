import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, DollarSign, Briefcase, Calendar } from 'lucide-react';

const JobCard = ({ job }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="glass-panel card-hover-effect" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <span className="badge badge-primary">{job.categoryName}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <Calendar size={12} />
            <span>{formatDate(job.createdDate)}</span>
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', marginBottom: '6px', color: 'var(--text-main)' }}>{job.title}</h3>
        <p style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.95rem', marginBottom: '16px' }}>{job.companyName}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-medium)' }}>
            <MapPin size={14} style={{ color: 'var(--text-muted)' }} />
            <span>{job.location || 'Remote'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-medium)' }}>
            <DollarSign size={14} style={{ color: 'var(--text-muted)' }} />
            <span>{job.salary || 'Negotiable'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-medium)' }}>
            <Briefcase size={14} style={{ color: 'var(--text-muted)' }} />
            <span>{job.experience || 'Not Specified'} Required</span>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Posted by {job.companyName}</span>
        <Link to={`/jobs/${job.id}`} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
