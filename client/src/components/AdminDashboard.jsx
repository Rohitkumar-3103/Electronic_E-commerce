import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../api.js';

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: 'Laptops',
  price: '',
  originalPrice: '',
  stock: '15',
  badge: '',
  image: '',
  description: ''
};

export default function AdminDashboard({ products, onRefreshProducts, notify }) {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    lowStockCount: 0
  });
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadAdminData() {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        api.getAdminStats(),
        api.getOrders()
      ]);
      setStats(statsRes);
      setOrders(ordersRes.orders || []);
    } catch (err) {
      notify(err.message);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, [products]);

  async function handleCreateProduct(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createProduct({
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : Number(form.price),
        stock: Number(form.stock)
      });
      setForm(EMPTY_FORM);
      notify('Product added to catalog');
      await onRefreshProducts();
      await loadAdminData();
    } catch (err) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(id) {
    try {
      await api.deleteProduct(id);
      notify('Product removed');
      await onRefreshProducts();
      await loadAdminData();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleOrderStatus(id, status) {
    try {
      await api.updateOrderStatus(id, status);
      notify(`Order ${id} marked ${status}`);
      await loadAdminData();
    } catch (err) {
      notify(err.message);
    }
  }

  return (
    <section className="container admin-section">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
        Admin Product & Order Dashboard
      </h1>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Total Revenue</span>
          <strong>${stats.totalRevenue.toLocaleString()}</strong>
        </div>
        <div className="kpi-card">
          <span>Total Orders</span>
          <strong>{stats.totalOrders}</strong>
        </div>
        <div className="kpi-card">
          <span>Catalog Products</span>
          <strong>{stats.totalProducts}</strong>
        </div>
        <div className="kpi-card">
          <span>Low Stock Alerts (≤10)</span>
          <strong>{stats.lowStockCount}</strong>
        </div>
      </div>

      <div className="panel">
        <h2>Add New Electronic Product</h2>
        <form onSubmit={handleCreateProduct}>
          <div className="form-grid">
            <input
              required
              placeholder="Product name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              required
              placeholder="Brand (e.g. AeroTech)"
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
              <option>Monitors</option>
              <option>Tablets</option>
              <option>Wearables</option>
              <option>Cameras</option>
              <option>Accessories</option>
            </select>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder="Price ($)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Original Price (optional)"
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
            <input
              placeholder="Image URL (optional)"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </div>
          <textarea
            rows={2}
            style={{ width: '100%', marginTop: '0.85rem' }}
            placeholder="Short product description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button
            className="btn btn-primary"
            type="submit"
            disabled={saving}
            style={{ marginTop: '0.85rem' }}
          >
            <Plus size={16} />
            {saving ? 'Saving...' : 'Add Product'}
          </button>
        </form>
      </div>

      <div className="panel">
        <h2>Inventory ({products.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.brand}</div>
                  </td>
                  <td>{p.category}</td>
                  <td>${p.price.toLocaleString()}</td>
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
                    <button
                      className="btn btn-danger"
                      style={{ padding: '0.35rem 0.6rem' }}
                      onClick={() => handleDeleteProduct(p.id)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2>Recent Orders ({orders.length})</h2>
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
              {orders.map((order) => (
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
                  <td>${order.total.toLocaleString()}</td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => handleOrderStatus(order.id, e.target.value)}
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
