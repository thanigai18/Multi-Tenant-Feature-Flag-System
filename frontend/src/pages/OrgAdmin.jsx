import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import flagService from '../services/flagService';
import Navbar from '../components/Navbar';
import ThemeToggle from '../components/ThemeToggle';
import { Building2, Plus, Trash2, LogIn, UserPlus } from 'lucide-react';

export default function OrgAdmin() {
  const { user, role, orgSlug, login, signup, logout } = useAuth();
  
  const [tab, setTab] = useState('login'); // login | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgSlugInput, setOrgSlugInput] = useState('');
  
  // Feature flag form state
  const [flagKey, setFlagKey] = useState('');
  const [flagDesc, setFlagDesc] = useState('');
  const [flagEnabled, setFlagEnabled] = useState(false);

  const [flags, setFlags] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.remove('theme-super', 'theme-user');
    document.body.classList.add('theme-admin');

    if (role === 'ORG_ADMIN') {
      fetchFlags();
    }
  }, [role]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const cleanSlug = orgSlugInput.toLowerCase().replace(/[^a-z0-9-_]/g, '');
      if (tab === 'login') {
        await login(email, password, cleanSlug);
        setSuccess('Logged in successfully!');
      } else {
        await signup(email, password, cleanSlug);
        setSuccess('Account registered successfully!');
      }
      setEmail('');
      setPassword('');
      setOrgSlugInput('');
    } catch (err) {
      console.error('Org Admin Auth error details:', err);
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchFlags = async () => {
    setError('');
    try {
      const data = await flagService.list();
      setFlags(data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
      }
      setError(err.response?.data?.error || 'Failed to fetch feature flags');
    }
  };

  const handleCreateFlag = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!flagKey) {
      setError('Feature key is required');
      return;
    }

    try {
      const data = await flagService.create(
        flagKey.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
        flagDesc,
        flagEnabled
      );
      setSuccess(`Feature flag '${data.featureKey}' created/restored!`);
      setFlagKey('');
      setFlagDesc('');
      setFlagEnabled(false);
      fetchFlags();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create feature flag');
    }
  };

  const handleToggleFlag = async (flagId, currentStatus) => {
    setError('');
    // Optimistic UI toggle
    setFlags(prev => prev.map(f => f.id === flagId ? { ...f, isEnabled: !currentStatus } : f));

    try {
      const data = await flagService.update(flagId, { isEnabled: !currentStatus });
      // Sync with response
      setFlags(prev => prev.map(f => f.id === flagId ? data : f));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update flag');
      // Rollback
      setFlags(prev => prev.map(f => f.id === flagId ? { ...f, isEnabled: currentStatus } : f));
    }
  };

  const handleDeleteFlag = async (flagId) => {
    if (!confirm('Are you sure you want to delete this feature flag? (Note: It will be soft-deleted in the database).')) return;
    setError('');

    try {
      await flagService.delete(flagId);
      setSuccess('Feature flag soft-deleted successfully');
      setFlags(prev => prev.filter(f => f.id !== flagId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete flag');
    }
  };

  if (role !== 'ORG_ADMIN') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '20px' }}>
          <div className="panel-card" style={{ maxWidth: '460px', width: '100%', animation: 'slideUp 0.5s ease-out', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <span style={{ display: 'inline-flex', padding: '8px 16px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '100px', color: 'var(--accent-color)', fontWeight: 600, fontSize: '0.85rem', letterSpacing: '0.05em' }}>
                PORTAL ADMIN
              </span>
            </div>

            <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '24px' }}>
              <div
                style={{ flex: 1, padding: '12px', textAlign: 'center', fontWeight: 600, color: tab === 'login' ? 'var(--accent-color)' : 'var(--text-muted)', borderBottom: tab === 'login' ? '2px solid var(--accent-color)' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.3s' }}
                onClick={() => { setTab('login'); setError(''); setSuccess(''); }}
              >
                Log In
              </div>
              <div
                style={{ flex: 1, padding: '12px', textAlign: 'center', fontWeight: 600, color: tab === 'signup' ? 'var(--accent-color)' : 'var(--text-muted)', borderBottom: tab === 'signup' ? '2px solid var(--accent-color)' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.3s' }}
                onClick={() => { setTab('signup'); setError(''); setSuccess(''); }}
              >
                Register
              </div>
            </div>

            <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>{tab === 'login' ? 'Org Admin Login' : 'Register Org Admin'}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '30px' }}>
              {tab === 'login' 
                ? 'Manage your organization\'s feature flags' 
                : 'Create an administrator account under your tenant slug'}
            </p>

            {error && <div className="toast toast-error">{error}</div>}
            {success && <div className="toast toast-success">{success}</div>}

            <form onSubmit={handleAuth}>
              <div className="form-group">
                <label>ORGANIZATION SLUG</label>
                <input
                  type="text"
                  value={orgSlugInput}
                  onChange={(e) => setOrgSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''))}
                  placeholder="e.g. acme-corp"
                  required
                />
              </div>
              <div className="form-group">
                <label>EMAIL ADDRESS</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@acme.com"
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
                {tab === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
                <span>{loading ? 'Processing...' : tab === 'login' ? 'Log In' : 'Create Account'}</span>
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
            <h3>Create Feature Flag</h3>
            <form onSubmit={handleCreateFlag}>
              <div className="form-group">
                <label>FEATURE FLAG KEY</label>
                <input
                  type="text"
                  value={flagKey}
                  onChange={(e) => setFlagKey(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                  placeholder="e.g. beta_editor"
                  required
                />
              </div>
              <div className="form-group">
                <label>DESCRIPTION (Optional)</label>
                <textarea
                  value={flagDesc}
                  onChange={(e) => setFlagDesc(e.target.value)}
                  placeholder="What is this feature flag guarding?"
                  rows="3"
                />
              </div>
              <div className="form-checkbox-group">
                <input
                  type="checkbox"
                  id="isEnabledCheck"
                  checked={flagEnabled}
                  onChange={(e) => setFlagEnabled(e.target.checked)}
                />
                <label htmlFor="isEnabledCheck" style={{ margin: 0, cursor: 'pointer', fontSize: '0.9rem' }}>
                  Enable flag immediately
                </label>
              </div>
              <button type="submit" className="btn">
                <Plus size={18} />
                <span>Add Feature Flag</span>
              </button>
            </form>
          </div>

          <div className="panel-card">
            <h3>Active Feature Flags ({flags.length})</h3>
            <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '4px' }}>
              {flags.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
                  No active feature flags registered for your organization. Create one to begin.
                </div>
              ) : (
                flags.map((flag) => (
                  <div key={flag.id} style={{
                    background: 'var(--card-sub-bg)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '24px',
                    marginBottom: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{ flex: 1, paddingRight: '20px' }}>
                      <div style={{ fontFamily: 'monospace', color: 'var(--accent-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>
                        {flag.featureKey}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '12px' }}>
                        {flag.description || 'No description provided.'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', opacity: 0.8 }}>
                        ID: <span style={{ fontFamily: 'monospace' }}>{flag.id}</span> | Updated: {new Date(flag.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={flag.isEnabled}
                          onChange={() => handleToggleFlag(flag.id, flag.isEnabled)}
                        />
                        <span className="slider"></span>
                      </label>
                      
                      <button
                        onClick={() => handleDeleteFlag(flag.id)}
                        className="btn btn-danger"
                        style={{ width: 'auto', padding: '8px 12px', borderRadius: '8px', fontSize: '0.8rem' }}
                        title="Delete (Soft Delete)"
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
