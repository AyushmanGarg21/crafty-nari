'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import styles from './page.module.css';

const STATUS_STEPS = [
  { status: 'Placed', label: 'Order Received', icon: '📝' },
  { status: 'Preparing', label: 'Crafting Items', icon: '🎨' },
  { status: 'Ready', label: 'Packed & Ready', icon: '🎁' },
  { status: 'OutForDelivery', label: 'Out for Delivery', icon: '🚚' },
  { status: 'Delivered', label: 'Delivered', icon: '🌸' }
];

const STATUS_INDEX_MAP = {
  'Placed': 0,
  'Preparing': 1,
  'Ready': 2,
  'OutForDelivery': 3,
  'Delivered': 4
};

function TrackingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Retrieve default ID parameter from URL queries (if redirected from User Profile page)
  const initialId = searchParams.get('id') || '';

  const [orderId, setOrderId] = useState(initialId);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch Order Data function
  const fetchOrderDetails = async (idToSearch) => {
    if (!idToSearch.trim()) return;
    
    setLoading(true);
    setError('');
    setOrder(null);
    
    try {
      const res = await fetch(`/api/orders?lookupId=${idToSearch.trim()}`);
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to locate order');
      
      setOrder(data.order);
    } catch (err) {
      setError(err.message || 'Order not found. Please verify the ID.');
    } finally {
      setLoading(false);
    }
  };

  // Run automatically if redirect parameter exists
  useEffect(() => {
    if (initialId) {
      Promise.resolve().then(() => {
        setOrderId(initialId);
        fetchOrderDetails(initialId);
      });
    }
  }, [initialId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    
    // Update URL params
    router.push(`/orders?id=${orderId.trim()}`);
    fetchOrderDetails(orderId);
  };

  const getStepIndex = (status) => {
    return STATUS_INDEX_MAP[status] !== undefined ? STATUS_INDEX_MAP[status] : 0;
  };

  const getFallbackStatusNotes = (status) => {
    switch (status) {
      case 'Placed':
        return 'We have received your order details! Your items are in queue and our artisan will start crafting them shortly.';
      case 'Preparing':
        return 'Our artisan is currently crafting your items. Resin frames are curing or crochet designs are being hand-woven.';
      case 'Ready':
        return 'Your handmade goodies are fully crafted and packed with care. They are ready to be dispatched!';
      case 'OutForDelivery':
        return 'Your package is out with our logistics partner and is currently on its way to your address.';
      case 'Delivered':
        return 'Delivered! We hope these handcrafted goodies bring a smile to your face. Feel free to leave a review!';
      default:
        return 'Order is being processed.';
    }
  };

  const currentStepIndex = order ? getStepIndex(order.status) : 0;

  return (
    <div className={`${styles.ordersContainer} container animate-fade-in`}>
      {/* Search Order Form Card */}
      <div className={styles.searchCard}>
        <h2 className={styles.searchTitle}>Track Your Order</h2>
        <p className={styles.searchSubtitle}>
          Enter your Order ID (received upon booking confirmation) to see live progress.
        </p>
        <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Paste your Order ID here..."
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            required
            disabled={loading}
          />
          <button type="submit" className="btn-primary" style={{ padding: '0.75rem 2rem' }} disabled={loading}>
            {loading ? 'Searching...' : 'Track Details'}
          </button>
        </form>
      </div>

      {/* Error Card */}
      {error && (
        <div style={{ textAlign: 'center', color: 'hsl(0, 75%, 50%)', background: 'hsl(0, 100%, 97.5%)', border: '1px solid hsl(0, 75%, 90%)', borderRadius: '12px', padding: '1.25rem', marginBottom: '2rem', fontWeight: '500' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Order Status Stepper & Invoice Panel */}
      {order && (
        <div className={`${styles.orderPanel} animate-fade-in`}>
          {/* Header Card */}
          <div className={styles.orderHeader}>
            <div>
              <h3 className={styles.orderTitle}>Order Tracking</h3>
              <p className={styles.orderSubtitle}>ID: <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{order.id}</span></p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '0.25rem', fontWeight: '500' }}>
                Placed: {new Date(order.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
            <div className={styles.orderMeta}>
              <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-light)', textTransform: 'uppercase' }}>Amount</div>
              <div className={styles.orderPrice}>₹{order.totalPrice}</div>
            </div>
          </div>

          {/* Progress Tracking Stepper */}
          <div className={styles.stepper}>
            {/* Desktop progress bar */}
            <div className={styles.progressLine} style={{ width: `${currentStepIndex * 25}%` }}></div>
            {STATUS_STEPS.map((step, idx) => {
              const isCompleted = idx < currentStepIndex;
              const isActive = idx === currentStepIndex;
              
              return (
                <div 
                  key={step.status} 
                  className={`${styles.step} ${isCompleted ? styles.stepCompleted : ''} ${isActive ? styles.stepActive : ''}`}
                >
                  <div className={styles.stepIcon}>
                    {isCompleted ? '✓' : step.icon}
                  </div>
                  <span className={styles.stepTitle}>{step.label}</span>
                </div>
              );
            })}
          </div>

          {/* Live Admin Comments Alert Panel */}
          <div className={styles.statusAlert}>
            <div className={styles.alertTitle}>Status Update</div>
            <p className={styles.alertText}>
              {order.adminNotes ? order.adminNotes : getFallbackStatusNotes(order.status)}
            </p>
          </div>

          {/* Items Breakdown list */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2.5rem', marginTop: '2rem' }}>
            <div>
              <h4 className={styles.panelSectionTitle}>Products Placed</h4>
              <div className={styles.itemsList}>
                {order.items && JSON.parse(JSON.stringify(order.items)).map((item, idx) => (
                  <div key={idx} className={styles.itemRow}>
                    <img src={item.image || 'https://placehold.co/100'} alt={item.name} className={styles.itemImg} />
                    <div className={styles.itemDetails}>
                      <span className={styles.itemName}>{item.name}</span>
                      <div className={styles.itemMeta}>Qty: {item.quantity} • Size: {item.size || 'N/A'}</div>
                    </div>
                    <span className={styles.itemTotal}>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Contact Card */}
            <div>
              <h4 className={styles.panelSectionTitle}>Customer Details</h4>
              <div className={styles.customerCard}>
                <p style={{ marginBottom: '0.5rem' }}>Name: <strong>{order.user.name || 'Valued Customer'}</strong></p>
                <p>Contact Email: <strong>{order.user.email}</strong></p>
                <div style={{ borderTop: '1px solid var(--border-soft)', padding: '0.75rem 0 0 0', marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                  Need to change address? Send enquiry to Crafty Nari with your Order ID on WhatsApp.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading tracking dashboard...
      </div>
    }>
      <TrackingContent />
    </Suspense>
  );
}
