import { useEffect } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { verifyEmailToken } from '../store/authSlice.js';

export default function VerifyEmailPage({ onNotify }) {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(verifyEmailToken(token)).then((res) => {
        if (verifyEmailToken.fulfilled.match(res)) {
          onNotify?.('Email verified! Welcome to TechMart.');
        }
      });
    }
  }, [token, dispatch]);

  return (
    <main className="auth-wrapper">
      <div className="panel" style={{ maxWidth: '480px', textAlign: 'center', padding: '2.5rem 2rem' }}>
        {loading ? (
          <LoadingSpinner label="Verifying your email..." />
        ) : error ? (
          <>
            <XCircle size={48} color="#ef4444" style={{ margin: '0 auto 0.75rem' }} />
            <h2>Verification Failed</h2>
            <p style={{ color: 'var(--muted)', margin: '0.5rem 0 1.25rem' }}>{error}</p>
            <Link to="/register" className="btn btn-primary">
              Back to Sign Up
            </Link>
          </>
        ) : (
          <>
            <CheckCircle2 size={50} color="#22c55e" style={{ margin: '0 auto 0.75rem' }} />
            <h2>Email Verified!</h2>
            <p style={{ color: 'var(--muted)', margin: '0.5rem 0 1.25rem' }}>
              Welcome, <strong>{user?.name}</strong>. Your account is now verified and active.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
              Start Shopping
            </button>
          </>
        )}
      </div>
    </main>
  );
}
