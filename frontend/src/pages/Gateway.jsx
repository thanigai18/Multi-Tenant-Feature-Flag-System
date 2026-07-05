import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Building2, User } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import Navbar from '../components/Navbar';

export default function Gateway() {
  useEffect(() => {
    document.body.className = '';
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      
      <div className="app-container" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1
      }}>
        <div style={{ alignSelf: 'flex-end', marginBottom: '20px' }}>
          <ThemeToggle />
        </div>

        <div className="panel-card" style={{
          maxWidth: '600px',
          width: '100%',
          textAlign: 'center',
          padding: '50px 40px',
          animation: 'fadeIn 0.8s ease-out',
          margin: '0 auto'
        }}>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 800,
            background: 'var(--accent-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px'
          }}>
            Multi-Tenant Feature Flag Control Panel
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '40px' }}>
            Select your interface to proceed
          </p>

          <div style={{ display: 'grid', gridGap: '20px' }}>
            <Link to="/superadmin" className="btn" style={{
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.2) 0%, rgba(244, 63, 94, 0.2) 100%)',
              borderColor: 'rgba(236, 72, 153, 0.3)',
              border: '1px solid rgba(236, 72, 153, 0.3)',
              boxShadow: 'none',
              color: 'white',
              textDecoration: 'none'
            }}>
              <Shield size={20} />
              <span>🛡️ Super Admin Portal</span>
            </Link>

            <Link to="/admin" className="btn" style={{
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)',
              borderColor: 'rgba(56, 189, 248, 0.3)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              boxShadow: 'none',
              color: 'white',
              textDecoration: 'none'
            }}>
              <Building2 size={20} />
              <span>🏢 Organization Admin Portal</span>
            </Link>

            <Link to="/user" className="btn" style={{
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
              borderColor: 'rgba(168, 85, 247, 0.3)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              boxShadow: 'none',
              color: 'white',
              textDecoration: 'none'
            }}>
              <User size={20} />
              <span>👤 End User Flag Checker</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
