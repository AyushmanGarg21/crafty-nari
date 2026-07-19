'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext.js';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout, setAuthModalOpen } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Close dropdown when user clicks anywhere outside of it
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutsideClick = () => setDropdownOpen(false);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [dropdownOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalog?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/catalog');
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        {/* Brand Logo & Name Link */}
        <Link href="/" className={styles.brand}>
          <img src="/logo.jpeg" alt="Crafty Nari Logo" className={styles.logo} />
          <span className={styles.brandName}>Crafty <span>Nari</span></span>
        </Link>

        {/* Global Product Search Input */}
        <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
          <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search resin frames, flowers, clips..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        {/* Navigation Action Links */}
        <ul className={styles.navLinks}>
          <li>
            <Link href="/catalog" className={`${styles.navLink} ${pathname === '/catalog' ? styles.activeLink : ''}`}>
              Catalog
            </Link>
          </li>
          <li>
            <Link href="/orders" className={`${styles.navLink} ${pathname === '/orders' ? styles.activeLink : ''}`}>
              Track Order
            </Link>
          </li>
          
          {/* Authentication Actions */}
          <li>
            {user ? (
              <div className={styles.userMenu}>
                <button 
                  onClick={(e) => { e.stopPropagation(); setDropdownOpen(!dropdownOpen); }} 
                  className={styles.avatarBtn}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span>{user.name || 'Account'}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}>
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <div className={`${styles.dropdown} ${dropdownOpen ? styles.dropdownActive : ''}`}>
                  {!user.isAdmin && (
                    <Link href="/profile" className={styles.dropdownItem}>
                      Profile Settings
                    </Link>
                  )}
                  {user.isAdmin && (
                    <Link href="/admin" className={styles.dropdownItem}>
                      Admin Dashboard
                    </Link>
                  )}
                  <div className={styles.dropdownDivider}></div>
                  <button onClick={logout} className={`${styles.dropdownItem} ${styles.logoutBtn}`}>
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setAuthModalOpen(true)} className="btn-primary" style={{ padding: '0.45rem 1.35rem', fontSize: '0.9rem' }}>
                Login
              </button>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
}
