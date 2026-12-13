import { useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Package, Printer, Truck, XCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { fetchOrders } from '../store/ordersSlice.js';

const STEPS = [
  { key: 'Processing', label: 'Order Placed', icon: Clock },
  { key: 'Shipped', label: 'Shipped', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: CheckCircle2 }
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { items: orders, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    if (orders.length === 0) {
      dispatch(fetchOrders());
    }
  }, [dispatch, orders.length]);

  const order = orders.find((o) => String(o.id) === String(id));

  if (loading && !order) {
    return (
      <main className="container page-pad">
        <LoadingSpinner label="Loading order details..." />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="container page-pad">
        <Link to="/orders" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Orders
        </Link>
        <div className="panel" style={{ marginTop: '1.25rem', textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--muted)' }}>Order not found.</p>
        </div>
      </main>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === order.status);
  const isCancelled = order.status === 'Cancelled';

  return (
    <main className="container page-pad">
      <div className="modal-header no-print">
        <Link to="/orders" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Orders
        </Link>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> Print Receipt
        </button>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.55rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Package size={22} color="var(--accent)" /> Order {order.id}
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
              Placed on {new Date(order.createdAt).toLocaleString()} · {order.paymentMethod || 'UPI'}
            </p>
          </div>
          <span className="status-pill" style={{ height: 'fit-content' }}>
            {order.status}
          </span>
        </div>

        {isCancelled ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.9rem 1rem',
              borderRadius: '12px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              marginBottom: '1.5rem',
              fontWeight: 600
            }}
          >
            <XCircle size={18} /> This order was cancelled.
          </div>
        ) : (
          <div className="checkoutPath" style={{ marginBottom: '1.5rem' }}>
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = currentIdx > idx || order.status === 'Delivered';
              const active = currentIdx === idx && order.status !== 'Delivered';
              return (
                <div
                  key={step.key}
                  className="checkoutPath-step"
                  completed={completed ? 'true' : undefined}
                  active={active ? 'true' : undefined}
                >
                  <span className="checkoutPath-icon">
                    <Icon size={18} />
                  </span>
                  <span className="checkoutPath-label">{step.label}</span>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ padding: '1rem', borderRadius: '12px', background: 'var(--surface-2)' }}>
            <strong style={{ fontSize: '0.88rem' }}>Customer</strong>
            <div style={{ marginTop: '0.35rem', fontSize: '0.92rem' }}>{order.customerName}</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{order.customerEmail}</div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '12px', background: 'var(--surface-2)' }}>
            <strong style={{ fontSize: '0.88rem' }}>Shipping Address</strong>
            <div style={{ marginTop: '0.35rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
              {order.shippingAddress}
            </div>
          </div>
        </div>

        <h3 style={{ marginBottom: '0.75rem' }}>Items</h3>
        <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '1.25rem' }}>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '10px',
                background: 'var(--surface-2)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '8px',
                      objectFit: 'contain',
                      background: '#ffffff',
                      padding: '2px'
                    }}
                  />
                )}
                <span>{item.name}</span>
              </div>
              <strong>
                ₹{item.price.toLocaleString('en-IN')} × {item.quantity}
              </strong>
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem', display: 'grid', gap: '0.35rem', maxWidth: '300px', marginLeft: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--muted)' }}>Subtotal</span>
            <span>₹{Number(order.subtotal || order.total).toLocaleString('en-IN')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--muted)' }}>Shipping</span>
            <span>{order.shipping === 0 ? 'Free' : `₹${order.shipping || 0}`}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.15rem', marginTop: '0.25rem' }}>
            <span>Total</span>
            <span>₹{Number(order.total).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
