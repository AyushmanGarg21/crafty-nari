'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext.js';
import styles from './page.module.css';

const ORDER_STATUSES = ['Placed', 'Preparing', 'Ready', 'OutForDelivery', 'Delivered'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  // Active side tab: overview, banners, categories, products, orders, users, reviews, settings
  const [activeTab, setActiveTab] = useState('overview');

  // Stats Metrics
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalProducts: 0,
    pendingReviews: 0,
    blockedUsers: 0
  });

  // DB Data lists
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Filters & Search
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [reviewFilter, setReviewFilter] = useState('Unapproved'); // Unapproved, All

  // Loading States
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // banner, category, product, orderStatus, manualOrder
  const [modalMode, setModalMode] = useState('add'); // add, edit
  const [selectedId, setSelectedId] = useState('');

  // 1. Banner Form Inputs
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerDesktopImg, setBannerDesktopImg] = useState('');
  const [bannerMobileImg, setBannerMobileImg] = useState('');
  const [bannerLinkUrl, setBannerLinkUrl] = useState('');
  const [bannerOrder, setBannerOrder] = useState('0');

  // 2. Category Form Inputs
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImg, setCatImg] = useState('');
  const [catBannerImg, setCatBannerImg] = useState('');

  // 3. Product Form Inputs
  const [prodCatId, setProdCatId] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImagesText, setProdImagesText] = useState(''); // Comma-separated URLs
  const [prodStock, setProdStock] = useState('5');
  const [prodSize, setProdSize] = useState('');
  const [prodWeight, setProdWeight] = useState('');
  const [prodIsFeatured, setProdIsFeatured] = useState(false);

  // 4. Order Status Update Form
  const [orderStatus, setOrderStatus] = useState('Placed');
  const [orderAdminNotes, setOrderAdminNotes] = useState('');

  // 5. Manual Order Form Inputs
  const [manualOrderUserId, setManualOrderUserId] = useState('');
  const [manualOrderItems, setManualOrderItems] = useState([]); // [{ productId, name, price, quantity, image }]
  const [manualOrderSelProduct, setManualOrderSelProduct] = useState('');
  const [manualOrderSelQty, setManualOrderSelQty] = useState(1);
  const [manualOrderCustomTotal, setManualOrderCustomTotal] = useState('');
  const [manualOrderNotes, setManualOrderNotes] = useState('');

  // 6. Settings Form Inputs
  const [settingsWhatsapp, setSettingsWhatsapp] = useState('');
  const [settingsEmail, setSettingsEmail] = useState('');
  const [settingsPhone, setSettingsPhone] = useState('');
  const [settingsInsta, setSettingsInsta] = useState('');
  const [settingsFacebook, setSettingsFacebook] = useState('');
  const [settingsAddress, setSettingsAddress] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Secure path level client fallback
  useEffect(() => {
    if (!user || !user.isAdmin) {
      const timeout = setTimeout(() => {
        if (!user || !user.isAdmin) router.push('/');
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [user, router]);

  // Load Dashboard Data
  const loadDashboardData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Fetch Banners
      const banRes = await fetch('/api/banners');
      const banData = await banRes.json();
      if (banData.success) setBanners(banData.banners);

      // Fetch Categories
      const catRes = await fetch('/api/categories');
      const catData = await catRes.json();
      if (catData.success) {
        setCategories(catData.categories);
        if (catData.categories.length > 0) setProdCatId(catData.categories[0].id);
      }

      // Fetch Products
      const prodRes = await fetch('/api/products');
      const prodData = await prodRes.json();
      if (prodData.success) setProducts(prodData.products);

      // Fetch Banners and Settings
      const settingsRes = await fetch('/api/settings');
      const settingsData = await settingsRes.json();
      if (settingsData.success) {
        const s = settingsData.settings;
        setSettingsWhatsapp(s.whatsappPhone);
        setSettingsEmail(s.supportEmail);
        setSettingsPhone(s.contactPhone);
        setSettingsInsta(s.instagramUrl);
        setSettingsFacebook(s.facebookUrl || '');
        setSettingsAddress(s.shopAddress || '');
      }

      // Fetch Orders
      let ordersUrl = `/api/orders?status=${orderStatusFilter}`;
      if (orderSearchQuery) ordersUrl += `&search=${encodeURIComponent(orderSearchQuery)}`;
      const ordRes = await fetch(ordersUrl);
      const ordData = await ordRes.json();
      if (ordData.success) setOrders(ordData.orders);

      // Fetch Users
      let usersUrl = `/api/admin/users`;
      if (userSearchQuery) usersUrl += `?search=${encodeURIComponent(userSearchQuery)}`;
      const userRes = await fetch(usersUrl);
      const userData = await userRes.json();
      if (userData.success) setUsers(userData.users);

      // Fetch Reviews
      const revRes = await fetch('/api/reviews');
      const revData = await revRes.json();
      if (revData.success) setReviews(revData.reviews);

      // Compute metrics
      setStats({
        totalOrders: ordData.success ? ordData.orders.length : 0,
        totalProducts: prodData.success ? prodData.products.length : 0,
        pendingReviews: revData.success ? revData.reviews.filter((r) => !r.isApproved).length : 0,
        blockedUsers: userData.success ? userData.users.filter((u) => u.isBlocked).length : 0
      });

    } catch (err) {
      setErrorMsg('Failed to load administrative console records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.isAdmin) {
      Promise.resolve().then(() => {
        loadDashboardData();
      });
    }
  }, [user, orderStatusFilter, orderSearchQuery, userSearchQuery]);

  if (!user || !user.isAdmin) {
    return (
      <div className="container" style={{ padding: '8rem 0', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Verifying administrative token...</div>
      </div>
    );
  }

  // Generic delete wrapper
  const handleGenericDelete = async (apiPath, id) => {
    if (!confirm('Are you sure you want to delete this item? This action is permanent.')) return;
    setActionLoading(true);
    try {
      const url = apiPath === '/api/products' ? `/api/products/${id}` : `${apiPath}?id=${id}`;
      const res = await fetch(url, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      await loadDashboardData();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 1. Banner CRUD operations
  const openBannerModal = (mode, slide = null) => {
    setModalType('banner');
    setModalMode(mode);
    setErrorMsg('');
    if (mode === 'add') {
      setSelectedId('');
      setBannerTitle('');
      setBannerSubtitle('');
      setBannerDesktopImg('');
      setBannerMobileImg('');
      setBannerLinkUrl('/catalog');
      setBannerOrder('0');
    } else {
      setSelectedId(slide.id);
      setBannerTitle(slide.title);
      setBannerSubtitle(slide.subtitle || '');
      setBannerDesktopImg(slide.desktopImageUrl);
      setBannerMobileImg(slide.mobileImageUrl || '');
      setBannerLinkUrl(slide.linkUrl || '/catalog');
      setBannerOrder(slide.order.toString());
    }
    setIsModalOpen(true);
  };

  const handleBannerSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    const payload = {
      id: selectedId || undefined,
      title: bannerTitle,
      subtitle: bannerSubtitle,
      desktopImageUrl: bannerDesktopImg,
      mobileImageUrl: bannerMobileImg,
      linkUrl: bannerLinkUrl,
      order: parseInt(bannerOrder) || 0
    };

    try {
      const method = modalMode === 'add' ? 'POST' : 'PUT';
      const res = await fetch('/api/banners', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Banner save failed');
      setIsModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 2. Category CRUD operations
  const openCategoryModal = (mode, cat = null) => {
    setModalType('category');
    setModalMode(mode);
    setErrorMsg('');
    if (mode === 'add') {
      setSelectedId('');
      setCatName('');
      setCatDesc('');
      setCatImg('');
      setCatBannerImg('');
    } else {
      setSelectedId(cat.id);
      setCatName(cat.name);
      setCatDesc(cat.description || '');
      setCatImg(cat.imageUrl);
      setCatBannerImg(cat.bannerUrl || '');
    }
    setIsModalOpen(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    const payload = {
      id: selectedId || undefined,
      name: catName,
      description: catDesc,
      imageUrl: catImg,
      bannerUrl: catBannerImg
    };

    try {
      const method = modalMode === 'add' ? 'POST' : 'PUT';
      const res = await fetch('/api/categories', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Category save failed');
      setIsModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Product CRUD operations
  const openProductModal = (mode, prod = null) => {
    setModalType('product');
    setModalMode(mode);
    setErrorMsg('');
    if (mode === 'add') {
      setSelectedId('');
      setProdName('');
      setProdPrice('');
      setProdDesc('');
      setProdImagesText('');
      setProdStock('5');
      setProdSize('');
      setProdWeight('');
      setProdIsFeatured(false);
    } else {
      setSelectedId(prod.id);
      setProdCatId(prod.categoryId);
      setProdName(prod.name);
      setProdPrice(prod.price.toString());
      setProdDesc(prod.description);
      setProdImagesText(prod.images.join(', '));
      setProdStock(prod.stockRemaining.toString());
      setProdSize(prod.size || '');
      setProdWeight(prod.weight || '');
      setProdIsFeatured(prod.isFeatured);
    }
    setIsModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    const images = prodImagesText
      .split(',')
      .map((url) => url.trim())
      .filter((url) => url.length > 0);

    const payload = {
      categoryId: prodCatId,
      name: prodName,
      price: parseFloat(prodPrice),
      description: prodDesc,
      images,
      stockRemaining: parseInt(prodStock) || 0,
      size: prodSize,
      weight: prodWeight,
      isFeatured: prodIsFeatured
    };

    try {
      const url = modalMode === 'add' ? '/api/products' : `/api/products/${selectedId}`;
      const method = modalMode === 'add' ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Product save failed');
      setIsModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 4. Order Status operations
  const openOrderStatusModal = (ord) => {
    setModalType('orderStatus');
    setSelectedId(ord.id);
    setOrderStatus(ord.status);
    setOrderAdminNotes(ord.adminNotes || '');
    setIsModalOpen(true);
  };

  const handleOrderStatusSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedId,
          status: orderStatus,
          adminNotes: orderAdminNotes
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update order');
      setIsModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 5. Manual Order Creation operations
  const openManualOrderModal = () => {
    setModalType('manualOrder');
    setErrorMsg('');
    setManualOrderUserId(users.length > 0 ? users[0].id : '');
    setManualOrderItems([]);
    setManualOrderSelProduct(products.length > 0 ? products[0].id : '');
    setManualOrderSelQty(1);
    setManualOrderCustomTotal('');
    setManualOrderNotes('');
    setIsModalOpen(true);
  };

  const handleAddItemToManualOrder = () => {
    const matched = products.find((p) => p.id === manualOrderSelProduct);
    if (!matched) return;

    // Check if item already exists
    const duplicateIdx = manualOrderItems.findIndex((item) => item.productId === matched.id);
    if (duplicateIdx > -1) {
      const updated = [...manualOrderItems];
      updated[duplicateIdx].quantity += parseInt(manualOrderSelQty);
      setManualOrderItems(updated);
    } else {
      setManualOrderItems([
        ...manualOrderItems,
        {
          productId: matched.id,
          name: matched.name,
          price: matched.price,
          image: matched.images[0],
          size: matched.size,
          quantity: parseInt(manualOrderSelQty)
        }
      ]);
    }
  };

  const calculateItemsSum = () => {
    return manualOrderItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  };

  const handleManualOrderSubmit = async (e) => {
    e.preventDefault();
    if (manualOrderItems.length === 0) {
      setErrorMsg('Please add at least one product item to the order list');
      return;
    }

    setActionLoading(true);
    const finalTotal = manualOrderCustomTotal ? parseFloat(manualOrderCustomTotal) : calculateItemsSum();

    const payload = {
      userId: manualOrderUserId,
      items: manualOrderItems,
      totalPrice: finalTotal,
      status: 'Placed',
      adminNotes: manualOrderNotes
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place manual order');
      setIsModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 6. User Management: Block & Delete
  const handleToggleBlockUser = async (userRecord) => {
    const confirmationMsg = userRecord.isBlocked 
      ? `Are you sure you want to UNBLOCK user ${userRecord.email}?`
      : `Are you sure you want to BLOCK user ${userRecord.email}? Blocked users will be instantly logged out.`;
    
    if (!confirm(confirmationMsg)) return;

    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: userRecord.id,
          isBlocked: !userRecord.isBlocked
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Block status operation failed');
      await loadDashboardData();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewUserOrders = (userRecord) => {
    // Redirection workflow: Switch to orders tab, prefill email search
    setActiveTab('orders');
    setOrderStatusFilter('All');
    setOrderSearchQuery(userRecord.email);
  };

  // 7. Review Approvals
  const handleReviewApproval = async (id, approveState) => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isApproved: approveState })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Approval toggle failed');
      await loadDashboardData();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 8. Site Settings updates
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    setSettingsSuccess('');
    setActionLoading(true);

    const payload = {
      whatsappPhone: settingsWhatsapp,
      supportEmail: settingsEmail,
      contactPhone: settingsPhone,
      instagramUrl: settingsInsta,
      facebookUrl: settingsFacebook,
      shopAddress: settingsAddress
    };

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Settings save failed');
      setSettingsSuccess('Global brand settings updated successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <div className={`${styles.adminLayout} container animate-fade-in`}>
        {/* Sidebar Navigation */}
      <aside className={styles.sidebar}>
        <h3 className={styles.sidebarTitle}>Admin Panel</h3>
        <button className={`${styles.sidebarBtn} ${activeTab === 'overview' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={`${styles.sidebarBtn} ${activeTab === 'banners' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('banners')}>Banners</button>
        <button className={`${styles.sidebarBtn} ${activeTab === 'categories' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('categories')}>Categories</button>
        <button className={`${styles.sidebarBtn} ${activeTab === 'products' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('products')}>Products</button>
        <button className={`${styles.sidebarBtn} ${activeTab === 'orders' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('orders')}>Orders</button>
        <button className={`${styles.sidebarBtn} ${activeTab === 'users' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('users')}>User Directory</button>
        <button className={`${styles.sidebarBtn} ${activeTab === 'reviews' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('reviews')}>Reviews</button>
        <button className={`${styles.sidebarBtn} ${activeTab === 'settings' ? styles.sidebarBtnActive : ''}`} onClick={() => setActiveTab('settings')}>Brand Settings</button>
      </aside>

      {/* Main Panel views */}
      <div className={styles.mainPanel}>
        
        {/* Tab 1 View: Overview */}
        {activeTab === 'overview' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Console Overview</h2>
            </div>
            
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.totalOrders}</div>
                <div className={styles.statLabel}>Active Orders</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.totalProducts}</div>
                <div className={styles.statLabel}>Goods Catalog</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.pendingReviews}</div>
                <div className={styles.statLabel}>Pending Reviews</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.blockedUsers}</div>
                <div className={styles.statLabel}>Blocked Users</div>
              </div>
            </div>

            <div style={{ padding: '2rem', border: '1px dashed var(--border-soft)', borderRadius: '12px', background: 'var(--primary-rose-soft)' }}>
              <h3 style={{ fontFamily: 'var(--font-serif)', marginBottom: '0.5rem', fontWeight: 'bold' }}>Welcome, Administrator</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Use this custom dashboard to control homepage sliders, categorizations, goods inventory levels, and manually generate order paths for your local brand clients. Moderate incoming reviews to keep your public storefront clean and secure.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2 View: Banners */}
        {activeTab === 'banners' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Homepage Slides</h2>
              <button className="btn-primary" onClick={() => openBannerModal('add')}>+ Add Banner</button>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.adminTable}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Subtitle</th>
                    <th>Link URL</th>
                    <th>Sort Order</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.map((ban) => (
                    <tr key={ban.id}>
                      <td><img src={ban.desktopImageUrl} alt="Banner" className={styles.thumbnail} /></td>
                      <td style={{ fontWeight: '600' }}>{ban.title}</td>
                      <td>{ban.subtitle || 'N/A'}</td>
                      <td style={{ fontFamily: 'monospace' }}>{ban.linkUrl}</td>
                      <td>{ban.order}</td>
                      <td>
                        <button className={styles.actionBtn} onClick={() => openBannerModal('edit', ban)}>Edit</button>
                        <button className={`${styles.actionBtn} ${styles.btnDanger}`} onClick={() => handleGenericDelete('/api/banners', ban.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {banners.length === 0 && (
                    <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No carousel sliders. Add one!</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3 View: Categories */}
        {activeTab === 'categories' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Product Categories</h2>
              <button className="btn-primary" onClick={() => openCategoryModal('add')}>+ Add Category</button>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.adminTable}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td><img src={cat.imageUrl} alt={cat.name} className={styles.thumbnail} /></td>
                      <td style={{ fontWeight: '600' }}>{cat.name}</td>
                      <td>{cat.description || 'N/A'}</td>
                      <td>
                        <button className={styles.actionBtn} onClick={() => openCategoryModal('edit', cat)}>Edit</button>
                        <button className={`${styles.actionBtn} ${styles.btnDanger}`} onClick={() => handleGenericDelete('/api/categories', cat.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {categories.length === 0 && (
                    <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No categories configured yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4 View: Products */}
        {activeTab === 'products' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Inventory Catalog</h2>
              <button className="btn-primary" onClick={() => openProductModal('add')}>+ Add Product</button>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.adminTable}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Specs (Size/Wt)</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td><img src={prod.images[0]} alt={prod.name} className={styles.thumbnail} /></td>
                      <td style={{ fontWeight: '600' }}>{prod.name}</td>
                      <td>{prod.category.name}</td>
                      <td style={{ fontWeight: '700' }}>₹{prod.price}</td>
                      <td>{prod.stockRemaining} units</td>
                      <td>{prod.size || 'N/A'} • {prod.weight || 'N/A'}</td>
                      <td>{prod.isFeatured ? '⭐️ Yes' : 'No'}</td>
                      <td>
                        <button className={styles.actionBtn} onClick={() => openProductModal('edit', prod)}>Edit</button>
                        <button className={`${styles.actionBtn} ${styles.btnDanger}`} onClick={() => handleGenericDelete('/api/products', prod.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No products listed yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5 View: Orders */}
        {activeTab === 'orders' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Order Tracking</h2>
              <button className="btn-primary" onClick={openManualOrderModal}>+ Create Manual Order</button>
            </div>

            {/* Filter and search row */}
            <div className={styles.filterRow}>
              <div className={styles.statusTabs}>
                {['All', 'Placed', 'Preparing', 'Ready', 'OutForDelivery', 'Delivered'].map((st) => (
                  <button
                    key={st}
                    className={`${styles.statusTabBtn} ${orderStatusFilter === st ? styles.statusTabBtnActive : ''}`}
                    onClick={() => setOrderStatusFilter(st)}
                  >
                    {st === 'OutForDelivery' ? 'Out for Delivery' : st === 'Placed' ? 'Placed (Pending)' : st}
                  </button>
                ))}
              </div>

              <input
                type="text"
                className={styles.searchBar}
                placeholder="Search Email or Order ID..."
                value={orderSearchQuery}
                onChange={(e) => setOrderSearchQuery(e.target.value)}
              />
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.adminTable}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Order ID</th>
                    <th>Customer Email</th>
                    <th>Customer Name</th>
                    <th>Total Bill</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td>{new Date(ord.createdAt).toLocaleDateString('en-IN')}</td>
                      <td style={{ fontFamily: 'monospace' }}>{ord.id.slice(0, 8)}...</td>
                      <td style={{ fontWeight: '600' }}>{ord.user.email}</td>
                      <td>{ord.user.name || 'Valued Customer'}</td>
                      <td style={{ fontWeight: '700' }}>₹{ord.totalPrice}</td>
                      <td>
                        <span className={`${styles.badgeActive} ${ord.status === 'Placed' ? styles.badgeBlocked : ''}`} style={ord.status === 'Delivered' ? { background: '#dcfce7', color: '#15803d' } : {}}>
                          {ord.status === 'OutForDelivery' ? 'Out For Delivery' : ord.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ord.adminNotes || 'N/A'}</td>
                      <td>
                        <button className={styles.actionBtn} onClick={() => openOrderStatusModal(ord)}>Update Status</button>
                        <button className={`${styles.actionBtn} ${styles.btnDanger}`} onClick={() => handleGenericDelete('/api/orders', ord.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No matching orders found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 6 View: User Directory */}
        {activeTab === 'users' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Customer Registry</h2>
              <input
                type="text"
                className={styles.searchBar}
                placeholder="Search Email or Name..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
              />
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.adminTable}>
                <thead>
                  <tr>
                    <th>Registration Date</th>
                    <th>Email Address</th>
                    <th>Customer Name</th>
                    <th>Address Count</th>
                    <th>Orders Placed</th>
                    <th>Security Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className={u.isBlocked ? styles.blockedRow : ''}>
                      <td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                      <td style={{ fontWeight: '700' }}>{u.email}</td>
                      <td>{u.name || 'Valued Customer'}</td>
                      <td>{u.addresses.length} addresses</td>
                      <td style={{ fontWeight: '600' }}>{u._count.orders} orders</td>
                      <td>
                        {u.isBlocked ? (
                          <span className={styles.badgeBlocked}>Blocked</span>
                        ) : (
                          <span className={styles.badgeActive}>Active</span>
                        )}
                      </td>
                      <td>
                        <button className={styles.actionBtn} onClick={() => handleToggleBlockUser(u)}>
                          {u.isBlocked ? 'Unblock' : 'Block User'}
                        </button>
                        <button className={styles.actionBtn} onClick={() => handleViewUserOrders(u)}>
                          View Orders
                        </button>
                        <button className={`${styles.actionBtn} ${styles.btnDanger}`} onClick={() => handleGenericDelete('/api/admin/users', u.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No registered users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 7 View: Reviews Moderation */}
        {activeTab === 'reviews' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Review Moderation</h2>
              <div className={styles.statusTabs}>
                <button className={`${styles.statusTabBtn} ${reviewFilter === 'Unapproved' ? styles.statusTabBtnActive : ''}`} onClick={() => setReviewFilter('Unapproved')}>Unapproved Only</button>
                <button className={`${styles.statusTabBtn} ${reviewFilter === 'All' ? styles.statusTabBtnActive : ''}`} onClick={() => setReviewFilter('All')}>All Reviews</button>
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.adminTable}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Product</th>
                    <th>User Email</th>
                    <th>Reviewer Name</th>
                    <th>Rating</th>
                    <th>Review Content</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews
                    .filter((r) => reviewFilter === 'All' || !r.isApproved)
                    .map((rev) => (
                      <tr key={rev.id}>
                        <td>{new Date(rev.createdAt).toLocaleDateString('en-IN')}</td>
                        <td style={{ fontWeight: '600' }}>{rev.product.name}</td>
                        <td style={{ fontWeight: '500' }}>{rev.userEmail}</td>
                        <td>{rev.userName}</td>
                        <td style={{ color: 'var(--accent-gold)', fontWeight: '700' }}>{rev.rating} ★</td>
                        <td style={{ maxWidth: '280px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{rev.text}</td>
                        <td>
                          {rev.isApproved ? (
                            <span className={styles.badgeActive}>Approved</span>
                          ) : (
                            <span className={styles.badgeBlocked} style={{ background: '#fef3c7', color: '#d97706' }}>Pending</span>
                          )}
                        </td>
                        <td>
                          {!rev.isApproved ? (
                            <button className={`${styles.actionBtn} ${styles.btnApprove}`} onClick={() => handleReviewApproval(rev.id, true)}>Approve</button>
                          ) : (
                            <button className={styles.actionBtn} style={{ color: '#d97706' }} onClick={() => handleReviewApproval(rev.id, false)}>Disapprove</button>
                          )}
                          <button className={`${styles.actionBtn} ${styles.btnDanger}`} onClick={() => handleGenericDelete('/api/reviews', rev.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  {reviews.filter((r) => reviewFilter === 'All' || !r.isApproved).length === 0 && (
                    <tr><td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No reviews matching this selection.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 8 View: Brand Settings */}
        {activeTab === 'settings' && (
          <div className="animate-fade-in">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Brand Settings</h2>
            </div>

            {settingsSuccess && (
              <div className={styles.badgeActive} style={{ padding: '0.75rem 1rem', fontSize: '0.9rem', width: 'fit-content', borderRadius: '8px', marginBottom: '1.5rem' }}>
                ✓ {settingsSuccess}
              </div>
            )}

            <form onSubmit={handleSettingsSubmit} className={styles.formPanel} style={{ border: 'none', boxShadow: 'none', padding: 0 }}>
              <div className={styles.formGrid}>
                <div className="form-group">
                  <label>WhatsApp Number (Enquiries Redirect)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. +919876543210"
                    value={settingsWhatsapp}
                    onChange={(e) => setSettingsWhatsapp(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Support Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="e.g. support@craftynari.com"
                    value={settingsEmail}
                    onChange={(e) => setSettingsEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Contact Phone (Display in Footer)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. +91 98765 43210"
                    value={settingsPhone}
                    onChange={(e) => setSettingsPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Instagram URL</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="e.g. https://instagram.com/username"
                    value={settingsInsta}
                    onChange={(e) => setSettingsInsta(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Facebook URL (Optional)</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="e.g. https://facebook.com/username"
                    value={settingsFacebook}
                    onChange={(e) => setSettingsFacebook(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Shop/Studio Location Address</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Studio Address details"
                    value={settingsAddress}
                    onChange={(e) => setSettingsAddress(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '2rem' }} disabled={actionLoading}>
                {actionLoading ? 'Updating settings...' : 'Save Brand Settings'}
              </button>
            </form>
          </div>
        )}

      </div>

      </div>

      {/* Editor & Manager Overlay Modals */}
      <div className={`${styles.modalOverlay} ${isModalOpen ? styles.modalOverlayActive : ''}`} onClick={() => setIsModalOpen(false)}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          
          {errorMsg && (
            <div className={styles.badgeBlocked} style={{ display: 'block', padding: '0.6rem', marginBottom: '1rem', borderRadius: '4px', textTransform: 'none' }}>
              ⚠️ {errorMsg}
            </div>
          )}

          {/* 1. Modal: Carousel Banner */}
          {modalType === 'banner' && (
            <form onSubmit={handleBannerSubmit}>
              <h3 className={styles.panelTitle} style={{ marginBottom: '1.25rem' }}>
                {modalMode === 'add' ? 'Add Homepage Slide' : 'Edit Slide Details'}
              </h3>
              <div className="form-group">
                <label>Slide Title</label>
                <input type="text" className="form-input" placeholder="e.g. Preserving Varmala Flowers" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Slide Subtitle</label>
                <input type="text" className="form-input" placeholder="e.g. Handmades with Love" value={bannerSubtitle} onChange={(e) => setBannerSubtitle(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Desktop Banner Image URL</label>
                <input type="text" className="form-input" placeholder="Paste Unsplash or hosted image URL" value={bannerDesktopImg} onChange={(e) => setBannerDesktopImg(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Mobile Banner Image URL (Optional)</label>
                <input type="text" className="form-input" placeholder="Slide crop layout for mobiles" value={bannerMobileImg} onChange={(e) => setBannerMobileImg(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Link Target URL</label>
                <input type="text" className="form-input" placeholder="/catalog or product links" value={bannerLinkUrl} onChange={(e) => setBannerLinkUrl(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Sequence Order</label>
                <input type="number" className="form-input" placeholder="0, 1, 2 for ordering" value={bannerOrder} onChange={(e) => setBannerOrder(e.target.value)} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={actionLoading}>
                  {actionLoading ? 'Saving...' : 'Save slide'}
                </button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          )}

          {/* 2. Modal: Categories */}
          {modalType === 'category' && (
            <form onSubmit={handleCategorySubmit}>
              <h3 className={styles.panelTitle} style={{ marginBottom: '1.25rem' }}>
                {modalMode === 'add' ? 'Create Product Category' : 'Edit Category Details'}
              </h3>
              <div className="form-group">
                <label>Category Name</label>
                <input type="text" className="form-input" placeholder="e.g. Resin Clocks" value={catName} onChange={(e) => setCatName(e.target.value)} required disabled={modalMode === 'edit'} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-input" rows="3" placeholder="Brief details about category items" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Thumbnail Image URL</label>
                <input type="text" className="form-input" placeholder="Category circle image URL" value={catImg} onChange={(e) => setCatImg(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Header Banner Image URL (Optional)</label>
                <input type="text" className="form-input" placeholder="Header banner graphic URL" value={catBannerImg} onChange={(e) => setCatBannerImg(e.target.value)} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={actionLoading}>
                  {actionLoading ? 'Saving...' : 'Save Category'}
                </button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          )}

          {/* 3. Modal: Product */}
          {modalType === 'product' && (
            <form onSubmit={handleProductSubmit}>
              <h3 className={styles.panelTitle} style={{ marginBottom: '1.25rem' }}>
                {modalMode === 'add' ? 'Add Good to Inventory' : 'Edit Product details'}
              </h3>
              <div className="form-group">
                <label>Category</label>
                <select className="form-input" value={prodCatId} onChange={(e) => setProdCatId(e.target.value)} required>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Product Title Name</label>
                <input type="text" className="form-input" placeholder="e.g. Dried Rose Resin Keyring" value={prodName} onChange={(e) => setProdName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Price (₹ INR)</label>
                <input type="number" className="form-input" placeholder="Price tag value" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Product Images (Comma-separated URLs)</label>
                <input type="text" className="form-input" placeholder="URL1, URL2, URL3" value={prodImagesText} onChange={(e) => setProdImagesText(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Stock Remaining</label>
                <input type="number" className="form-input" placeholder="Available units count" value={prodStock} onChange={(e) => setProdStock(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Approx Size (Optional)</label>
                <input type="text" className="form-input" placeholder="e.g. 10x10 inches or Medium" value={prodSize} onChange={(e) => setProdSize(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Approx Weight (Optional)</label>
                <input type="text" className="form-input" placeholder="e.g. 400g" value={prodWeight} onChange={(e) => setProdWeight(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Description Details</label>
                <textarea className="form-input" rows="4" placeholder="Size, materials used, preservation steps..." value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} required />
              </div>
              <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" id="prodFeaturedCheck" checked={prodIsFeatured} onChange={(e) => setProdIsFeatured(e.target.checked)} />
                <label htmlFor="prodFeaturedCheck" style={{ cursor: 'pointer', userSelect: 'none' }}>Pin to &ldquo;Handcrafted Favorites&rdquo; grid</label>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={actionLoading}>
                  {actionLoading ? 'Saving...' : 'Save Product'}
                </button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          )}

          {/* 4. Modal: Order Status update */}
          {modalType === 'orderStatus' && (
            <form onSubmit={handleOrderStatusSubmit}>
              <h3 className={styles.panelTitle} style={{ marginBottom: '1.25rem' }}>
                Update Tracking Status
              </h3>
              <div className="form-group">
                <label>Current Status</label>
                <select className="form-input" value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)}>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>{st === 'OutForDelivery' ? 'Out For Delivery' : st}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Status Update Notes (Prefills tracking status description)</label>
                <textarea className="form-input" rows="4" placeholder="e.g. Flowers drying started. Resins curing process in progress." value={orderAdminNotes} onChange={(e) => setOrderAdminNotes(e.target.value)} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={actionLoading}>
                  {actionLoading ? 'Saving...' : 'Update status'}
                </button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          )}

          {/* 5. Modal: Create Manual Order */}
          {modalType === 'manualOrder' && (
            <form onSubmit={handleManualOrderSubmit}>
              <h3 className={styles.panelTitle} style={{ marginBottom: '1.25rem' }}>
                Create Custom Order
              </h3>
              
              <div className="form-group">
                <label>Target Customer Registry</label>
                <select className="form-input" value={manualOrderUserId} onChange={(e) => setManualOrderUserId(e.target.value)} required>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.email} ({u.name || 'Valued Customer'})</option>
                  ))}
                </select>
              </div>

              {/* Add product item selector */}
              <div style={{ background: 'var(--primary-rose-soft)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-soft)', marginBottom: '1.25rem' }}>
                <h4 style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-dark)' }}>Add Goods</h4>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <select className="form-input" style={{ flex: 2, minWidth: '150px' }} value={manualOrderSelProduct} onChange={(e) => setManualOrderSelProduct(e.target.value)}>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>
                    ))}
                  </select>
                  <input type="number" className="form-input" style={{ flex: 0.5, minWidth: '60px' }} min="1" value={manualOrderSelQty} onChange={(e) => setManualOrderSelQty(e.target.value)} />
                  <button type="button" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }} onClick={handleAddItemToManualOrder}>+ Add</button>
                </div>
              </div>

              {/* Item checklist table */}
              <div style={{ marginBottom: '1.25rem' }}>
                <h4 style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-dark)' }}>Added Items</h4>
                {manualOrderItems.length > 0 ? (
                  <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid var(--border-soft)', borderRadius: '8px' }}>
                    <table className={styles.adminTable} style={{ fontSize: '0.8rem' }}>
                      <tbody>
                        {manualOrderItems.map((item, idx) => (
                          <tr key={idx}>
                            <td>{item.name}</td>
                            <td>₹{item.price} x {item.quantity}</td>
                            <td style={{ fontWeight: '700' }}>₹{item.price * item.quantity}</td>
                            <td>
                              <button type="button" className={`${styles.actionBtn} ${styles.btnDanger}`} onClick={() => setManualOrderItems(manualOrderItems.filter((_, i) => i !== idx))}>Remove</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontStyle: 'italic' }}>No products added to this order bill yet.</p>
                )}
              </div>

              <div className="form-group">
                <label>Auto-Calculated Subtotal: <strong>₹{calculateItemsSum()}</strong></label>
              </div>

              <div className="form-group">
                <label>Override Total Price (INR) - e.g. for custom discounts / taxes</label>
                <input type="number" className="form-input" placeholder={`Defaults to ₹${calculateItemsSum()}`} value={manualOrderCustomTotal} onChange={(e) => setManualOrderCustomTotal(e.target.value)} />
              </div>

              <div className="form-group">
                <label>Handcraft / Preparing Notes</label>
                <textarea className="form-input" rows="2" placeholder="e.g. Varmala flowers received. Customization details pinned." value={manualOrderNotes} onChange={(e) => setManualOrderNotes(e.target.value)} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={actionLoading}>
                  {actionLoading ? 'Creating...' : 'Place Order'}
                </button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          )}

        </div>
      </div>
    </>
  );
}
