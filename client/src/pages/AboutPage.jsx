import { Award, Cpu, ShieldCheck, Truck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <main className="container page-pad">
      <div className="panel" style={{ padding: '2.5rem 2rem', marginBottom: '1.5rem' }}>
        <div className="hero-eyebrow">
          <Zap size={14} /> About TechMart Electronics
        </div>
        <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.5rem)', marginBottom: '0.85rem' }}>
          Powering Creators, Gamers &amp; Everyday Innovators.
        </h1>
        <p style={{ color: 'var(--muted)', maxWidth: '720px', fontSize: '1rem', marginBottom: '1.5rem' }}>
          TechMart is a modern electronics e-commerce storefront built to deliver flagship laptops,
          smartphones, smartwatches, studio audio, cameras, and gaming consoles with transparent
          INR pricing, instant UPI/RuPay/BHIM checkout, and real-time order tracking.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
          <Link to="/contact" className="btn btn-secondary">
            Contact Support
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <Cpu size={24} color="var(--accent)" style={{ marginBottom: '0.5rem' }} />
          <span>Curated Catalog</span>
          <strong>44+ Gadgets</strong>
        </div>
        <div className="kpi-card">
          <Truck size={24} color="#10b981" style={{ marginBottom: '0.5rem' }} />
          <span>Fast Delivery</span>
          <strong>Free ₹5,000+</strong>
        </div>
        <div className="kpi-card">
          <ShieldCheck size={24} color="#3b82f6" style={{ marginBottom: '0.5rem' }} />
          <span>Official Warranty</span>
          <strong>100% Genuine</strong>
        </div>
        <div className="kpi-card">
          <Award size={24} color="#f59e0b" style={{ marginBottom: '0.5rem' }} />
          <span>Customer Rating</span>
          <strong>4.8 / 5.0</strong>
        </div>
      </div>
    </main>
  );
}
