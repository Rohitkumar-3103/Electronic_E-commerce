import { Award, CheckCircle2, Cpu, ShieldCheck, Sparkles, Truck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <main className="container page-pad">
      <section className="about-hero-card">
        <div className="about-hero-glow" aria-hidden="true" />
        <div className="about-hero-grid">
          <div className="about-hero-content">
            <div className="about-eyebrow-pill">
              <Zap size={14} /> About TechMart Electronics
            </div>
            <h1 className="about-hero-title">
              Powering Creators, Gamers &amp; Everyday Innovators.
            </h1>
            <p className="about-hero-desc">
              TechMart is a modern electronics e-commerce storefront built to deliver flagship
              laptops, smartphones, smartwatches, studio audio, cameras, and gaming consoles with
              transparent INR pricing, instant UPI/RuPay/BHIM checkout, and real-time order
              tracking.
            </p>
            <div className="about-hero-actions">
              <Link to="/" className="btn btn-primary">
                Explore Products
              </Link>
              <Link to="/contact" className="btn btn-secondary">
                Contact Support
              </Link>
            </div>
          </div>

          <div className="about-hero-showcase">
            <div className="about-showcase-top">
              <img src="/images/TechMart.png" alt="TechMart" className="about-showcase-logo" />
              <span className="about-verified-pill">
                <Sparkles size={13} /> Verified Store
              </span>
            </div>
            <ul className="about-highlights">
              <li>
                <CheckCircle2 size={16} />
                <span>Instant Navi UPI, RuPay, BHIM &amp; COD Checkout</span>
              </li>
              <li>
                <CheckCircle2 size={16} />
                <span>100% Genuine Hardware with Official Brand Warranty</span>
              </li>
              <li>
                <CheckCircle2 size={16} />
                <span>Live Order Tracking &amp; Dedicated Customer Support</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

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
