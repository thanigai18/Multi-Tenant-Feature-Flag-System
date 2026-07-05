import React, { useState, useEffect } from 'react';
import flagService from '../services/flagService';
import Navbar from '../components/Navbar';
import ThemeToggle from '../components/ThemeToggle';
import { Search, HelpCircle, AlertTriangle, Loader } from 'lucide-react';

export default function UserChecker() {
  const [orgSlug, setOrgSlug] = useState('');
  const [featureKey, setFeatureKey] = useState('');
  const [result, setResult] = useState(null); // { key, enabled } | { error, is404 } | null
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.body.classList.remove('theme-super', 'theme-admin');
    document.body.classList.add('theme-user');
  }, []);

  const handleCheck = async (e) => {
    if (e) e.preventDefault();
    if (!orgSlug || !featureKey) return;

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const data = await flagService.check(orgSlug, featureKey);
      setResult(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setResult({ is404: true, error: err.response.data?.error || 'Feature flag not found' });
      } else {
        setError(err.response?.data?.error || 'Failed to check feature flag status');
      }
    } finally {
      setLoading(false);
    }
  };

  const selectHelper = async (org, key) => {
    setOrgSlug(org);
    setFeatureKey(key);
    setError('');
    setResult(null);
    setLoading(true);
    
    try {
      const data = await flagService.check(org, key);
      setResult(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setResult({ is404: true, error: err.response.data?.error || 'Not found' });
      } else {
        setError(err.response?.data?.error || 'Failed to check');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      
      <div className="app-container" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Toggle Theme specifically under the Navbar section in the top right */}
        <div style={{ alignSelf: 'flex-end', marginBottom: '20px' }}>
          <ThemeToggle />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridGap: '40px', marginBottom: '40px' }}>
          <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ marginBottom: '24px' }}>Evaluate Feature Flag</h3>
              <form onSubmit={handleCheck}>
                <div className="form-group">
                  <label>TENANT ORGANIZATION SLUG</label>
                  <input
                    type="text"
                    value={orgSlug}
                    onChange={(e) => setOrgSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''))}
                    placeholder="e.g. acme-corp"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>FEATURE FLAG KEY</label>
                  <input
                    type="text"
                    value={featureKey}
                    onChange={(e) => setFeatureKey(e.target.value.replace(/\s+/g, ''))}
                    placeholder="e.g. new_checkout"
                    required
                />
                </div>
                <button type="submit" className="btn" disabled={loading} style={{ marginTop: '10px' }}>
                  <Search size={18} />
                  <span>{loading ? 'Evaluating...' : 'Query Flag Status'}</span>
                </button>
              </form>
            </div>

            {error && <div className="toast toast-error" style={{ marginTop: '20px' }}>{error}</div>}
          </div>

          <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', textAlign: 'center', position: 'relative' }}>
            {loading ? (
              <div style={{ color: 'var(--text-muted)' }}>
                <Loader size={36} style={{ animation: 'spin 1.5s linear infinite', margin: '0 auto 16px auto', color: 'var(--accent-color)' }} />
                <div style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 10 }}>Checking feature gate...</div>
                <p style={{ fontSize: '0.9rem' }}>Resolving slug namespace & evaluated state</p>
              </div>
            ) : result ? (
              result.is404 ? (
                <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                  <div style={{
                    padding: '24px 30px',
                    borderRadius: '20px',
                    fontSize: '1.3rem',
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    marginBottom: '20px',
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '2px solid var(--error-color)',
                    color: 'var(--error-color)',
                    boxShadow: '0 0 30px rgba(239, 68, 68, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    justifyContent: 'center'
                  }}>
                    <AlertTriangle size={24} />
                    <span>404 - NOT FOUND</span>
                  </div>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Flag Error</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '350px' }}>
                    {result.error}
                  </p>
                </div>
              ) : (
                <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                  <div className={result.enabled ? 'status-enabled' : 'status-disabled'} style={{
                    padding: '24px 48px',
                    borderRadius: '20px',
                    fontSize: '2rem',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    marginBottom: '20px',
                    transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    background: result.enabled ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.05)',
                    border: result.enabled ? '2px solid #10b981' : '2px solid #ef4444',
                    color: result.enabled ? '#10b981' : '#ef4444',
                    boxShadow: result.enabled ? '0 0 30px rgba(16, 185, 129, 0.2)' : '0 0 30px rgba(239, 68, 68, 0.1)',
                    textShadow: result.enabled ? '0 0 10px rgba(16, 185, 129, 0.3)' : '0 0 10px rgba(239, 68, 68, 0.1)'
                  }}>
                    {result.enabled ? 'ENABLED' : 'DISABLED'}
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '6px' }}>{result.feature_key}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Tenant organization: <strong style={{ color: 'var(--text-main)' }}>{orgSlug}</strong>
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '16px', opacity: 0.8 }}>
                    {result.enabled 
                      ? 'The client should enable this code branch and make the feature visible.' 
                      : 'The client should hide or disable this feature flow.'}
                  </p>
                </div>
              )
            ) : (
              <div>
                <div style={{
                  padding: '24px 48px',
                  borderRadius: '20px',
                  fontSize: '1.8rem',
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  marginBottom: '20px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '2px dashed var(--border-color)',
                  color: 'var(--text-muted)'
                }}>
                  AWAITING
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '350px' }}>
                  Enter a tenant slug and feature key, or select an example below to view the feature gate status.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="panel-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HelpCircle size={20} style={{ color: 'var(--accent-color)' }} />
            <span>Quick Testing Examples (Click to query)</span>
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gridGap: '20px', marginTop: '20px' }}>
            <div className="helper-card" onClick={() => selectHelper('acme-corp', 'new_checkout')} style={{
              background: 'var(--card-sub-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '20px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}>
              <h4 style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '10px' }}>Acme Corp (acme-corp)</h4>
              <div style={{ display: 'flex', justifyStyle: 'space-between', fontSize: '0.85rem', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <span style={{ fontFamily: 'monospace' }}>new_checkout</span>
                <strong style={{ color: '#10b981' }}>ON</strong>
              </div>
              <div style={{ display: 'flex', justifyStyle: 'space-between', fontSize: '0.85rem', padding: '6px 0' }}>
                <span style={{ fontFamily: 'monospace' }}>beta_dashboard</span>
                <strong style={{ color: '#ef4444' }}>OFF</strong>
              </div>
            </div>

            <div className="helper-card" onClick={() => selectHelper('globex', 'premium_branding')} style={{
              background: 'var(--card-sub-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '20px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}>
              <h4 style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '10px' }}>Globex (globex)</h4>
              <div style={{ display: 'flex', justifyStyle: 'space-between', fontSize: '0.85rem', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <span style={{ fontFamily: 'monospace' }}>premium_branding</span>
                <strong style={{ color: '#10b981' }}>ON</strong>
              </div>
              <div style={{ display: 'flex', justifyStyle: 'space-between', fontSize: '0.85rem', padding: '6px 0' }}>
                <span style={{ fontFamily: 'monospace' }}>new_checkout</span>
                <strong style={{ color: '#ef4444' }}>OFF</strong>
              </div>
            </div>

            <div className="helper-card" onClick={() => selectHelper('acme-corp', 'non_existent_flag')} style={{
              background: 'var(--card-sub-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '20px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}>
              <h4 style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '10px' }}>Unknown Flag Test</h4>
              <div style={{ display: 'flex', justifyStyle: 'space-between', fontSize: '0.85rem', padding: '6px 0' }}>
                <span style={{ fontFamily: 'monospace' }}>non_existent_flag</span>
                <strong style={{ color: 'var(--error-color)' }}>404 Not Found</strong>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                Querying non-existent flags now throws a 404 response instead of defaulting to OFF.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
