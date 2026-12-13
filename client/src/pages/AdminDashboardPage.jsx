import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteUser, fetchUsers, updateUserRole } from '../store/authSlice.js';
import { fetchOrders, updateOrderStatus } from '../store/ordersSlice.js';
import { createProduct, deleteProduct, updateProduct } from '../store/productsSlice.js';

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: 'Laptops',
  price: '',
  originalPrice: '',
  stock: '15',
  badge: '',
  image: '/images/product/macbook.jpg',
  description: ''
};

const STATUS_STYLES = {
  Processing: { bg: 'rgba(245, 158, 11, 0.14)', border: '#f59e0b', color: '#d97706' },
  Shipped: { bg: 'rgba(59, 130, 246, 0.14)', border: '#3b82f6', color: '#2563eb' },
  Delivered: { bg: 'rgba(34, 197, 94, 0.14)', border: '#22c55e', color: '#16a34a' },
  Cancelled: { bg: 'rgba(239, 68, 68, 0.14)', border: '#ef4444', color: '#dc2626' }
};

export default function AdminDashboardPage({ onNotify }) {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const { users, user: currentUser } = useSelector((state) => state.auth);

  const [tab, setTab] = useState('products');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [prodSearch, setProdSearch] = useState('');
  const [prodCat, setProdCat] = useState('All');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (prodCat !== 'All' && p.category !== prodCat) return false;
      if (onlyLowStock && p.stock > 10) return false;
      if (prodSearch.trim()) {
        const q = prodSearch.trim().toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [products, prodCat, onlyLowStock, prodSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.trim().toLowerCase();
        if (
          !String(o.id).toLowerCase().includes(q) &&
          !String(o.customerName).toLowerCase().includes(q) &&
          !String(o.customerEmail).toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchUsers());
  }, [dispatch]);

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  async function handleSaveProduct(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : Number(form.price),
        stock: Math.max(0, Number(form.stock)),
        badge: form.badge.trim(),
        image: form.image.trim() || '/images/product/macbook.jpg',
        description: form.description.trim() || 'High-performance electronic device.'
      };

      if (editingId) {
        await dispatch(updateProduct({ id: editingId, updates: payload })).unwrap();
        onNotify?.('Product updated');
        setEditingId(null);
      } else {
        await dispatch(createProduct(payload)).unwrap();
        onNotify?.('Product added to catalog');
      }
      setForm(EMPTY_FORM);
    } catch (err) {
      onNotify?.(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: String(p.price),
      originalPrice: String(p.originalPrice || p.price),
      stock: String(p.stock),
      badge: p.badge || '',
      image: p.image || '/images/macbook.jpg',
      description: p.description || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main className="container admin-section">
      <div className="modal-header">
        <h1 style={{ fontSize: '1.75rem' }}>Admin Dashboard</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['products', 'users', 'orders'].map((t) => (
            <button
              key={t}
              className={`cat-chip ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
              style={{ textTransform: 'capitalize' }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Total Revenue</span>
          <strong>₹{totalRevenue.toLocaleString('en-IN')}</strong>
        </div>
        <div className="kpi-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="kpi-card">
          <span>Products ({lowStockCount} low stock)</span>
          <strong>{products.length}</strong>
        </div>
        <div className="kpi-card">
          <span>Registered Users</span>
          <strong>{users.length}</strong>
        </div>
      </div>

      {tab === 'products' && (
        <>
          <div className="panel">
            <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={handleSaveProduct}>
              <div className="form-grid">
                <input
                  required
                  placeholder="Product name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <input
                  required
                  placeholder="Brand (e.g. Apple)"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                />
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>Laptops</option>
                  <option>Smartphones</option>
                  <option>Audio</option>
                  <option>Wearables</option>
                  <option>Gaming</option>
                  <option>Accessories</option>
                </select>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Price (₹)"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Original Price"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Stock qty"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
                <input
                  placeholder="Badge (e.g. New, Hot)"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                />
                <div style={{ gridColumn: 'span 2', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  {form.image && (
                    <img
                      src={form.image}
                      alt="Preview"
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '8px',
                        objectFit: 'contain',
                        background: '#ffffff',
                        border: '1px solid var(--border)',
                        padding: '2px',
                        flexShrink: 0
                      }}
                    />
                  )}
                  <input
                    style={{ flex: 1, minWidth: 0 }}
                    placeholder="Image path (e.g. /images/product/macbook.jpg)"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                  />
                  <label className="btn btn-secondary" style={{ cursor: 'pointer', flexShrink: 0, padding: '0.55rem 0.85rem' }}>
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => setForm((f) => ({ ...f, image: String(reader.result || '') }));
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>
              </div>
              <textarea
                rows={2}
                style={{ width: '100%', marginTop: '0.85rem' }}
                placeholder="Product description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.85rem' }}>
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  <Plus size={16} />
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setForm(EMPTY_FORM);
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h2>Product Inventory ({filteredProducts.length})</h2>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="search-wrap">
                  <Search size={15} />
                  <input
                    placeholder="Filter products..."
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    style={{ minWidth: '180px' }}
                  />
                </div>
                <select value={prodCat} onChange={(e) => setProdCat(e.target.value)}>
                  <option value="All">All Categories</option>
                  <option>Laptops</option>
                  <option>Smartphones</option>
                  <option>Audio</option>
                  <option>Wearables</option>
                  <option>Gaming</option>
                  <option>Cameras</option>
                  <option>Accessories</option>
                </select>
                <button
                  type="button"
                  className={`cat-chip ${onlyLowStock ? 'active' : ''}`}
                  onClick={() => setOnlyLowStock((v) => !v)}
                >
                  Low Stock (≤10)
                </button>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={p.image}
                            alt={p.name}
                            style={{
                              width: '42px',
                              height: '42px',
                              borderRadius: '8px',
                              objectFit: 'contain',
                              background: '#ffffff',
                              border: '1px solid var(--border)',
                              padding: '2px',
                              flexShrink: 0
                            }}
                          />
                          <div>
                            <strong>{p.name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.brand}</div>
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>₹{p.price.toLocaleString('en-IN')}</td>
                      <td>
                        <span
                          style={{
                            color: p.stock <= 10 ? 'var(--warning)' : 'var(--success)',
                            fontWeight: 600
                          }}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.6rem' }}
                            onClick={() => startEdit(p)}
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          <button
                            className="btn btn-danger"
                            style={{ padding: '0.35rem 0.6rem' }}
                            onClick={() => {
                              dispatch(deleteProduct(p.id));
                              onNotify?.('Product deleted');
                            }}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'users' && (
        <div className="panel">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} /> User Management ({users.length})
          </h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        value={u.role}
                        disabled={u.id === currentUser?.id}
                        onChange={(e) => {
                          dispatch(updateUserRole({ id: u.id, role: e.target.value }));
                          onNotify?.(`Updated ${u.name}'s role to ${e.target.value}`);
                        }}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '0.35rem 0.6rem' }}
                        disabled={u.id === currentUser?.id}
                        onClick={() => {
                          dispatch(deleteUser(u.id));
                          onNotify?.(`Removed user ${u.name}`);
                        }}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h2>Customer Orders ({filteredOrders.length})</h2>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="search-wrap">
                <Search size={15} />
                <input
                  placeholder="Search order ID or customer..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  style={{ minWidth: '200px' }}
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const st = STATUS_STYLES[order.status] || STATUS_STYLES.Processing;
                  return (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.id}</strong>
                      </td>
                      <td>
                        <div>{order.customerName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                          {order.customerEmail}
                        </div>
                      </td>
                      <td>
                        {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                      </td>
                      <td>₹{Number(order.total).toLocaleString('en-IN')}</td>
                      <td>
                        <select
                          className="status-select"
                          style={{
                            background: st.bg,
                            borderColor: st.border,
                            color: st.color
                          }}
                          value={order.status}
                          onChange={(e) => {
                            dispatch(updateOrderStatus({ id: order.id, status: e.target.value }));
                            onNotify?.(`Order ${order.id} marked ${e.target.value}`);
                          }}
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
