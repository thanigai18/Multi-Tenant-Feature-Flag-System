import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import Navbar from '../components/Navbar';
import ThemeToggle from '../components/ThemeToggle';
import { Plus, RefreshCw, LogIn, Trash2 } from 'lucide-react';

export default function SuperAdmin() {
  const { role, superLogin, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const [orgSlug, setOrgSlug] = useState('');
  const [organizations, setOrganizations] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.remove('theme-admin', 'theme-user');
    document.body.classList.add('theme-super');
    
    if (role === 'SUPER_ADMIN') {
      fetchOrganizations();
    }
  }, [role]);

  const handleNameChange = (e) => {
    const name = e.target.value;
    setOrgName(name);
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    setOrgSlug(slug);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await superLogin(email, password);
      setSuccess('Super Admin logged in successfully!');
      setError('');
    } catch (err) {
      console.error('Super Admin Login error details:', err);
      setError(err.response?.data?.error || 'Login failed');
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    setError('');
    try {
      const res = await api.get('/organizations');
      setOrganizations(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
      }
      setError(err.response?.data?.error || 'Failed to fetch organizations');
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!orgName || !orgSlug) {
      setError('Organization Name and Slug are required');
      return;
    }

    try {
      const res = await api.post('/organizations', { name: orgName, slug: orgSlug });
      setSuccess(`Organization '${res.data.name}' created successfully!`);
      setOrgName('');
      setOrgSlug('');
      fetchOrganizations();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create organization');
    }
  };

  const handleDeleteOrg = async (orgId) => {
    if (!confirm('Are you sure you want to delete this organization? This will delete all users and feature flags associated with it.')) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/organizations/${orgId}`);
      setSuccess('Organization deleted successfully');
      setOrganizations(prev => prev.filter(org => org.id !== orgId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete organization');
    }
  };

  if (role !== 'SUPER_ADMIN') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '20px' }}>
          <div className="panel-card" style={{ maxWidth: '440px', width: '100%', textAlign: 'center', animation: 'slideUp 0.5s ease-out', margin: '0 auto' }}>
            <div style={{ display: 'inline-flex', padding: '8px 16px', background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.2)', borderRadius: '100px', color: 'var(--accent-color)', fontWeight: 600, fontSize: '0.85rem', marginBottom: '24px', letterSpacing: '0.05em' }}>
              SYSTEM PLATFORM
            </div>
            <h2>Super Admin Portal</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '0.95rem' }}>
              Log in to manage tenants and infrastructure
            </p>

            {error && <div className="toast toast-error">{error}</div>}
            
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>EMAIL</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="super@platform.com"
                  required
                />
              </div>
              <div className="form-group">
                <label>PASSWORD</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </div>
              <button type="submit" className="btn" disabled={loading} style={{ marginTop: '10px' }}>
                <LogIn size={18} />
                <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              </button>
            </form>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center' }}>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      
      <div className="app-container" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Toggle Theme specifically under the Navbar section in the top right */}
        <div style={{ alignSelf: 'flex-end', marginBottom: '20px' }}>
          <ThemeToggle />
        </div>

        {error && <div className="toast toast-error" style={{ marginBottom: 30 }}>{error}</div>}
        {success && <div className="toast toast-success" style={{ marginBottom: 30 }}>{success}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gridGap: '40px', alignItems: 'start' }}>
          <div className="panel-card">
            <h3>Create Tenant Organization</h3>
            <form onSubmit={handleCreateOrg}>
              <div className="form-group">
                <label>COMPANY / ORG NAME</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={handleNameChange}
                  placeholder="e.g. Acme Corp"
                  required
                />
              </div>
              <div className="form-group">
                <label>LOOKUP SLUG (Auto-generated)</label>
                <input
                  type="text"
                  value={orgSlug}
                  onChange={(e) => setOrgSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''))}
                  placeholder="e.g. acme-corp"
                  required
                />
              </div>
              <button type="submit" className="btn" style={{ marginTop: '10px' }}>
                <Plus size={18} />
                <span>Create Tenant</span>
              </button>
            </form>
          </div>

          <div className="panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0, border: 'none', padding: 0 }}>Registered Organizations ({organizations.length})</h3>
              <button onClick={fetchOrganizations} className="btn btn-secondary" style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', display: 'flex', gap: '4px' }}>
                <RefreshCw size={12} />
                <span>Refresh</span>
              </button>
            </div>
            
            <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '4px' }}>
              {organizations.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
                  No organizations found. Create one to begin.
                </div>
              ) : (
                organizations.map((org) => (
                  <div key={org.id} style={{
                    background: 'var(--card-sub-bg)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '20px',
                    marginBottom: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.3s ease'
                  }}>
                    <div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>{org.name}</h4>
                      <span style={{
                        fontFamily: 'monospace',
                        color: 'var(--accent-color)',
                        fontSize: '0.8rem',
                        background: 'rgba(236, 72, 153, 0.1)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        display: 'inline-block',
                        marginBottom: '8px'
                      }}>
                        {org.slug}
                      </span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        ID: {org.id}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <div>Created:</div>
                        <div style={{ fontWeight: 500, color: 'var(--text-main)', marginTop: '2px' }}>
                          {new Date(org.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteOrg(org.id)}
                        className="btn btn-danger"
                        style={{ width: 'auto', padding: '8px 12px', borderRadius: '8px', fontSize: '0.8rem' }}
                        title="Delete Organization"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
