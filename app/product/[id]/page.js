'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext.js';
import styles from './page.module.css';

export default function ProductDetails({ params }) {
  const unwrappedParams = React.use(params);
  const productId = unwrappedParams.id;

  const { user, settings, setAuthModalOpen } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Write Review Form State
  const [formRating, setFormRating] = useState(5);
  const [formText, setFormText] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  // Fetch product data on load
  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${productId}`);
        const data = await res.json();
        if (data.success) {
          setProduct(data.product);
          if (data.product.images && data.product.images.length > 0) {
            setActiveImage(data.product.images[0]);
          }
        }
      } catch (err) {
        console.error('Failed to retrieve product details:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [productId]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '8rem 0', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading product details...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '8rem 0', textAlign: 'center' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', marginBottom: '1rem' }}>Product Not Found</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>The product you are looking for does not exist or has been removed.</p>
        <Link href="/catalog" className="btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  // Calculate review statistics
  const approvedReviews = product.reviews.filter((r) => r.isApproved);
  const totalReviews = approvedReviews.length;
  
  const avgRating = totalReviews > 0 
    ? Math.round(approvedReviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews)
    : 0;

  // Star Counts for Progress Bars
  const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  approvedReviews.forEach((r) => {
    if (starCounts[r.rating] !== undefined) {
      starCounts[r.rating]++;
    }
  });

  const renderStars = (rating, className = '') => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={i <= rating ? styles.starFilled : ''}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={i <= rating ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    }
    return stars;
  };

  // WhatsApp prefilled message checkout redirection
  const handleWhatsAppEnquiry = () => {
    const pageUrl = window.location.href;
    const cleanPhone = settings.whatsappPhone.replace(/[^0-9]/g, ''); // Extract numbers only
    
    const prefilledText = `Hi Crafty Nari! I'm interested in ordering this product:
    
- Name: *${product.name}*
- Price: *₹${product.price}*
- Size: *${product.size || 'Not Specified'}*
- Weight: *${product.weight || 'Not Specified'}*
- URL: ${pageUrl}

Please let me know if it is available and how to proceed with the order. Thank you!`;

    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(prefilledText)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (formText.trim().length < 5) {
      setFormError('Please write a review of at least 5 characters');
      return;
    }

    setFormLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          rating: formRating,
          text: formText
        })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to submit review');

      setFormSuccess(data.message || 'Review submitted successfully!');
      setFormText('');
      setFormRating(5);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Stock badge styling
  const isOutOfStock = product.stockRemaining <= 0;
  const isLowStock = product.stockRemaining > 0 && product.stockRemaining <= 3;

  return (
    <div className="container animate-fade-in">
      {/* Dynamic Breadcrumbs */}
      <nav style={{ padding: '1.5rem 0 0.5rem 0', fontSize: '0.88rem', color: 'var(--text-light)', fontWeight: '500' }}>
        <Link href="/" style={{ hover: 'color: var(--primary-rose)' }}>Home</Link>
        <span style={{ margin: '0 0.5rem' }}>/</span>
        <Link href="/catalog" style={{ hover: 'color: var(--primary-rose)' }}>Catalog</Link>
        <span style={{ margin: '0 0.5rem' }}>/</span>
        <span style={{ color: 'var(--text-muted)' }}>{product.name}</span>
      </nav>

      {/* Grid Layout */}
      <div className={styles.detailsGrid}>
        {/* Left Column: Image Gallery */}
        <div className={styles.gallery}>
          <div className={styles.mainImageWrapper}>
            <img src={activeImage || 'https://placehold.co/600x500'} alt={product.name} className={styles.mainImage} />
          </div>
          {/* Multiple thumbnails if present */}
          {product.images && product.images.length > 1 && (
            <div className={styles.thumbnails}>
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  className={`${styles.thumbnailBtn} ${activeImage === img ? styles.thumbnailBtnActive : ''}`}
                  onClick={() => setActiveImage(img)}
                >
                  <img src={img} alt="Thumbnail preview" className={styles.thumbnailImg} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Specification panel */}
        <div className={styles.infoPanel}>
          <span className={styles.categoryTag}>{product.category.name}</span>
          <h1 className={styles.title}>{product.name}</h1>
          
          <div className={styles.ratingRow}>
            <div style={{ display: 'flex' }}>{renderStars(avgRating)}</div>
            <span>({totalReviews} {totalReviews === 1 ? 'customer review' : 'customer reviews'})</span>
          </div>

          <div className={styles.price}>₹{product.price}</div>

          <p className={styles.description}>{product.description}</p>

          <div className={styles.specsTable}>
            <div className={styles.specRow}>
              <span className={styles.specLabel}>Availability:</span>
              <span className={styles.specValue}>
                {isOutOfStock ? (
                  <span className={`${styles.stockBadge} ${styles.outOfStock}`}>Out of Stock</span>
                ) : isLowStock ? (
                  <span className={`${styles.stockBadge} ${styles.lowStock}`}>Only {product.stockRemaining} Left</span>
                ) : (
                  <span className={`${styles.stockBadge} ${styles.inStock}`}>In Stock ({product.stockRemaining})</span>
                )}
              </span>
            </div>
            {product.size && (
              <div className={styles.specRow}>
                <span className={styles.specLabel}>Approx. Size:</span>
                <span className={styles.specValue}>{product.size}</span>
              </div>
            )}
            {product.weight && (
              <div className={styles.specRow}>
                <span className={styles.specLabel}>Approx. Weight:</span>
                <span className={styles.specValue}>{product.weight}</span>
              </div>
            )}
            <div className={styles.specRow}>
              <span className={styles.specLabel}>Shipping:</span>
              <span className={styles.specValue}>Across India (Local Brand)</span>
            </div>
          </div>

          {/* Checkout Enquiry Action */}
          <button 
            className={`${styles.whatsappBtn} animate-pulse-whatsapp`} 
            onClick={handleWhatsAppEnquiry}
            disabled={isOutOfStock}
            style={isOutOfStock ? { opacity: 0.6, cursor: 'not-allowed', animation: 'none' } : {}}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
            <span>{isOutOfStock ? 'Sold Out' : 'Enquire on WhatsApp'}</span>
          </button>
        </div>
      </div>

      {/* Reviews Subsection */}
      <section className={styles.reviewsSection}>
        <h2 className={styles.formTitle} style={{ fontSize: '1.75rem', marginBottom: '2rem', textAlign: 'center' }}>
          Customer Reviews
        </h2>

        {/* Rating Statistics Dashboard */}
        <div className={styles.reviewsHeader}>
          <div className={styles.ratingSummary}>
            <div className={styles.avgRatingBig}>{avgRating > 0 ? `${avgRating}.0` : '0.0'}</div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
              {renderStars(avgRating)}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontWeight: '600' }}>
              Based on {totalReviews} approved {totalReviews === 1 ? 'review' : 'reviews'}
            </div>
          </div>

          <div className={styles.ratingBars}>
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = starCounts[stars] || 0;
              const percent = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
              return (
                <div key={stars} className={styles.barRow}>
                  <span className={styles.barLabel}>{stars} Stars</span>
                  <div className={styles.barWrapper}>
                    <div className={styles.barFill} style={{ width: `${percent}%` }}></div>
                  </div>
                  <span className={styles.barCount}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Review Cards List */}
        <div className={styles.reviewsList}>
          {approvedReviews.length > 0 ? (
            approvedReviews.map((rev) => (
              <div key={rev.id} className={styles.reviewCard}>
                <div className={styles.reviewMeta}>
                  <div>
                    <span className={styles.reviewerName}>{rev.userName}</span>
                    <div style={{ display: 'flex', marginTop: '0.25rem' }}>{renderStars(rev.rating)}</div>
                  </div>
                  <span className={styles.reviewDate}>
                    {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <p className={styles.reviewText}>{rev.text}</p>
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light)', border: '1px dashed var(--border-soft)', borderRadius: '12px', background: 'var(--bg-white)' }}>
              No reviews posted for this product yet. Be the first to share your experience!
            </div>
          )}
        </div>

        {/* Add a Review Form */}
        <div className={styles.reviewFormPanel}>
          <h3 className={styles.formTitle}>Write a Review</h3>

          {formSuccess && (
            <div className={styles.successMsg}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>{formSuccess}</span>
            </div>
          )}

          {formError && (
            <div className={styles.successMsg} style={{ backgroundColor: 'hsl(0, 100%, 97.5%)', borderColor: 'hsl(0, 75%, 90%)', color: 'hsl(0, 75%, 50%)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{formError}</span>
            </div>
          )}

          {user ? (
            /* Logged in form view */
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label>Overall Rating</label>
                <div className={styles.starRatingSelector}>
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      type="button"
                      className={styles.starSelectorBtn}
                      onClick={() => setFormRating(stars)}
                      aria-label={`Rate ${stars} stars`}
                    >
                      <svg
                        className={stars <= formRating ? styles.starActive : ''}
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill={stars <= formRating ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Review Description</label>
                <textarea
                  className="form-input"
                  rows="4"
                  placeholder="Share your thoughts about this handmade item, customization quality, shipping speed..."
                  value={formText}
                  onChange={(e) => setFormText(e.target.value)}
                  required
                  disabled={formLoading}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '0.6rem 2rem' }} disabled={formLoading}>
                {formLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            /* Auth Modal trigger prompt */
            <div className={styles.authPrompt}>
              <p>You must be signed in to submit a product review.</p>
              <button type="button" className="btn-primary" onClick={() => setAuthModalOpen(true)}>
                Sign In to Review
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
