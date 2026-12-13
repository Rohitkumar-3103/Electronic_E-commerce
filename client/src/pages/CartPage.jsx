import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { removeFromCart, updateQuantity } from '../store/cartSlice.js';

export default function CartPage() {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart.items);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 199;
  const total = subtotal + shipping;

  return (
    <main className="container page-pad">
      <div className="modal-header">
        <h1 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShoppingBag size={24} /> Shopping Cart
        </h1>
        <Link to="/" className="btn btn-secondary">
          Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
          <img
            src="/images/empty-cart.png"
            alt="Empty cart"
            style={{ width: '210px', maxWidth: '100%', margin: '0 auto 1rem', display: 'block' }}
          />
          <h2 style={{ marginBottom: '0.4rem' }}>Your cart is empty</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.25rem' }}>
            Looks like you haven&apos;t added any electronics yet.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Electronics
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div style={{ flex: 1 }}>
                  <Link to={`/product/${item.id}`} style={{ fontWeight: 700 }}>
                    {item.name}
                  </Link>
                  <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                    ₹{item.price.toLocaleString('en-IN')} each
                  </div>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() =>
                        dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 700 }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() =>
                        dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <div style={{ fontWeight: 700, minWidth: '80px', textAlign: 'right' }}>
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </div>
                <button
                  type="button"
                  className="cart-delete-btn"
                  onClick={() => dispatch(removeFromCart(item.id))}
                  aria-label="Remove item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="panel" style={{ height: 'fit-content' }}>
            <h2 style={{ marginBottom: '1rem' }}>Order Summary</h2>
            <div style={{ display: 'grid', gap: '0.55rem', fontSize: '0.94rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Shipping (Free over ₹5,000)</span>
                <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 800,
                  fontSize: '1.15rem',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '0.75rem',
                  marginTop: '0.4rem'
                }}
              >
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.25rem' }}
            >
              Proceed to Checkout <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
