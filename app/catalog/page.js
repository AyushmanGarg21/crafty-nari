'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

function CatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Read URL search arguments
  const initialCategoryId = searchParams.get('categoryId') || '';
  const initialQuery = searchParams.get('q') || '';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);

  // Sync state when URL params change (e.g. from global header search input)
  useEffect(() => {
    Promise.resolve().then(() => {
      setSelectedCategory(searchParams.get('categoryId') || '');
      setSearchQuery(searchParams.get('q') || '');
    });
  }, [searchParams]);

  // Fetch filtered lists from backend API endpoints
  useEffect(() => {
    async function fetchFilteredData() {
      setLoading(true);
      try {
        // Fetch categories list
        const catRes = await fetch('/api/categories');
        const catData = await catRes.json();
        if (catData.success) {
          setCategories(catData.categories);
        }

        // Build target request URL
        let url = `/api/products?sort=${sortBy}`;
        if (selectedCategory) {
          url += `&categoryId=${selectedCategory}`;
        }
        if (searchQuery) {
          url += `&q=${encodeURIComponent(searchQuery)}`;
        }

        const prodRes = await fetch(url);
        const prodData = await prodRes.json();
        if (prodData.success) {
          setProducts(prodData.products);
        }
      } catch (err) {
        console.error('Failed to fetch filtered catalog products:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFilteredData();
  }, [selectedCategory, searchQuery, sortBy]);

  const handleCategorySelect = (id) => {
    const params = new URLSearchParams(window.location.search);
    if (id) {
      params.set('categoryId', id);
    } else {
      params.delete('categoryId');
    }
    router.push(`/catalog?${params.toString()}`);
  };

  const handleClearSearch = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete('q');
    router.push(`/catalog?${params.toString()}`);
  };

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
          strokeWidth="2.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    }
    return stars;
  };

  return (
    <div className="container animate-fade-in">
      <div className={styles.layout}>
        {/* Sidebar Filters */}
        <aside className={styles.sidebar}>
          <div className={styles.filterBlock}>
            <h3 className={styles.filterTitle}>Categories</h3>
            <ul className={styles.filterList}>
              <li>
                <button
                  className={`${styles.filterBtn} ${!selectedCategory ? styles.filterBtnActive : ''}`}
                  onClick={() => handleCategorySelect('')}
                >
                  <span>All Products</span>
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    className={`${styles.filterBtn} ${selectedCategory === cat.id ? styles.filterBtnActive : ''}`}
                    onClick={() => handleCategorySelect(cat.id)}
                  >
                    <span>{cat.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Catalog Main Panel */}
        <div className={styles.mainContent}>
          {/* Query Feedback notification */}
          {searchQuery && (
            <div className={styles.searchQueryMsg}>
              <span>Showing search results for: <strong>&ldquo;{searchQuery}&rdquo;</strong></span>
              <button className={styles.clearSearchBtn} onClick={handleClearSearch}>Clear Search</button>
            </div>
          )}

          {/* Catalog Top bar */}
          <div className={styles.catalogHeader}>
            <span className={styles.resultsCount}>
              Found <span>{products.length}</span> {products.length === 1 ? 'product' : 'products'}
            </span>
            <div className={styles.sortWrapper}>
              <span className={styles.sortLabel}>Sort By:</span>
              <select
                className={styles.sortSelect}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Dynamic Product Cards Grid */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem 0' }}>
              <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: '500' }}>Loading products...</div>
            </div>
          ) : products.length > 0 ? (
            <div className={styles.productGrid}>
              {products.map((prod) => {
                const avgRating = getAverageRating(prod.reviews);
                const isOutOfStock = prod.stockRemaining <= 0;
                const isLowStock = prod.stockRemaining > 0 && prod.stockRemaining <= 3;

                return (
                  <div key={prod.id} className={`${styles.productCard} glass-card`}>
                    {isOutOfStock ? (
                      <span className={`${styles.productBadge} ${styles.outOfStockBadge}`}>Out of Stock</span>
                    ) : isLowStock ? (
                      <span className={`${styles.productBadge} ${styles.lowStockBadge}`}>Only {prod.stockRemaining} Left</span>
                    ) : prod.isFeatured ? (
                      <span className={styles.productBadge}>Featured</span>
                    ) : null}
                    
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
                        <Link href={`/product/${prod.id}`} className={styles.btnDetails} title="View Details">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
            <div className={styles.emptyState}>
              <h3 className={styles.emptyTitle}>No Products Found</h3>
              <p>We couldn&apos;t find any handmade goodies matching those criteria.</p>
              {(searchQuery || selectedCategory) && (
                <button
                  className="btn-primary"
                  style={{ marginTop: '1.5rem', padding: '0.5rem 1.5rem' }}
                  onClick={() => {
                    setSelectedCategory('');
                    setSearchQuery('');
                    router.push('/catalog');
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Catalog() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading catalog items...
      </div>
    }>
      <CatalogContent />
    </Suspense>
  );
}
