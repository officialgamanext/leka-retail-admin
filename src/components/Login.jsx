import React, { useState } from 'react';
import axios from 'axios';
import { Lock, Mail, ShieldAlert, Loader2, KeyRound } from 'lucide-react';
import config from '../config';

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${config.API_URL}/admin/auth/login`, {
        email: email.trim(),
        password
      });

      if (response.data.success) {
        setSuccess('Authentication successful! Loading dashboard...');
        setTimeout(() => {
          onLoginSuccess(response.data.token, response.data.user);
        }, 1000);
      } else {
        setError(response.data.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials or backend server status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-canvas">
      <div className="auth-page-card">
        {/* Left Panel - Branding */}
        <div className="auth-left-panel">
          <div className="auth-brand">
            <div className="brand-icon-box">
              <KeyRound size={26} strokeWidth={2.5} />
            </div>
            <h1 className="brand-title">LEKA ADMIN</h1>
            <p className="brand-subtitle">Control Center & Subscriptions</p>
            <div className="brand-divider"></div>
            <p className="brand-desc">
              Manage registered users, review business profiles, and adjust client subscription parameters.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.75rem', color: '#6b7280' }}>
              <Lock size={14} style={{ color: '#2563eb' }} />
              <span>Admin Session is encrypted & audited</span>
            </div>
          </div>
        </div>

        {/* Right Panel - Inputs */}
        <div className="auth-right-panel">
          <div className="login-form-wrapper">
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 600, color: '#0f172a' }}>Welcome Admin</h2>
              <p style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '4px' }}>Enter credentials to access administrative tools</p>
            </div>

            {error && (
              <div className="alert-banner error">
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="alert-banner success">
                <Loader2 className="animate-spin" size={16} style={{ animation: 'spin 1s linear infinite' }} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div className="form-group">
                <label htmlFor="email">Administrator Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    id="email"
                    type="email"
                    placeholder="admin@leka.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    style={{ paddingLeft: '38px' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    style={{ paddingLeft: '38px' }}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '8px' }} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} style={{ animation: 'spin 1s linear infinite' }} /> Authenticating...
                  </>
                ) : (
                  'Access Dashboard'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
      
      {/* Dynamic spinning animation helper */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1.2s linear infinite;
        }
      `}</style>
    </div>
  );
}

export default Login;
