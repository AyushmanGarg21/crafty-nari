'use client';

import React from 'react';

export default function Loading() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.75)',
      backdropFilter: 'blur(5px)',
      WebkitBackdropFilter: 'blur(5px)',
      zIndex: 9999,
      transition: 'opacity 0.25s ease'
    }}>
      <div style={{
        width: '55px',
        height: '55px',
        border: '4.5px solid var(--primary-rose-soft)',
        borderTopColor: 'var(--primary-rose)',
        borderRadius: '50%',
        animation: 'spinLoader 0.9s cubic-bezier(0.5, 0, 0.5, 1) infinite',
        boxShadow: '0 4px 15px rgba(236, 72, 153, 0.1)'
      }} />
      <span style={{
        marginTop: '1.25rem',
        color: 'var(--primary-rose)',
        fontFamily: 'var(--font-serif)',
        fontSize: '1.25rem',
        fontWeight: '700',
        letterSpacing: '0.5px'
      }}>
        Crafting magic...
      </span>

      <style>{`
        @keyframes spinLoader {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
