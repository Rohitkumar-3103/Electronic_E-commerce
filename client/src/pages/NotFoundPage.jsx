import { ArrowLeft, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="auth-wrapper">
      <div className="panel" style={{ maxWidth: '480px', textAlign: 'center', padding: '2.75rem 2rem' }}>
        <SearchX size={52} color="var(--accent)" style={{ margin: '0 auto 0.75rem' }} />
        <h1 style={{ fontSize: '2.25rem', marginBottom: '0.35rem' }}>404</h1>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Page Not Found</h2>
        <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Shop
        </Link>
      </div>
    </main>
  );
}
