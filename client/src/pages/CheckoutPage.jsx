import { useEffect, useState } from 'react';
import { Check, CheckCircle2, CreditCard, Lock, MapPin, Plus, Printer, ShieldCheck, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { addSavedAddress, deleteSavedAddress } from '../store/authSlice.js';
import { clearCart } from '../store/cartSlice.js';
import { placeOrder, verifyRazorpayOrder } from '../store/ordersSlice.js';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage({ onNotify }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const cart = useSelector((state) => state.cart.items);
  const savedAddresses = user?.addresses || [];

  const [selectedAddressId, setSelectedAddressId] = useState(savedAddresses[0]?.id || null);
  const [showNewForm, setShowNewForm] = useState(savedAddresses.length === 0);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || '');
  const [stateName, setStateName] = useState('');
  const [zipCode, setZipCode] = useState(user?.zipCode || '');
  const [country, setCountry] = useState('India');
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState(user?.name || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (!selectedAddressId && savedAddresses.length > 0) {
      setSelectedAddressId(savedAddresses[0].id);
      setShowNewForm(false);
    }
  }, [savedAddresses, selectedAddressId]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 199;
  const total = subtotal + shipping;

  if (placedOrder) {
    return (
      <main className="container page-pad">
        <div className="checkoutPath">
          <div className="checkoutPath-step" completed="true">
            <span className="checkoutPath-icon">
              <MapPin size={18} />
            </span>
            <span className="checkoutPath-label">Shipping Details</span>
          </div>
          <div className="checkoutPath-step" completed="true">
            <span className="checkoutPath-icon">
              <CreditCard size={18} />
            </span>
            <span className="checkoutPath-label">Payment</span>
          </div>
          <div className="checkoutPath-step" completed="true">
            <span className="checkoutPath-icon">
              <CheckCircle2 size={18} />
            </span>
            <span className="checkoutPath-label">Confirmed</span>
          </div>
        </div>

        <div
          className="panel"
          style={{ maxWidth: '520px', margin: '2rem auto', textAlign: 'center', padding: '2.75rem 2rem' }}
        >
          <CheckCircle2 size={58} color="#22c55e" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.65rem', marginBottom: '0.5rem' }}>
            Payment Successful 🎉
          </h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.6rem' }}>
            Thank you for your purchase! Your order <strong>{placedOrder.id}</strong> (₹
            {placedOrder.total.toLocaleString('en-IN')}) has been placed successfully.
          </p>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary no-print"
              style={{ width: '100%' }}
              onClick={() => window.print()}
            >
              <Printer size={16} /> Print Receipt
            </button>
            <Link to="/" className="btn btn-primary no-print" style={{ width: '100%' }}>
              Continue Shopping
            </Link>
            <Link to="/orders" className="btn btn-secondary no-print" style={{ width: '100%' }}>
              View My Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="container page-pad">
        <div className="panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
            Your cart is empty. Add items before checking out.
          </p>
          <Link to="/" className="btn btn-primary">
            Back to Shop
          </Link>
        </div>
      </main>
    );
  }

  async function handleSaveAddress(e) {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const updatedUser = await dispatch(
        addSavedAddress({
          id: user.id,
          addressData: {
            fullName: customerName,
            email: customerEmail,
            address,
            city,
            state: stateName,
            zipCode,
            country
          }
        })
      ).unwrap();
      const newest = updatedUser.addresses[updatedUser.addresses.length - 1];
      if (newest) setSelectedAddressId(newest.id);
      setShowNewForm(false);
      onNotify?.('Address saved!');
    } catch (err) {
      onNotify?.(err.message || 'Failed to save address');
    } finally {
      setSavingAddr(false);
    }
  }

  async function handleCheckout() {
    const activeAddr = savedAddresses.find((a) => a.id === selectedAddressId);
    if (!activeAddr && (!customerName || !customerEmail || !address || !city || !stateName || !zipCode)) {
      onNotify?.('Please select or save a shipping address first.');
      setShowNewForm(true);
      return;
    }

    if (paymentMethod === 'RuPay Card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardName.trim() || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        onNotify?.('Please enter valid RuPay Card details.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const finalName = activeAddr ? activeAddr.fullName : customerName;
      const finalEmail = activeAddr ? activeAddr.email : customerEmail;
      const shippingAddress = activeAddr
        ? `${activeAddr.address}, ${activeAddr.city}, ${activeAddr.state}, ${activeAddr.zipCode}, ${activeAddr.country}`
        : `${address.trim()}, ${city.trim()}, ${stateName.trim()}, ${zipCode.trim()}, ${country.trim()}`;

      if (paymentMethod === 'Razorpay') {
        const orderInit = await apiRequest('/payments/create-order', {
          method: 'POST',
          body: JSON.stringify({
            items: cart.map((i) => ({ productId: i.id, quantity: i.quantity }))
          })
        });

        if (orderInit.configured) {
          const loaded = await loadRazorpayScript();
          if (!loaded || !window.Razorpay) {
            throw new Error('Failed to load Razorpay checkout SDK');
          }

          await new Promise((resolve, reject) => {
            const rzp = new window.Razorpay({
              key: orderInit.keyId,
              amount: orderInit.amount,
              currency: orderInit.currency,
              name: 'TechMart Electronics',
              description: `Order for ${cart.length} item(s)`,
              order_id: orderInit.razorpayOrderId,
              prefill: { name: finalName, email: finalEmail },
              theme: { color: '#4f46e5' },
              handler: async (response) => {
                try {
                  const verifiedOrder = await dispatch(
                    verifyRazorpayOrder({
                      ...response,
                      customerName: finalName,
                      customerEmail: finalEmail,
                      shippingAddress,
                      paymentMethod: 'Razorpay',
                      items: cart.map((i) => ({ productId: i.id, quantity: i.quantity }))
                    })
                  ).unwrap();
                  dispatch(clearCart());
                  setPlacedOrder(verifiedOrder);
                  onNotify?.(`Payment verified! Order ${verifiedOrder.id} placed.`);
                  resolve();
                } catch (err) {
                  reject(err);
                }
              },
              modal: {
                ondismiss: () => reject(new Error('Payment cancelled'))
              }
            });
            rzp.open();
          });
          return;
        }
        onNotify?.('Razorpay test keys not set in server/.env — using standard order placement.');
      }

      const order = await dispatch(
        placeOrder({
          userId: user.id,
          customerName: finalName,
          customerEmail: finalEmail,
          shippingAddress,
          paymentMethod,
          cartItems: cart
        })
      ).unwrap();
      dispatch(clearCart());
      setPlacedOrder(order);
      onNotify?.(`Order ${order.id} placed!`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  }

  const hasAddress = Boolean(savedAddresses.find((a) => a.id === selectedAddressId));

  return (
    <main className="container page-pad">
      <div className="checkoutPath">
        <div
          className="checkoutPath-step"
          completed={hasAddress ? 'true' : undefined}
          active={!hasAddress ? 'true' : undefined}
        >
          <span className="checkoutPath-icon">
            <MapPin size={18} />
          </span>
          <span className="checkoutPath-label">Shipping Details</span>
        </div>
        <div
          className="checkoutPath-step"
          active={hasAddress ? 'true' : undefined}
        >
          <span className="checkoutPath-icon">
            <CreditCard size={18} />
          </span>
          <span className="checkoutPath-label">Payment</span>
        </div>
        <div className="checkoutPath-step">
          <span className="checkoutPath-icon">
            <CheckCircle2 size={18} />
          </span>
          <span className="checkoutPath-label">Confirmed</span>
        </div>
      </div>

      <h1 style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>Checkout</h1>

      <div className="cart-layout">
        <div className="panel" style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2>Saved Addresses</h2>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowNewForm((prev) => !prev)}
            >
              <Plus size={15} /> Add New Address
            </button>
          </div>

          {savedAddresses.length > 0 && (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {savedAddresses.map((addr) => {
                const isSelected = selectedAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    className={`saved-address-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedAddressId(addr.id);
                      setShowNewForm(false);
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div>
                        <strong>{addr.fullName}</strong>
                        <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>{addr.email}</div>
                        <div style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
                          {addr.address}, {addr.city}, {addr.state}, {addr.zipCode}, {addr.country}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.38rem 0.7rem', fontSize: '0.82rem' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(deleteSavedAddress({ id: user.id, addressId: addr.id }));
                          if (selectedAddressId === addr.id) setSelectedAddressId(null);
                          onNotify?.('Address deleted');
                        }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {showNewForm && (
            <form onSubmit={handleSaveAddress} style={{ display: 'grid', gap: '0.85rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              <strong>New Shipping Address</strong>
              <input
                required
                placeholder="Full Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
              <input
                required
                placeholder="Address (Street, Area)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <input
                  required
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <input
                  required
                  placeholder="State"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <input
                  required
                  placeholder="Zip Code"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                />
                <input
                  required
                  placeholder="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </div>
              <button className="btn btn-primary" type="submit" disabled={savingAddr}>
                {savingAddr ? 'Saving...' : 'Save & Continue'}
              </button>
            </form>
          )}

          <div className="payment-box-section">
            <div className="payment-header">
              <h3>Choose Payment Method</h3>
            </div>

            <div className="payment-grid">
              {[
                { id: 'Razorpay', label: 'Razorpay (UPI/Card)', img: '/images/payment/UPI.png' },
                { id: 'UPI Payment', label: 'UPI Payment', img: '/images/payment/UPI.png' },
                { id: 'RuPay Card', label: 'RuPay Card', img: '/images/payment/RuPay.png' },
                { id: 'BHIM UPI', label: 'BHIM UPI', img: '/images/payment/BHIM.png' },
                { id: 'Cash on Delivery', label: 'Cash on Delivery', img: null }
              ].map((m) => {
                const selected = paymentMethod === m.id;
                return (
                  <button
                    type="button"
                    key={m.id}
                    className={`payment-card ${selected ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod(m.id)}
                  >
                    {selected && (
                      <span className="payment-check">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                    <div className="payment-logo-wrap">
                      {m.img ? (
                        <img src={m.img} alt={m.label} />
                      ) : (
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--muted)' }}>
                          COD
                        </span>
                      )}
                    </div>
                    <span className="payment-label">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {['UPI Payment', 'BHIM UPI'].includes(paymentMethod) && (
              <div className="upi-qr-box">
                <img src="/images/payment/upi-qr.jpg" alt="Scan & Pay via UPI QR" />
                <p>
                  <strong>TechMart Electronics</strong> · <code>techmart@upi</code> (Demo)
                </p>
                <p>Scan QR with any bank or UPI app to pay ₹{total.toLocaleString('en-IN')}</p>
              </div>
            )}

            {paymentMethod === 'RuPay Card' && (
              <div className="rupay-card-section">
                <div className="rupay-visual-card">
                  <div className="rupay-card-top">
                    <svg
                      className="rupay-emv-chip-svg"
                      viewBox="0 0 54 38"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="emvGold" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#fde047" />
                          <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                      </defs>
                      <rect
                        x="1.5"
                        y="1.5"
                        width="51"
                        height="35"
                        rx="7"
                        fill="url(#emvGold)"
                        stroke="#3b2f1e"
                        strokeWidth="1.6"
                      />
                      <path
                        d="M 20 1.5 C 23 8 15 11 15 19 C 15 27 23 30 20 36.5 M 34 1.5 C 31 8 39 11 39 19 C 39 27 31 30 34 36.5 M 1.5 13 H 16.5 M 1.5 25 H 16.5 M 37.5 13 H 52.5 M 37.5 25 H 52.5"
                        fill="none"
                        stroke="#3b2f1e"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                    <img src="/images/payment/RuPay.png" alt="RuPay" className="rupay-card-logo" />
                  </div>
                  <div className="rupay-card-number">
                    {(cardNumber.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim()) ||
                      '5144 4232 3123 1232'}
                  </div>
                  <div className="rupay-card-bottom">
                    <div className="rupay-card-holder">
                      {(cardName || 'YOUR NAME HERE').toUpperCase()}
                    </div>
                    <div className="rupay-card-expiry">
                      <small>valid thru</small>
                      <span>{cardExpiry || '11/28'}</span>
                    </div>
                  </div>
                </div>

                <div className="rupay-fields-grid">
                  <label className="rupay-field">
                    <span>Card Number *</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      placeholder="5144 4232 3123 1232"
                      value={cardNumber}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                        setCardNumber(raw.replace(/(.{4})/g, '$1 ').trim());
                      }}
                    />
                  </label>
                  <label className="rupay-field">
                    <span>Name on Card *</span>
                    <input
                      type="text"
                      placeholder="YOUR NAME HERE"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                    />
                  </label>
                  <label className="rupay-field">
                    <span>Expiry Date *</span>
                    <input
                      type="text"
                      maxLength={5}
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setCardExpiry(raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw);
                      }}
                    />
                  </label>
                  <label className="rupay-field">
                    <span>CVC *</span>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="•••"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    />
                  </label>
                </div>
              </div>
            )}

            <button
              className="pay-btn"
              type="button"
              disabled={submitting}
              onClick={handleCheckout}
            >
              {submitting ? 'Processing...' : `Proceed To Pay (₹${total.toLocaleString('en-IN')})`}
              <ShieldCheck size={18} />
            </button>

            <div className="secure-note">
              <Lock size={13} /> 100% Secure Payments
            </div>
          </div>

          <div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/cart')}
            >
              Back to Cart
            </button>
          </div>
        </div>

        <div className="panel" style={{ height: 'fit-content' }}>
          <h2 style={{ marginBottom: '1rem' }}>Items ({cart.length})</h2>
          <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}>
            {cart.map((item) => (
              <div
                key={item.id}
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}
              >
                <span>
                  {item.name} ×{item.quantity}
                </span>
                <strong>₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong>
              </div>
            ))}
          </div>
          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: '0.75rem',
              display: 'grid',
              gap: '0.4rem',
              fontSize: '0.92rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--muted)' }}>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 800,
                fontSize: '1.15rem',
                marginTop: '0.25rem'
              }}
            >
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
