import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Building2, Search, RefreshCw, Edit2, X, Calendar, User, Phone, Check, ShieldAlert } from 'lucide-react';
import config from '../config';

function BusinessesPage({ token }) {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Editing Modal State
  const [editingBusiness, setEditingBusiness] = useState(null);
  const [editName, setEditName] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editIsActive, setEditIsActive] = useState(false);
  const [editSubEndDate, setEditSubEndDate] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState('');

  const fetchBusinesses = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${config.API_URL}/admin/businesses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setBusinesses(response.data.businesses);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch businesses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, [token]);

  const handleOpenEdit = (biz) => {
    setEditingBusiness(biz);
    setEditName(biz.name || '');
    setEditAddress(biz.address || '');
    setEditIsActive(biz.isActive === true);
    
    // Parse subscriptionEndDate for date-input value format (yyyy-MM-dd)
    if (biz.subscriptionEndDate) {
      const dateObj = new Date(biz.subscriptionEndDate._seconds ? biz.subscriptionEndDate._seconds * 1000 : biz.subscriptionEndDate);
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      setEditSubEndDate(`${year}-${month}-${day}`);
    } else {
      setEditSubEndDate('');
    }
    
    setSaveError('');
  };

  const handleCloseEdit = () => {
    setEditingBusiness(null);
  };

  // Automatically update active state when end date changes: if in future, set to true, else false.
  const handleDateChange = (dateVal) => {
    setEditSubEndDate(dateVal);
    if (dateVal) {
      const selected = new Date(dateVal);
      const today = new Date();
      // Reset hours for clean date-only comparison
      today.setHours(0,0,0,0);
      selected.setHours(0,0,0,0);
      setEditIsActive(selected >= today);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    setSaveError('');

    try {
      const payload = {
        name: editName,
        address: editAddress,
        isActive: editIsActive,
        subscriptionEndDate: editSubEndDate ? new Date(editSubEndDate).toISOString() : null
      };

      const response = await axios.put(`${config.API_URL}/admin/businesses/${editingBusiness.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        // Update local list
        setBusinesses(prev => prev.map(b => b.id === editingBusiness.id ? {
          ...b,
          ...response.data.business
        } : b));
        handleCloseEdit();
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update business settings');
    } finally {
      setSaveLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'No Subscription';
    const dateObj = new Date(timestamp._seconds ? timestamp._seconds * 1000 : timestamp);
    return dateObj.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const checkExpired = (biz) => {
    if (!biz.subscriptionEndDate) return true;
    const dateObj = new Date(biz.subscriptionEndDate._seconds ? biz.subscriptionEndDate._seconds * 1000 : biz.subscriptionEndDate);
    return dateObj < new Date();
  };

  const filteredBusinesses = businesses.filter(biz => {
    const query = searchQuery.toLowerCase();
    const nameMatch = biz.name?.toLowerCase().includes(query);
    const addressMatch = biz.address?.toLowerCase().includes(query);
    const ownerNameMatch = biz.owner?.name?.toLowerCase().includes(query);
    const ownerPhoneMatch = biz.owner?.phone?.toLowerCase().includes(query);
    return nameMatch || addressMatch || ownerNameMatch || ownerPhoneMatch;
  });

  const totalActive = businesses.filter(b => b.isActive && !checkExpired(b)).length;
  const totalExpiredOrInactive = businesses.length - totalActive;

  return (
    <div style={{ animation: 'fadeIn 0.25s ease' }}>
      {/* Top Banner Stats */}
      <div className="admin-metrics-grid">
        <div className="admin-metric-card">
          <div className="metric-icon-box blue">
            <Building2 size={22} />
          </div>
          <div className="metric-data">
            <span className="metric-value">{businesses.length}</span>
            <span className="metric-label">Total Businesses</span>
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="metric-icon-box green">
            <Check size={22} />
          </div>
          <div className="metric-data">
            <span className="metric-value">{totalActive}</span>
            <span className="metric-label">Active Subscriptions</span>
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="metric-icon-box red">
            <ShieldAlert size={22} />
          </div>
          <div className="metric-data">
            <span className="metric-value">{totalExpiredOrInactive}</span>
            <span className="metric-label">Expired / Inactive</span>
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
              placeholder="Search by store name, address, owner name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary" onClick={fetchBusinesses} disabled={loading}>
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
          ) : filteredBusinesses.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-title">No Stores Listed</span>
              <span className="empty-state-desc">No stores match the search query. Try typing another term.</span>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Store Details</th>
                  <th>Owner Details</th>
                  <th>Subscription Ending Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBusinesses.map((biz) => {
                  const isExpired = checkExpired(biz);
                  const isSubActive = biz.isActive && !isExpired;
                  
                  return (
                    <tr key={biz.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontWeight: 600, color: '#0f172a' }}>{biz.name}</span>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{biz.address || 'No address'}</span>
                        </div>
                      </td>
                      <td>
                        {biz.owner ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontSize: '0.82rem', fontWeight: 500, color: '#1f2937', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <User size={12} /> {biz.owner.name}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Phone size={11} /> {biz.owner.phone}
                            </span>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>Orphaned Business</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem' }}>
                          <Calendar size={13} style={{ color: '#64748b' }} />
                          <span style={{ fontWeight: 500 }}>{formatDate(biz.subscriptionEndDate)}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${isSubActive ? 'success' : isExpired ? 'danger' : 'warning'}`}>
                          {isSubActive ? 'Active' : isExpired ? 'Expired' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => handleOpenEdit(biz)}>
                          <Edit2 size={12} /> Edit Settings
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Edit Settings Modal */}
      {editingBusiness && (
        <div className="modal-overlay" onClick={handleCloseEdit}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Edit Business & Subscription</span>
              <button className="modal-close-btn" onClick={handleCloseEdit}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  
                  {saveError && (
                    <div className="alert-banner error">
                      <ShieldAlert size={14} />
                      <span>{saveError}</span>
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="bizName">Business Name</label>
                    <input
                      id="bizName"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="bizAddress">Address</label>
                    <textarea
                      id="bizAddress"
                      rows="3"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="subDate">Subscription End Date</label>
                      <input
                        id="subDate"
                        type="date"
                        value={editSubEndDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Subscription Status</label>
                      <div className="toggle-switch-container">
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            checked={editIsActive}
                            onChange={(e) => setEditIsActive(e.target.checked)}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: editIsActive ? '#10b981' : '#ef4444' }}>
                          {editIsActive ? 'Active (Allowed)' : 'Inactive (Suspended)'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.78rem', color: '#64748b' }}>
                    <strong>Note:</strong> Modifying the subscription end date to a future date will automatically activate the business access, while setting it in the past will suspend it.
                  </div>

                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseEdit} disabled={saveLoading}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saveLoading}>
                  {saveLoading ? 'Saving changes...' : 'Save Settings'}
                </button>
              </div>
            </form>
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
      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Loading Stores...</span>
    </div>
  );
}

export default BusinessesPage;
