import { useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { api } from '../api.js';

export default function CartDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderSuccess
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!open) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 500 ? 0 : 19;
  const total = subtotal + shipping;

  async function handleCheckout(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        customerName,
        customerEmail,
        shippingAddress,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      });
      setConfirmedOrder(order);
      onClearCart();
      onOrderSuccess();
      setCustomerName('');
      setCustomerEmail('');
      setShippingAddress('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Shopping Cart</h2>
          <button className="btn btn-secondary" onClick={onClose} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        {confirmedOrder ? (
          <div style={{ textAlign: 'center', padding: '2rem 0.5rem' }}>
            <CheckCircle2 size={48} color="#22c55e" style={{ margin: '0 auto 0.75rem' }} />
            <h3>Order Confirmed!</h3>
            <p style={{ color: 'var(--muted)', margin: '0.5rem 0 1rem' }}>
              Order <strong>{confirmedOrder.id}</strong> for{' '}
              <strong>${confirmedOrder.total.toLocaleString()}</strong> has been placed.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setConfirmedOrder(null);
                onClose();
              }}
            >
              Continue Shopping
            </button>
          </div>
        ) : cart.length === 0 ? (
          <p style={{ color: 'var(--muted)', marginTop: '2rem', textAlign: 'center' }}>
            Your cart is empty. Add electronics from the storefront to get started.
          </p>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--accent)' }}>
                      ${(item.price * item.quantity).toLocaleString()}
                    </div>
                    <div className="qty-controls">
                      <button
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontSize: '0.85rem', minWidth: '18px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <button
                    className="btn btn-danger"
                    style={{ padding: '0.45rem' }}
                    onClick={() => onRemove(item.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: '1rem',
                marginBottom: '1rem',
                display: 'grid',
                gap: '0.35rem',
                fontSize: '0.92rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Subtotal</span>
                <span>${subtotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Shipping (Free over $500)</span>
                <span>{shipping === 0 ? 'Free' : `$${shipping}`}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  marginTop: '0.35rem'
                }}
              >
                <span>Total</span>
                <span>${total.toLocaleString()}</span>
              </div>
            </div>

            <form onSubmit={handleCheckout} style={{ display: 'grid', gap: '0.7rem' }}>
              <strong style={{ fontSize: '0.92rem' }}>Express Checkout</strong>
              <input
                required
                placeholder="Full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <input
                required
                type="email"
                placeholder="Email address"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
              <textarea
                required
                rows={2}
                placeholder="Shipping address"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
              {error && (
                <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</p>
              )}
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? 'Placing Order...' : `Place Order ($${total.toLocaleString()})`}
              </button>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}
