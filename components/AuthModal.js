'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.js';
import styles from './AuthModal.module.css';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, requestOtp, verifyOtp, latestOtp, isDevMode } = useAuth();
  
  const [step, setStep] = useState(1); // 1: Enter Email, 2: Enter OTP (+ Password for admin)
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const timerRef = useRef(null);

  // Clear states when modal opens/closes
  useEffect(() => {
    if (!authModalOpen) {
      Promise.resolve().then(() => {
        setStep(1);
        setEmail('');
        setCode('');
        setPassword('');
        setIsAdmin(false);
        setError('');
        setLoading(false);
        setTimer(0);
      });
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [authModalOpen]);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (timer > 0) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timer]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    const result = await requestOtp(email.trim().toLowerCase());
    setLoading(false);

    if (result.success) {
      setIsAdmin(result.isAdmin || false);
      setStep(2);
      setTimer(60); // 60s cooldown
    } else {
      setError(result.error || 'Failed to send OTP. Please try again.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(code)) {
      setError('OTP must be a 6-digit number');
      return;
    }

    if (isAdmin && !password) {
      setError('Admin password is required');
      return;
    }

    setLoading(true);
    const result = await verifyOtp(email.trim().toLowerCase(), code, password);
    setLoading(false);

    if (!result.success) {
      setError(result.error || 'Login failed. Please check your credentials.');
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0) return;
    setError('');
    setLoading(true);
    const result = await requestOtp(email.trim().toLowerCase());
    setLoading(false);

    if (result.success) {
      setTimer(60);
      setCode('');
    } else {
      setError(result.error || 'Failed to send OTP.');
    }
  };

  if (!authModalOpen) return null;

  return (
    <div className={`${styles.overlay} ${authModalOpen ? styles.overlayActive : ''}`} onClick={() => setAuthModalOpen(false)}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className={styles.closeBtn} onClick={() => setAuthModalOpen(false)} aria-label="Close modal">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div className={styles.header}>
          <h3 className={styles.title}>Welcome back</h3>
          <p className={styles.subtitle}>
            {step === 1 ? 'Enter your email address to sign in or sign up' : 'Enter the verification code sent to your email'}
          </p>
        </div>

        {error && (
          <div className={styles.errorBox}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}

        {step === 1 ? (
          /* Step 1: Input Email Address Form */
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                autoFocus
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1.25rem' }} disabled={loading}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          /* Step 2: Verification Form */
          <form onSubmit={handleVerifyOtp}>
            {/* OTP Code Input */}
            <div className="form-group">
              <label>Verification OTP</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter 6-digit OTP code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                required
                disabled={loading}
                autoFocus
              />
            </div>

            {/* Admin Password Input (Conditional Gate) */}
            {isAdmin && (
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Admin Security Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            )}

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1.25rem' }} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>

            {/* Resend & Timer Row */}
            <div className={styles.resendRow}>
              {timer > 0 ? (
                <span className={styles.timer}>Resend OTP in {timer}s</span>
              ) : (
                <button type="button" className={styles.resendBtn} onClick={handleResendOtp} disabled={loading}>
                  Resend OTP Code
                </button>
              )}
              <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }} onClick={() => setStep(1)} disabled={loading}>
                Change Email
              </button>
            </div>

            {/* Local Sandbox OTP debug viewer */}
            {isDevMode && latestOtp && (
              <div className={styles.devBanner}>
                [Local Sandbox] OTP Code: <strong>{latestOtp}</strong>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
