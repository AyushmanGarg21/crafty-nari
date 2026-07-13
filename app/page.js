'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext.js';
import styles from './page.module.css';

export default function Home() {
  const { settings } = useAuth();
  
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch Homepage Data
  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch banners
        const bannersRes = await fetch('/api/banners');
        const bannersData = await bannersRes.json();
        if (bannersData.success && bannersData.banners.length > 0) {
          setBanners(bannersData.banners);
        } else {
          // Fallback static banners
          setBanners([
            {
              id: 'fallback-1',
              desktopImageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1200&auto=format&fit=crop',
              title: 'Preserve Your Precious Memories',
              subtitle: 'Premium Customized Resin Flower Preservation Frames & Clocks',
              linkUrl: '/catalog'
            },
            {
              id: 'fallback-2',
              desktopImageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=1200&auto=format&fit=crop',
              title: 'Eternal Crochet Bouquets',
              subtitle: 'Beautiful Woolen Flowers Handcrafted Specially For Your Loved Ones',
              linkUrl: '/catalog'
            }
          ]);
        }

        // Fetch categories
        const catRes = await fetch('/api/categories');
        const catData = await catRes.json();
        if (catData.success) {
          setCategories(catData.categories);
        }

        // Fetch featured products
        const prodRes = await fetch('/api/products?isFeatured=true');
        const prodData = await prodRes.json();
        if (prodData.success) {
          setFeaturedProducts(prodData.products);
        }
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Autoplay Banner Carousel
  useEffect(() => {
    if (banners.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000); // Change banner every 5 seconds
    
    return () => clearInterval(interval);
  }, [banners]);

  // Helper: calculate average stars for card preview
  const getAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
    return Math.round(sum / reviews.length);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={i <= rating ? styles.starFilled : ''}
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill={i <= rating ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          style={{ marginRight: '1px' }}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    }
    return stars;
  };

  // Pre-configured mock feed of Crafty Nari Instagram portfolio
  const mockInstaPosts = [
    { id: 1, img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=300&auto=format&fit=crop' },
    { id: 2, img: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=300&auto=format&fit=crop' },
    { id: 3, img: 'https://images.unsplash.com/photo-1606131731446-5568d87113aa?q=80&w=300&auto=format&fit=crop' },
    { id: 4, img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=300&auto=format&fit=crop' },
    { id: 5, img: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=300&auto=format&fit=crop' },
    { id: 6, img: 'https://images.unsplash.com/photo-1527018601619-a508a2be00cd?q=80&w=300&auto=format&fit=crop' }
  ];

  if (loading) {
    return null; // Rendered by AppWrapper loading fallback
  }

  return (
    <div className="animate-fade-in">
      {/* 1. Dynamic Hero Carousel Section */}
      <section className={styles.heroSection}>
        {banners.map((slide, idx) => (
          <div
            key={slide.id}
            className={`${styles.slide} ${idx === currentSlide ? styles.slideActive : ''}`}
            style={{ backgroundImage: `url(${slide.desktopImageUrl})` }}
          >
            <div className={styles.slideOverlay}></div>
            <div className={styles.slideContent}>
              <h2 className={styles.slideTitle}>{slide.title}</h2>
              {slide.subtitle && <p className={styles.slideSubtitle}>{slide.subtitle}</p>}
              <Link href={slide.linkUrl || '/catalog'} className="btn-primary">
                Shop Collection
              </Link>
            </div>
          </div>
        ))}
        {/* Navigation Dot Indicators */}
        {banners.length > 1 && (
          <div className={styles.dots}>
            {banners.map((_, idx) => (
              <button
                key={idx}
                className={`${styles.dot} ${idx === currentSlide ? styles.dotActive : ''}`}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. Category Explorer Section */}
      <section className={styles.section}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Explore Categories</h2>
          <p className={styles.sectionSubtitle}>
            Browse our curated collections of customized resin designs, wool knits, and daily accessories.
          </p>

          {categories.length > 0 ? (
            <div className={styles.categoryGrid}>
              {categories.map((cat) => (
                <Link key={cat.id} href={`/catalog?categoryId=${cat.id}`} className={`${styles.categoryCard} glass-card`}>
                  <div className={styles.categoryImgWrapper}>
                    <img src={cat.imageUrl} alt={cat.name} className={styles.categoryImg} />
                  </div>
                  <div className={styles.categoryBody}>
                    <h3 className={styles.categoryName}>{cat.name}</h3>
                    {cat.description && <p className={styles.categoryDesc}>{cat.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>
              No categories configured yet. Setup data using the Sandbox HUD.
            </div>
          )}
        </div>
      </section>

      {/* 3. Featured Products Section */}
      <section className={styles.section} style={{ backgroundColor: 'var(--bg-white)', borderTop: '1px solid var(--border-soft)', borderBottom: '1px solid var(--border-soft)' }}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Handcrafted Favorites</h2>
          <p className={styles.sectionSubtitle}>
            Our most popular handmades, picked specially for your gifting needs.
          </p>

          {featuredProducts.length > 0 ? (
            <div className={styles.productGrid}>
              {featuredProducts.map((prod) => {
                const avgRating = getAverageRating(prod.reviews);
                return (
                  <div key={prod.id} className={`${styles.productCard} glass-card`}>
                    <span className={styles.productBadge}>Featured</span>
                    <div className={styles.productImgWrapper}>
                      <img src={prod.images[0]} alt={prod.name} className={styles.productImg} />
                    </div>
                    <div className={styles.productInfo}>
                      <span className={styles.productCat}>{prod.category.name}</span>
                      <Link href={`/product/${prod.id}`}>
                        <h3 className={styles.productName}>{prod.name}</h3>
                      </Link>
                      
                      <div className={styles.ratingRow}>
                        <div style={{ display: 'flex' }}>{renderStars(avgRating)}</div>
                        <span>({prod.reviews.filter(r => r.isApproved).length})</span>
                      </div>

                      <div className={styles.priceRow}>
                        <span className={styles.price}>₹{prod.price}</span>
                        <Link href={`/product/${prod.id}`} className={styles.btnQuickView} title="View Details">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12 5 19 12 12 19"></polyline>
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>
              No featured products listed yet. Add some in the Admin Dashboard!
            </div>
          )}
        </div>
      </section>

      {/* 4. Brand Narrative Section */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.narrativeBg}>
            <div className={styles.narrativeText}>
              <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-dark)', fontWeight: '700' }}>
                Crafting Love into Keepsakes
              </h3>
              <p>
                At Crafty Nari, we believe that some memories are too precious to fade. Specializing in preserving wedding varmalas, anniversary flowers, and custom keepsakes, our resin works act as a timeless capsule for your milestones.
              </p>
              <p>
                Every single item in our store—from woolen bouquets to hand-molded clips—is constructed individually by hand. No two items are ever identical, guaranteeing you a unique, customized artistic piece that stands out.
              </p>
              <Link href="/catalog" className="btn-secondary">
                Read Care Guides
              </Link>
            </div>
            <div className={styles.narrativeImgWrapper}>
              <img 
                src="https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=500&auto=format&fit=crop" 
                alt="Crafting Process" 
                className={styles.narrativeImg} 
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Instagram Inspiration Grid */}
      <section className={styles.section} style={{ backgroundColor: 'var(--bg-white)', borderTop: '1px solid var(--border-soft)' }}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Inspiration Board</h2>
          <p className={styles.sectionSubtitle}>
            Catch glimpses of our custom works and follow our creative path on Instagram.
          </p>

          <div className={styles.instaGrid}>
            {mockInstaPosts.map((post) => (
              <a key={post.id} href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className={styles.instaPost}>
                <img src={post.img} alt="Instagram Showcase" className={styles.instaImg} />
                <div className={styles.instaOverlay}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </div>
              </a>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Follow @crafty_nari_
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
