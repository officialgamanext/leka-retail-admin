import React, { useState } from 'react';
import { Users, Building2, LogOut, KeyRound } from 'lucide-react';
import UsersPage from './UsersPage';
import BusinessesPage from './BusinessesPage';

function Dashboard({ user, token, onLogout }) {
  const [activeTab, setActiveTab] = useState('users');

  const getInitials = (email) => {
    if (!email) return 'AD';
    return email.slice(0, 2).toUpperCase();
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'users':
        return 'Users & Accounts Directory';
      case 'businesses':
        return 'Business & Subscription Registry';
      default:
        return 'Admin Dashboard';
    }
  };

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="sidebar-brand-icon">
              <KeyRound size={20} />
            </div>
            <span className="sidebar-brand-title">Leka Admin</span>
          </div>

          <nav className="sidebar-nav">
            <button
              className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <Users size={18} />
              <span>Users Management</span>
            </button>

            <button
              className={`nav-item ${activeTab === 'businesses' ? 'active' : ''}`}
              onClick={() => setActiveTab('businesses')}
            >
              <Building2 size={18} />
              <span>Business Settings</span>
            </button>
          </nav>
        </div>

        {/* Footer Sidebar info */}
        <div className="sidebar-footer">
          <div className="user-profile-badge">
            <div className="profile-initials">{getInitials(user?.email)}</div>
            <div className="profile-details">
              <span className="profile-name" title={user?.email || 'admin@leka.com'}>
                {user?.email || 'Administrator'}
              </span>
              <span className="profile-role">Leka Admin</span>
            </div>
          </div>

          <button
            className="btn btn-secondary"
            onClick={onLogout}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Viewport */}
      <main className="admin-main-panel">
        <header className="admin-header">
          <h2 className="admin-header-title">{getHeaderTitle()}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500, textAlign: 'right' }}>
              <div>System Active</div>
              <div style={{ color: '#0f172a', fontWeight: 600 }}>
                {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content-viewport">
          {activeTab === 'users' && <UsersPage token={token} />}
          {activeTab === 'businesses' && <BusinessesPage token={token} />}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
