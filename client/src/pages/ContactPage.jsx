import { useState } from 'react';
import { Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ContactPage({ onNotify }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    onNotify?.('Message sent! Our support team will reply soon.');
  }

  return (
    <main className="container page-pad">
      <div className="profile-tabs">
        <Link to="/profile" className="cat-chip">
          Profile
        </Link>
        <Link to="/orders" className="cat-chip">
          Orders
        </Link>
        <span className="cat-chip active">Contact</span>
      </div>

      <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '38px',
            height: '38px',
            borderRadius: '11px',
            background: 'rgba(99, 102, 241, 0.12)',
            color: 'var(--accent)'
          }}
        >
          <MessageSquare size={20} />
        </span>
        Contact Us
      </h1>
      <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
        Have a question about an order, warranty, or product? Reach out to the TechMart team.
      </p>

      <div className="cart-layout">
        <form className="panel" onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.9rem' }}>
          <h2>Send a Message</h2>
          {sent && (
            <div className="otp-demo-box" style={{ marginBottom: 0 }}>
              Thank you for contacting TechMart! We&apos;ll get back to you within 24 hours.
            </div>
          )}
          <input
            required
            placeholder="Your Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            required
            type="email"
            placeholder="Your Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            required
            placeholder="Subject (e.g. Order Inquiry)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <textarea
            required
            rows={4}
            placeholder="Write your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
            <Send size={16} /> Send Message
          </button>
        </form>

        <div className="panel" style={{ display: 'grid', gap: '1rem', height: 'fit-content' }}>
          <h2>Support Details</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Mail size={18} color="var(--accent)" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.88rem' }}>Email</strong>
              <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>support@techmart.com</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Phone size={18} color="var(--accent)" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.88rem' }}>Phone</strong>
              <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>+91 1800-123-4567</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <MapPin size={18} color="var(--accent)" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.88rem' }}>Headquarters</strong>
              <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                TechMart Hub, Prayagraj, Uttar Pradesh, India
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Clock size={18} color="var(--accent)" />
            <div>
              <strong style={{ display: 'block', fontSize: '0.88rem' }}>Hours</strong>
              <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                Mon – Sat: 9:00 AM – 8:00 PM IST
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
