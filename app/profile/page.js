'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext.js';
import styles from './page.module.css';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('info'); // info, addresses, orders
  
  // Profile update state
  const [profileName, setProfileName] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Address modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // add, edit
  const [editingAddressId, setEditingAddressId] = useState('');
  
  // Address form states
  const [tag, setTag] = useState('Home');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState('');

  // Sync profile name with user context
  useEffect(() => {
    if (user) {
      Promise.resolve().then(() => {
        setProfileName(user.name || '');
      });
    }
  }, [user]);

  // Protect route (fallback if middleware fails)
  useEffect(() => {
    // If not logged in after check, redirect to home
    if (!user && typeof window !== 'undefined') {
      // Small timeout to wait for loading state
      const timeout = setTimeout(() => {
        if (!user) router.push('/');
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [user, router]);

  if (!user) {
    return (
      <div className="container" style={{ padding: '8rem 0', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Checking authorization session...</div>
      </div>
    );
  }

  // Handle Profile Update
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setProfileLoading(true);

    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateProfile',
          name: profileName
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');

      setProfileSuccess('Profile display name updated successfully!');
      await refreshUser();
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Open Address Modal
  const openAddressModal = (mode, addr = null) => {
    setModalMode(mode);
    setAddressError('');
    if (mode === 'add') {
      setEditingAddressId('');
      setTag('Home');
      setStreet('');
      setCity('');
      setState('Maharashtra');
      setPostalCode('');
      setIsDefault(!user.addresses || user.addresses.length === 0); // Default if first address
    } else if (mode === 'edit' && addr) {
      setEditingAddressId(addr.id);
      setTag(addr.tag);
      setStreet(addr.street);
      setCity(addr.city);
      setState(addr.state);
      setPostalCode(addr.postalCode);
      setIsDefault(addr.isDefault);
    }
    setIsModalOpen(true);
  };

  // Handle Address Submit
  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setAddressError('');
    setAddressLoading(true);

    const payload = {
      action: modalMode === 'add' ? 'addAddress' : 'editAddress',
      addressId: editingAddressId || undefined,
      address: {
        tag,
        street,
        city,
        state,
        postalCode,
        isDefault
      }
    };

    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Address operation failed');

      setIsModalOpen(false);
      await refreshUser();
    } catch (err) {
      setAddressError(err.message);
    } finally {
      setAddressLoading(false);
    }
  };

  // Handle Delete Address
  const handleDeleteAddress = async (id) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'deleteAddress',
          addressId: id
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete address');

      await refreshUser();
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle Toggle Default Address
  const handleSetDefaultAddress = async (id) => {
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'setDefaultAddress',
          addressId: id
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update default address');

      await refreshUser();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Placed': return styles.statusPlaced;
      case 'Preparing': return styles.statusPreparing;
      case 'Ready': return styles.statusReady;
      case 'OutForDelivery': return styles.statusOutForDelivery;
      case 'Delivered': return styles.statusDelivered;
      default: return '';
    }
  };

  const formatStatus = (status) => {
    switch (status) {
      case 'OutForDelivery': return 'Out for Delivery';
      default: return status;
    }
  };

  return (
    <>
      <div className={`${styles.profileWrapper} container animate-fade-in`}>
        {/* Profile summary banner */}
      <div className={styles.profileHeader}>
        <h1 className={styles.nameHeader}>{user.name || 'Valued Customer'}</h1>
        <p className={styles.phoneHeader}>{user.email}</p>
      </div>

      {/* Tabs navigation panel */}
      <div className={styles.tabs}>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'info' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('info')}
        >
          Personal Info
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'addresses' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('addresses')}
        >
          Saved Addresses
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'orders' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Order History
        </button>
      </div>

      {/* Tab 1 Content: Personal Information Settings */}
      {activeTab === 'info' && (
        <div className={`${styles.formPanel} animate-fade-in`}>
          <h3 className={styles.panelTitle}>Personal Profile</h3>
          
          {profileSuccess && <div className={styles.successMsg} style={{ background: 'hsl(140, 100%, 96.5%)', color: 'hsl(140, 80%, 30%)', border: '1px solid hsl(140, 80%, 80%)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.88rem' }}>{profileSuccess}</div>}
          {profileError && <div className={styles.successMsg} style={{ background: 'hsl(0, 100%, 97.5%)', color: 'hsl(0, 75%, 50%)', border: '1px solid hsl(0, 75%, 90%)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.88rem' }}>{profileError}</div>}

          <form onSubmit={handleUpdateProfile}>
            <div className={styles.formGrid}>
              <div className="form-group">
                <label>Verified Email Address</label>
                <input
                  type="text"
                  className="form-input"
                  value={user.email}
                  disabled
                  style={{ backgroundColor: 'var(--primary-rose-soft)', cursor: 'not-allowed', color: 'var(--text-light)' }}
                />
              </div>
              <div className="form-group">
                <label>Display / Customer Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Enter your name"
                  required
                  disabled={profileLoading}
                />
              </div>
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }} disabled={profileLoading}>
              {profileLoading ? 'Saving...' : 'Update Details'}
            </button>
          </form>
        </div>
      )}

      {/* Tab 2 Content: Saved Address Cards CRUD */}
      {activeTab === 'addresses' && (
        <div className="animate-fade-in">
          <div className={styles.addressHeader}>
            <h3 className={styles.panelTitle} style={{ borderBottom: 'none', marginBottom: 0 }}>Address Book</h3>
            <button className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.88rem' }} onClick={() => openAddressModal('add')}>
              + Add Address
            </button>
          </div>

          {user.addresses && user.addresses.length > 0 ? (
            <div className={styles.addressGrid}>
              {user.addresses.map((addr) => (
                <div key={addr.id} className={`${styles.addressCard} ${addr.isDefault ? styles.addressCardActive : ''}`}>
                  <div className={styles.tagRow}>
                    <span className={styles.tagBadge}>{addr.tag}</span>
                    {addr.isDefault && (
                      <span className={styles.defaultLabel}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        Default
                      </span>
                    )}
                  </div>
                  <p className={styles.addressText}>
                    {addr.street}<br />
                    {addr.city}, {addr.state} - {addr.postalCode}<br />
                    {addr.country}
                  </p>
                  <div className={styles.actionRow}>
                    <button className={styles.actionBtn} onClick={() => openAddressModal('edit', addr)}>Edit</button>
                    {!addr.isDefault && (
                      <button className={styles.actionBtn} onClick={() => handleSetDefaultAddress(addr.id)}>Set Default</button>
                    )}
                    <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDeleteAddress(addr.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3.5rem', background: 'var(--bg-white)', border: '1px dashed var(--border-soft)', borderRadius: '16px' }}>
              <p style={{ color: 'var(--text-light)', fontWeight: '500' }}>No saved addresses found. Add an address to facilitate WhatsApp orders!</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 3 Content: Order History Dashboard */}
      {activeTab === 'orders' && (
        <div className="animate-fade-in">
          <h3 className={styles.panelTitle}>Your Orders</h3>
          
          {user.orders && user.orders.length > 0 ? (
            <div className={styles.ordersTableWrapper}>
              <table className={styles.ordersTable}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Order ID</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {user.orders.map((ord) => (
                    <tr key={ord.id}>
                      <td>{new Date(ord.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className={styles.orderId}>{ord.id.slice(0, 8)}...</td>
                      <td style={{ fontWeight: '600' }}>₹{ord.totalPrice}</td>
                      <td>
                        <span className={`${styles.orderStatus} ${getStatusClass(ord.status)}`}>
                          {formatStatus(ord.status)}
                        </span>
                      </td>
                      <td>
                        <button className={styles.trackBtn} onClick={() => router.push(`/orders?id=${ord.id}`)}>
                          Track Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3.5rem', background: 'var(--bg-white)', border: '1px dashed var(--border-soft)', borderRadius: '16px' }}>
              <p style={{ color: 'var(--text-light)', fontWeight: '500' }}>No orders found. Add products to dynamic custom orders via Admin!</p>
            </div>
          )}
        </div>
      )}

      </div>

      {/* Add / Edit Address Modal Overlay */}
      <div className={`${styles.modalOverlay} ${isModalOpen ? styles.modalOverlayActive : ''}`} onClick={() => setIsModalOpen(false)}>
        <div className={styles.addressModal} onClick={(e) => e.stopPropagation()}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '1.25rem' }}>
            {modalMode === 'add' ? 'Add New Address' : 'Edit Address Details'}
          </h3>

          {addressError && <div className={styles.successMsg} style={{ background: 'hsl(0, 100%, 97.5%)', color: 'hsl(0, 75%, 50%)', border: '1px solid hsl(0, 75%, 90%)', padding: '0.6rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>{addressError}</div>}

          <form onSubmit={handleAddressSubmit}>
            <div className="form-group">
              <label>Address Tag (Label)</label>
              <select className="form-input" value={tag} onChange={(e) => setTag(e.target.value)} disabled={addressLoading}>
                <option value="Home">Home</option>
                <option value="Work">Work / Office</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Street Address</label>
              <input
                type="text"
                className="form-input"
                placeholder="Flat No, Wing, Building Name, Street Name"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                required
                disabled={addressLoading}
              />
            </div>

            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                className="form-input"
                placeholder="Mumbai, Pune, Bangalore etc."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                disabled={addressLoading}
              />
            </div>

            <div className="form-group">
              <label>State</label>
              <select className="form-input" value={state} onChange={(e) => setState(e.target.value)} disabled={addressLoading}>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>PIN Code (Postal Code)</label>
              <input
                type="text"
                className="form-input"
                placeholder="6-digit PIN code"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                required
                disabled={addressLoading}
              />
            </div>

            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input
                type="checkbox"
                id="defaultAddrCheckbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                disabled={addressLoading || (modalMode === 'edit' && isDefault && (!user.addresses || user.addresses.length === 1))} // Cannot uncheck if only default address
              />
              <label htmlFor="defaultAddrCheckbox" style={{ userSelect: 'none', cursor: 'pointer' }}>Set as default shipping address</label>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={addressLoading}>
                {addressLoading ? 'Saving...' : 'Save Address'}
              </button>
              <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)} disabled={addressLoading}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
