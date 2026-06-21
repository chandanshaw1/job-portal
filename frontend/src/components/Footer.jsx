import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer animate-fade-in">
      <div className="footer-grid">
        <div className="footer-col">
          <div className="nav-logo" style={{ marginBottom: '16px' }}>
            <Briefcase style={{ color: 'var(--primary)' }} size={24} />
            <span>Career<span className="gradient-text">Hive</span></span>
          </div>
          <p style={{ maxWidth: '300px' }}>
            CareerHive is the leading job portal connecting top technical talents with world-class employers. Streamline your hiring process today.
          </p>
        </div>
        <div className="footer-col">
          <h4>For Candidates</h4>
          <ul className="footer-links">
            <li><Link to="/jobs">Browse Jobs</Link></li>
            <li><Link to="/seeker-dashboard">My Applications</Link></li>
            <li><Link to="/seeker-dashboard">Manage Profile</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>For Employers</h4>
          <ul className="footer-links">
            <li><Link to="/employer-dashboard">Post a Job</Link></li>
            <li><Link to="/employer-dashboard">View Applicants</Link></li>
            <li><Link to="/register">Create Employer Account</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Contact & Info</h4>
          <ul className="footer-links">
            <li style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Support: support@careerhive.com</li>
            <li style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Phone: +1 (555) 019-9000</li>
            <li><a href="#">Privacy Policy</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} CareerHive Inc. Built with React JS & Spring Boot. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
