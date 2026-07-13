'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext.js';
import styles from './Footer.module.css';

export default function Footer() {
  const { settings } = useAuth();
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          {/* Brand Info Column */}
          <div className={styles.brandCol}>
            <div className={styles.brandHeader}>
              <img src="/logo.jpeg" alt="Crafty Nari Logo" className={styles.logo} />
              <span className={styles.brandName}>Crafty <span>Nari</span></span>
            </div>
            <p className={styles.description}>
              Crafty Nari is your ultimate local destination for customizable, premium handmade goodies. We create gorgeous resin frames, eternal crochet flower bouquets, aesthetic hair clips, custom coasters, and customized gifts filled with love.
            </p>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className={styles.colTitle}>Quick Links</h4>
            <ul className={styles.linkList}>
              <li className={styles.linkItem}>
                <Link href="/">Home</Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/catalog">Explore Catalog</Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/orders">Track Order</Link>
              </li>
              <li className={styles.linkItem}>
                <Link href="/profile">My Account</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details Column */}
          <div>
            <h4 className={styles.colTitle}>Contact Us</h4>
            <ul className={styles.contactList}>
              {settings.shopAddress && (
                <li className={styles.contactItem}>
                  <svg className={styles.contactIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span>{settings.shopAddress}</span>
                </li>
              )}
              <li className={styles.contactItem}>
                <svg className={styles.contactIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                <span>{settings.contactPhone}</span>
              </li>
              <li className={styles.contactItem}>
                <svg className={styles.contactIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <span>{settings.supportEmail}</span>
              </li>
            </ul>
          </div>

          {/* Social Links Column */}
          <div>
            <h4 className={styles.colTitle}>Follow Us</h4>
            <p className={styles.description} style={{ marginBottom: '1rem' }}>
              Check out our latest designs, custom reviews, and crafting processes on Instagram!
            </p>
            <div className={styles.socialLinks}>
              {/* Instagram URL */}
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} title="Follow us on Instagram">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              {/* WhatsApp Quick chat */}
              <a href={`https://wa.me/${settings.whatsappPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} title="Chat with us on WhatsApp">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                </svg>
              </a>
              {settings.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} title="Follow us on Facebook">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright segment */}
        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            &copy; {currentYear} Crafty Nari. All rights reserved.
          </p>
          <p className={styles.madeWith}>
            Handcrafted with <span className={styles.heart}>♥</span> in India
          </p>
        </div>
      </div>
    </footer>
  );
}
