import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Search, RefreshCw, Eye, X, Building2, Calendar, Phone, ShieldAlert, BadgeInfo } from 'lucide-react';
import config from '../config';

function UsersPage({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [userBusinesses, setUserBusinesses] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${config.API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleOpenPreview = async (user) => {
    setSelectedUser(user);
    setModalLoading(true);
    setModalError('');
    setUserBusinesses([]);

    try {
      const response = await axios.get(`${config.API_URL}/admin/users/${user.id}/businesses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setUserBusinesses(response.data.businesses);
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to load businesses for this user');
    } finally {
      setModalLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedUser(null);
    setUserBusinesses([]);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    // If Firestore Timestamp
    if (timestamp._seconds) {
      return new Date(timestamp._seconds * 1000).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredUsers = users.filter(user => {
    const query = searchQuery.toLowerCase();
    const nameMatch = user.name?.toLowerCase().includes(query);
    const phoneMatch = user.phone?.toLowerCase().includes(query);
    const idMatch = user.id?.toLowerCase().includes(query);
    return nameMatch || phoneMatch || idMatch;
  });

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      {/* Top Banner Stats */}
      <div className="admin-metrics-grid">
        <div className="admin-metric-card">
          <div className="metric-icon-box blue">
            <Users size={22} />
          </div>
          <div className="metric-data">
            <span className="metric-value">{users.length}</span>
            <span className="metric-label">Registered Accounts</span>
          </div>
        </div>
        
        <div className="admin-metric-card">
          <div className="metric-icon-box green">
            <Building2 size={22} />
          </div>
          <div className="metric-data">
            <span className="metric-value">
              {users.reduce((acc, user) => acc + (user.businessCount || 0), 0)}
            </span>
            <span className="metric-label">Total Businesses Created</span>
          </div>
        </div>
      </div>

      {/* Main Panel */}
      <div className="data-panel">
        <div className="data-panel-header">
          <div className="search-input-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by name, phone or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary" onClick={fetchUsers} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh Data
          </button>
        </div>

        {error && (
          <div className="alert-banner error" style={{ margin: '16px' }}>
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="table-responsive">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '48px', color: '#64748b' }}>
              <LoaderIcon />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-title">No Users Found</span>
              <span className="empty-state-desc">Try modifying your search filter or add new users in the main app.</span>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User Details</th>
                  <th>User ID</th>
                  <th>Registered On</th>
                  <th>Businesses Added</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{user.name || 'Leka User'}</span>
                        <span style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Phone size={11} /> {user.phone || 'No phone'}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{user.id}</td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <span className={`badge ${user.businessCount > 0 ? 'success' : 'warning'}`}>
                        {user.businessCount} {user.businessCount === 1 ? 'business' : 'businesses'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => handleOpenPreview(user)}>
                        <Eye size={12} /> Preview Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* User Details Preview Modal */}
      {selectedUser && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">User Account Details</span>
              <button className="modal-close-btn" onClick={handleCloseModal}>
                <X size={18} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="user-preview-grid">
                
                {/* User Summary Box */}
                <div className="info-section">
                  <div className="info-section-title">Owner Information</div>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">Full Name</span>
                      <span className="info-value">{selectedUser.name || 'Leka User'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Mobile Number</span>
                      <span className="info-value">{selectedUser.phone || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">User unique ID</span>
                      <span className="info-value" style={{ fontFamily: 'monospace' }}>{selectedUser.id}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Registration Date</span>
                      <span className="info-value">{formatDate(selectedUser.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Businesses Title */}
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600, color: '#1f2937', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Building2 size={16} style={{ color: '#2563eb' }} />
                    Owned Businesses ({userBusinesses.length})
                  </h4>

                  {modalLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '24px' }}>
                      <LoaderIcon />
                    </div>
                  ) : modalError ? (
                    <div className="alert-banner error">
                      <ShieldAlert size={14} />
                      <span>{modalError}</span>
                    </div>
                  ) : userBusinesses.length === 0 ? (
                    <div style={{ background: '#f8fafc', border: '1px dashed #e2e8f0', borderRadius: '8px', padding: '24px', textAlign: 'center', color: '#64748b' }}>
                      <BadgeInfo size={24} style={{ color: '#94a3b8', marginBottom: '8px' }} />
                      <p style={{ fontSize: '0.82rem' }}>No businesses added under this account yet.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                      {userBusinesses.map(biz => {
                        const isExpired = biz.subscriptionEndDate ? new Date(biz.subscriptionEndDate._seconds ? biz.subscriptionEndDate._seconds * 1000 : biz.subscriptionEndDate) < new Date() : true;
                        return (
                          <div key={biz.id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: '8px', transition: 'box-shadow 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <h5 style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}>{biz.name}</h5>
                              <span className={`badge ${biz.isActive && !isExpired ? 'success' : 'danger'}`}>
                                {biz.isActive && !isExpired ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{biz.address || 'No address'}</p>
                            <div style={{ marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifySpace: 'between', fontSize: '0.72rem', color: '#64748b', gap: '4px' }}>
                              <Calendar size={12} />
                              <span>Ends: {formatDate(biz.subscriptionEndDate)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseModal}>Close Details</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LoaderIcon() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <RefreshCw size={24} className="animate-spin" style={{ animation: 'spin 1s linear infinite', color: '#2563eb' }} />
      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Loading Users...</span>
    </div>
  );
}

export default UsersPage;
