import { useEffect, useState } from 'react';
import { Package, Printer, XCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { fetchOrders, updateOrderStatus } from '../store/ordersSlice.js';
import { fetchProducts } from '../store/productsSlice.js';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { items: orders, loading } = useSelector((state) => state.orders);
  const [printingOrderId, setPrintingOrderId] = useState(null);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  function handlePrintOrder(orderId) {
    setPrintingOrderId(orderId);
    const cleanup = () => {
      setPrintingOrderId(null);
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => {
      window.print();
    }, 60);
  }

  const myOrders =
    user?.role === 'admin'
      ? orders
      : orders.filter((o) => o.userId === user?.id || o.customerEmail === user?.email);

  return (
    <main className="container page-pad">
      <div className="profile-tabs">
        <Link to="/profile" className="cat-chip">
          Profile
        </Link>
        <span className="cat-chip active">Orders</span>
        <Link to="/contact" className="cat-chip">
          Contact
        </Link>
      </div>

      <div className="modal-header">
        <h1 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Package size={24} /> Orders
        </h1>
        <Link to="/" className="btn btn-secondary no-print">
          Continue Shopping
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : myOrders.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
            You have not placed any orders yet.
          </p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {myOrders.map((order) => (
            <div
              className={`panel ${printingOrderId && printingOrderId !== order.id ? 'no-print' : ''}`}
              key={order.id}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '0.85rem'
                }}
              >
                <div>
                  <Link
                    to={`/orders/${order.id}`}
                    style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent)' }}
                  >
                    Order ID: {order.id}
                  </Link>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                    User: {order.customerName} · Email: {order.customerEmail}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {new Date(order.createdAt).toLocaleString()} · {order.paymentMethod || 'UPI'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1.05rem' }}>
                    Amount: ₹{order.total.toLocaleString('en-IN')}
                  </strong>
                  <span className="status-pill">{order.status}</span>
                  <button
                    type="button"
                    className="btn btn-secondary no-print"
                    style={{ padding: '0.32rem 0.65rem', fontSize: '0.8rem' }}
                    onClick={() => handlePrintOrder(order.id)}
                  >
                    <Printer size={14} /> Print Receipt
                  </button>
                  {order.status === 'Processing' && (
                    <button
                      type="button"
                      className="btn btn-danger no-print"
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.8rem' }}
                      onClick={async () => {
                        await dispatch(updateOrderStatus({ id: order.id, status: 'Cancelled' }));
                        dispatch(fetchProducts());
                      }}
                    >
                      <XCircle size={14} /> Cancel Order
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gap: '0.55rem' }}>
                <strong style={{ fontSize: '0.9rem' }}>Products:</strong>
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '10px',
                      background: 'var(--surface-2)',
                      fontSize: '0.9rem'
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
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
