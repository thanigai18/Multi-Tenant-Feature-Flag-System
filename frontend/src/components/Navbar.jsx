import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { LogOut, KeyRound } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      width: '100%',
      padding: '16px 32px',
      background: 'rgba(31, 41, 55, 0.25)',
      borderBottom: '1px solid var(--border-color)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '10px'
    }}>
      <Link to="/" style={{
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <KeyRound size={22} style={{ color: 'var(--accent-color)' }} />
        <span style={{
          fontSize: '1.25rem',
          fontWeight: 800,
          background: 'var(--accent-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '0.03em'
        }}>
          Feature Flag Management
        </span>
      </Link>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.9rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{user.email}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {user.role === 'SUPER_ADMIN' ? 'Platform Operator' : `Tenant: ${user.orgSlug}`}
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#f87171',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.85rem',
              transition: 'all 0.2s'
            }}
            title="Log Out"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </nav>
  );
}
