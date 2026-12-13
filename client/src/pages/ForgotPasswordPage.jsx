import { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api.js';

export default function ForgotPasswordPage({ onNotify }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const initialCode = searchParams.get('code') || '';

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState(initialCode);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(initialEmail && initialCode ? 2 : 1);
  const [demoCode, setDemoCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSendCode(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setDemoCode(res.demoResetCode);
      setStep(2);
      onNotify?.('Reset code sent to your email!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, code, newPassword })
      });
      onNotify?.('Password updated! Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-wrapper">
      <div className="auth-card">
        <img src="/images/TechMart.png" alt="TechMart" className="auth-logo" />
        <h1>Forgot Password</h1>
        <p className="auth-sub">
          {step === 1
            ? 'Enter your email to receive a 6-digit password reset code'
            : 'Enter the reset code and choose your new password'}
        </p>

        {step === 1 ? (
          <form onSubmit={handleSendCode} style={{ display: 'grid', gap: '0.9rem' }}>
            <div className="auth-input-group">
              <Mail size={16} />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {error && <p style={{ color: '#fca5a5', fontSize: '0.86rem' }}>{error}</p>}
            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Code'}
              <KeyRound size={17} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} style={{ display: 'grid', gap: '0.9rem' }}>
            {demoCode && (
              <div className="otp-demo-box" style={{ marginBottom: 0 }}>
                Demo Reset Code: <strong>{demoCode}</strong>
              </div>
            )}
            <div className="auth-input-group">
              <KeyRound size={16} />
              <input
                required
                maxLength={6}
                inputMode="numeric"
                placeholder="6-digit Reset Code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            <div className="auth-input-group">
              <Lock size={16} />
              <input
                required
                type={showPassword ? 'text' : 'password'}
                minLength={6}
                placeholder="New Password"
                style={{ paddingRight: '2.75rem' }}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && <p style={{ color: '#fca5a5', fontSize: '0.86rem' }}>{error}</p>}
            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
              <ShieldCheck size={17} />
            </button>
          </form>
        )}

        <p style={{ marginTop: '1.35rem', fontSize: '0.88rem', color: '#94a3b8' }}>
          Remembered your password?{' '}
          <Link to="/login" style={{ color: '#818cf8', fontWeight: 600 }}>
            Back to Login
          </Link>
        </p>
      </div>
    </main>
  );
}
