'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import styles from './DevHud.module.css';

export default function DevHud() {
  const { isDevMode, latestOtp } = useAuth();
  const [minimized, setMinimized] = useState(false);
  const [log, setLog] = useState('');
  const [logType, setLogType] = useState('info'); // info, success, error
  const [loading, setLoading] = useState(false);

  // If not in development mode, do not render the HUD at all
  if (!isDevMode) return null;

  const handleSeedDatabase = async () => {
    setLoading(true);
    setLog('Seeding database...');
    setLogType('info');
    try {
      const res = await fetch('/api/setup');
      const data = await res.json();
      if (data.success) {
        setLogType('success');
        setLog(data.message || 'Seeding completed!');
        // Refresh page after a brief moment to update state
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        throw new Error(data.error || 'Failed to seed');
      }
    } catch (err) {
      setLogType('error');
      setLog(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${styles.hud} ${minimized ? styles.minimized : ''}`}>
      <div className={styles.header} onClick={() => setMinimized(!minimized)}>
        <span className={styles.title}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6"></polyline>
            <polyline points="8 6 2 12 8 18"></polyline>
          </svg>
          Dev Sandbox
        </span>
        <button className={styles.toggleBtn}>{minimized ? '+' : '-'}</button>
      </div>

      {!minimized && (
        <div className={styles.body}>
          <div className={styles.status}>
            Env: <span>Development</span>
          </div>

          <button className={styles.btn} onClick={handleSeedDatabase} disabled={loading}>
            {loading ? 'Processing...' : 'Seed Mock Data'}
          </button>
          
          {latestOtp && (
            <div className={styles.otpBox}>
              Latest OTP Code:<br />
              <strong>{latestOtp}</strong>
            </div>
          )}

          {log && (
            <div className={`${styles.log} ${logType === 'success' ? styles.successLog : logType === 'error' ? styles.log : ''}`}>
              {log}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
