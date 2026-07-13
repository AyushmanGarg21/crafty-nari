'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({
    whatsappPhone: '+919876543210',
    supportEmail: 'contact@craftynari.com',
    contactPhone: '+919876543210',
    instagramUrl: 'https://www.instagram.com/crafty_nari_/',
    facebookUrl: '',
    shopAddress: 'Crafty Nari Studio, India'
  });
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [latestOtp, setLatestOtp] = useState(''); // Dev HUD OTP capture
  const [isDevMode, setIsDevMode] = useState(false);

  // Initialize: fetch user details & global settings
  useEffect(() => {
    // Determine if we are in dev mode
    setIsDevMode(process.env.NODE_ENV === 'development');
    
    async function init() {
      try {
        // Fetch settings
        const settingsRes = await fetch('/api/settings');
        const settingsData = await settingsRes.json();
        if (settingsData.success) {
          setSettings(settingsData.settings);
        }

        // Fetch user profile
        const profileRes = await fetch('/api/user/profile');
        const profileData = await profileRes.json();
        if (profileData.success) {
          setUser(profileData.user);
        }
      } catch (err) {
        console.error('Failed to initialize session details:', err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const requestOtp = async (email) => {
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
      
      // If code was returned for dev preview, save it
      if (data.debugCode) {
        setLatestOtp(data.debugCode);
      }
      return { success: true, isAdmin: !!data.isAdmin };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const verifyOtp = async (email, code, password) => {
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, password })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Verification failed');

      setUser(data.user);
      setAuthModalOpen(false);
      setLatestOtp('');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      // Redirect to home if on admin or profile
      if (window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/profile')) {
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const refreshUser = async () => {
    try {
      const res = await fetch('/api/user/profile');
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
      }
    } catch (err) {
      console.error('Error refreshing profile:', err);
    }
  };

  const refreshSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error('Error refreshing settings:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        loading,
        authModalOpen,
        setAuthModalOpen,
        latestOtp,
        isDevMode,
        requestOtp,
        verifyOtp,
        logout,
        refreshUser,
        refreshSettings
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
