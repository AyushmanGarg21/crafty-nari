'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Navbar from '../components/Navbar.js';
import Footer from '../components/Footer.js';
import AuthModal from '../components/AuthModal.js';
import DevHud from '../components/DevHud.js';
import { useAuth } from '../context/AuthContext.js';

// ─── Route Progress Bar ───────────────────────────────────────────────────────
function RouteProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(null);
  const completeRef = useRef(null);

  useEffect(() => {
    // Start progress on route change
    Promise.resolve().then(() => {
      setVisible(true);
      setProgress(0);
    });

    // Quickly animate to ~85%
    timerRef.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 85) { clearInterval(timerRef.current); return 85; }
        return prev + Math.random() * 12;
      });
    }, 80);

    // Complete after a short delay
    completeRef.current = setTimeout(() => {
      clearInterval(timerRef.current);
      setProgress(100);
      // Fade out after completion
      setTimeout(() => { setVisible(false); setProgress(0); }, 400);
    }, 500);

    return () => {
      clearInterval(timerRef.current);
      clearTimeout(completeRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '3px',
      zIndex: 99999,
      backgroundColor: 'transparent',
      pointerEvents: 'none',
    }}>
      <div style={{
        height: '100%',
        width: `${progress}%`,
        background: 'linear-gradient(90deg, var(--primary-rose), hsl(330, 85%, 60%), var(--primary-rose))',
        backgroundSize: '200% 100%',
        animation: 'progressShimmer 1.2s linear infinite',
        transition: progress === 100 ? 'width 0.2s ease, opacity 0.3s ease' : 'width 0.15s ease',
        opacity: progress === 100 ? 0 : 1,
        boxShadow: '0 0 10px rgba(236, 72, 153, 0.6)',
        borderRadius: '0 2px 2px 0',
      }} />
      <style>{`
        @keyframes progressShimmer {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
      `}</style>
    </div>
  );
}

function RouteProgressBar() {
  return (
    <Suspense fallback={null}>
      <RouteProgressBarInner />
    </Suspense>
  );
}

export default function AppWrapper({ children }) {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: 'var(--primary-rose-soft)',
        color: 'var(--primary-rose)',
        fontFamily: 'var(--font-serif)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <img 
            src="/logo.jpeg" 
            alt="Crafty Nari Logo" 
            style={{
              height: '100px',
              width: '100px',
              borderRadius: '50%',
              border: '3px solid var(--primary-rose)',
              marginBottom: '1.5rem',
              boxShadow: 'var(--shadow-medium)',
              animation: 'float 3s ease-in-out infinite'
            }} 
          />
          <h2 style={{ fontSize: '1.8rem', fontWeight: '700' }}>Crafty Nari</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem', fontFamily: 'var(--font-sans)', fontWeight: '500' }}>
            Preparing handmade goodies with love...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <RouteProgressBar />
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 70px - 340px)' }}>
        {children}
      </main>
      <Footer />
      <AuthModal />
      <DevHud />
    </>
  );
}
