import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  User,
  UserPlus
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import LampWidget, { LAMP_COLORS } from '../components/LampWidget.jsx';
import { LightParticles, SuccessBurst } from '../components/LightParticles.jsx';
import { apiRequest } from '../api.js';
import {
  clearAuthError,
  completeOAuthLogin,
  loginUser,
  sendSignupOtp,
  socialLoginUser,
  verifySignupOtp
} from '../store/authSlice.js';

const SOCIAL_PROVIDERS = [
  {
    id: 'GitHub',
    label: 'GitHub',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
    )
  },
  {
    id: 'Google',
    label: 'Google',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.46c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.19-2.08H12z"
        />
        <path
          fill="#34A853"
          d="M12 22c2.75 0 5.06-.91 6.75-2.46l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10.2 10.2 0 0 0 12 22z"
        />
        <path
          fill="#4A90E2"
          d="M6.3 13.76A6.14 6.14 0 0 1 5.98 12c0-.61.11-1.21.32-1.76V7.6H2.89A10.2 10.2 0 0 0 1.8 12c0 1.65.4 3.21 1.09 4.4l3.41-2.64z"
        />
        <path
          fill="#FBBC05"
          d="M12 6.04c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 2.99 14.74 2 12 2A10.2 10.2 0 0 0 2.89 7.6l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2z"
        />
      </svg>
    )
  }
];

function maskEmail(email) {
  const [local = '', domain = ''] = String(email).trim().split('@');
  if (!domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}•••@${domain}`;
}

function getPasswordStrength(value) {
  if (!value) return { level: 0, label: '' };
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { level: score, label: labels[score] };
}

function SocialAuthButtons({ loading, onSocialLogin }) {
  return (
    <>
      <div className="social-auth-row">
        {SOCIAL_PROVIDERS.map((provider) => (
          <button
            key={provider.id}
            type="button"
            className="social-auth-btn"
            disabled={loading}
            onClick={() => onSocialLogin(provider.id)}
          >
            {provider.icon}
            {provider.label}
          </button>
        ))}
      </div>
      <div className="social-divider">
        <span>or continue with email</span>
      </div>
    </>
  );
}

function SuccessCheckmarkBadge() {
  return (
    <div className="auth-success-emblem" aria-hidden="true">
      <span className="auth-success-orbit" />
      <span className="auth-success-orbit auth-success-orbit--alt" />
      <span className="auth-success-sparkles" />
      <div className="auth-success-circle">
        <svg className="auth-success-check" viewBox="0 0 52 52" fill="none">
          <path
            d="M14 27.5L22.5 36L38 18"
            stroke="currentColor"
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default function AuthPage({ mode = 'login', onNotify }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, error } = useSelector((state) => state.auth);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [demoOtp, setDemoOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loginSuccess, setLoginSuccess] = useState(null);
  const [lampOn, setLampOn] = useState(false);
  const [panelOn, setPanelOn] = useState(false);
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const [lampColorId, setLampColorId] = useState('auto');
  const [autoColorIndex, setAutoColorIndex] = useState(2);

  useEffect(() => {
    if (!lampOn || lampColorId !== 'auto') return;
    const t = setInterval(() => {
      setAutoColorIndex((idx) => (idx % (LAMP_COLORS.length - 1)) + 1);
    }, 3500);
    return () => clearInterval(t);
  }, [lampOn, lampColorId]);

  // The panel powers up once the light has run down the wire.
  useEffect(() => {
    if (!lampOn) {
      setPanelOn(false);
      return undefined;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setPanelOn(true), reduced ? 0 : 1900);
    return () => clearTimeout(t);
  }, [lampOn]);

  useEffect(() => {
    if (!stageRef.current) return undefined;
    tiltRef.current = {
      rx: gsap.quickTo(stageRef.current, 'rotationX', { duration: 0.5, ease: 'power3.out' }),
      ry: gsap.quickTo(stageRef.current, 'rotationY', { duration: 0.5, ease: 'power3.out' })
    };
    gsap.set(stageRef.current, { transformPerspective: 1200 });
    return () => gsap.killTweensOf(stageRef.current);
  }, []);

  function handleStageMove(e) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
    if (!panelOn || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    tiltRef.current?.ry(((x / rect.width) - 0.5) * 8);
    tiltRef.current?.rx(-((y / rect.height) - 0.5) * 6);
  }

  function handleStageLeave() {
    tiltRef.current?.rx(0);
    tiltRef.current?.ry(0);
  }

  const resolvedLampColor =
    lampColorId === 'auto'
      ? LAMP_COLORS[autoColorIndex] || LAMP_COLORS[1]
      : LAMP_COLORS.find((c) => c.id === lampColorId) || LAMP_COLORS[1];
  const isAuthenticatingRef = useRef(false);
  const otpInputsRef = useRef([]);
  const otpCascadeTimersRef = useRef([]);

  const isRegister = mode === 'register';
  const redirectTo = location.state?.from || '/';
  const strength = getPasswordStrength(registerPassword);
  const otpCode = otpDigits.join('');

  function clearOtpCascade() {
    otpCascadeTimersRef.current.forEach((t) => clearTimeout(t));
    otpCascadeTimersRef.current = [];
  }

  useEffect(() => {
    clearOtpCascade();
    dispatch(clearAuthError());
    setOtpStep(false);
    setOtpDigits(['', '', '', '', '', '']);
    setDemoOtp('');
    setResendCooldown(0);
    setShowLoginPassword(false);
    setShowRegisterPassword(false);
  }, [mode, dispatch]);

  useEffect(() => () => clearOtpCascade(), []);

  // Handle Google / GitHub OAuth callback redirect (?oauthToken=... or ?oauthError=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const oauthToken = params.get('oauthToken');
    const oauthError = params.get('oauthError');
    if (oauthError) {
      onNotify?.(oauthError);
      navigate('/login', { replace: true });
      return;
    }
    if (oauthToken) {
      setLampOn(true);
      setPanelOn(true);
      isAuthenticatingRef.current = true;
      dispatch(completeOAuthLogin(oauthToken)).then((res) => {
        if (completeOAuthLogin.fulfilled.match(res)) {
          setLoginSuccess({
            title: 'Login Successful',
            subtitle: `Welcome back, ${res.payload.name}!`
          });
          onNotify?.(`Welcome back, ${res.payload.name}!`);
        } else {
          isAuthenticatingRef.current = false;
        }
      });
    }
  }, [location.search, dispatch, navigate, onNotify]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (otpStep && isRegister) {
      const timer = setTimeout(() => otpInputsRef.current[0]?.focus(), 180);
      return () => clearTimeout(timer);
    }
  }, [otpStep, isRegister]);

  useEffect(() => {
    if (!user) return;

    const target = user.role === 'admin' && redirectTo === '/' ? '/admin' : redirectTo;

    if (loginSuccess) {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const timer = setTimeout(() => {
        navigate(target, { replace: true });
      }, reducedMotion ? 550 : 2650);
      return () => clearTimeout(timer);
    }

    if (isAuthenticatingRef.current) return;

    navigate(target, { replace: true });
  }, [user, loginSuccess, navigate, redirectTo]);

  function switchMode(nextMode) {
    if (loginSuccess) return;
    const target = nextMode === 'register' ? '/register' : '/login';
    if (location.pathname !== target) {
      navigate(target, { state: location.state });
    }
  }

  async function handleSocialLogin(provider) {
    if (!panelOn) return;
    const key = String(provider || '').toLowerCase();
    try {
      const status = await apiRequest('/auth/oauth/status');
      if (status?.[key]) {
        window.location.href = `/api/auth/${key}`;
        return;
      }
    } catch {
      // Fall back to demo social login if status check fails
    }
    isAuthenticatingRef.current = true;
    const res = await dispatch(socialLoginUser(provider));
    if (socialLoginUser.fulfilled.match(res)) {
      setLoginSuccess({
        title: 'Login Successful',
        subtitle: `Signed in with ${provider}`
      });
      onNotify?.(`Signed in with ${provider}`);
    } else {
      isAuthenticatingRef.current = false;
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    if (!panelOn) return;
    isAuthenticatingRef.current = true;
    const res = await dispatch(loginUser({ email: loginEmail, password: loginPassword }));
    if (loginUser.fulfilled.match(res)) {
      setLoginSuccess({
        title: 'Login Successful',
        subtitle: `Welcome back, ${res.payload.name}!`
      });
      onNotify?.(`Welcome back, ${res.payload.name}!`);
    } else {
      isAuthenticatingRef.current = false;
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    if (!panelOn) return;
    const res = await dispatch(
      sendSignupOtp({ name: registerName, email: registerEmail, password: registerPassword })
    );
    if (sendSignupOtp.fulfilled.match(res)) {
      setOtpStep(true);
      setOtpDigits(['', '', '', '', '', '']);
      setDemoOtp(res.payload?.demoEmailOtp || '');
      setResendCooldown(30);
      onNotify?.(res.payload?.message || 'Verification OTP sent!');
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0 || loading) return;
    dispatch(clearAuthError());
    const res = await dispatch(
      sendSignupOtp({ name: registerName, email: registerEmail, password: registerPassword })
    );
    if (sendSignupOtp.fulfilled.match(res)) {
      setOtpDigits(['', '', '', '', '', '']);
      setDemoOtp(res.payload?.demoEmailOtp || '');
      setResendCooldown(30);
      otpInputsRef.current[0]?.focus();
      onNotify?.('New OTP sent!');
    }
  }

  async function handleOtpVerifySubmit(e) {
    e.preventDefault();
    if (otpCode.length < 6) {
      const firstEmpty = otpDigits.findIndex((d) => !d);
      otpInputsRef.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
      return;
    }
    isAuthenticatingRef.current = true;
    const res = await dispatch(
      verifySignupOtp({
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        emailOtp: otpCode
      })
    );
    if (verifySignupOtp.fulfilled.match(res)) {
      setLoginSuccess({
        title: 'Account Verified!',
        subtitle: `Welcome to TechMart, ${res.payload.name}!`
      });
      onNotify?.(`Welcome to TechMart, ${res.payload.name}!`);
    } else {
      isAuthenticatingRef.current = false;
    }
  }

  function handleOtpChange(index, rawValue) {
    const digit = rawValue.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index, e) {
    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
      } else if (index > 0) {
        otpInputsRef.current[index - 1]?.focus();
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      otpInputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      otpInputsRef.current[index + 1]?.focus();
    }
  }

  function handleOtpPaste(e) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 6) - 1;
    if (focusIdx >= 0) otpInputsRef.current[focusIdx]?.focus();
  }

  function handleDemoOtpFill() {
    if (!demoOtp) return;
    clearOtpCascade();
    const digits = demoOtp.slice(0, 6).split('');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setOtpDigits(Array.from({ length: 6 }, (_, i) => digits[i] || ''));
      otpInputsRef.current[5]?.focus();
      return;
    }
    setOtpDigits(['', '', '', '', '', '']);
    digits.forEach((digit, idx) => {
      const timer = setTimeout(() => {
        setOtpDigits((prev) => {
          const next = [...prev];
          next[idx] = digit;
          return next;
        });
        otpInputsRef.current[idx]?.focus();
      }, idx * 110);
      otpCascadeTimersRef.current.push(timer);
    });
  }

  const isSuccessActive = Boolean(loginSuccess);

  return (
    <main
      className={`auth-wrapper auth-wrapper--lamp ${lampOn ? 'is-lamp-on' : 'is-lamp-off'} ${
        panelOn ? 'is-panel-on' : 'is-panel-off'
      }`}
      style={{
        '--lamp-accent': resolvedLampColor.hex,
        '--lamp-accent-2': resolvedLampColor.hex2
      }}
    >
      <div className="glass-circle" aria-hidden="true" />
      {lampOn && <LightParticles />}
      <div className="auth-lamp-layout">
        <div
          className={`auth-stage ${isRegister ? 'is-register' : 'is-login'} ${
            isSuccessActive ? 'is-success' : ''
          }`}
          ref={stageRef}
          aria-disabled={!panelOn}
          onPointerMove={handleStageMove}
          onPointerLeave={handleStageLeave}
        >
          <span className="panel-power-badge" aria-live="polite">
            <span className="panel-power-dot" />
            {panelOn ? 'ONLINE' : 'OFFLINE'}
          </span>
        <div className="auth-mobile-tabs" role="tablist" aria-label="Authentication mode">
          <span className="auth-mobile-tab-indicator" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`auth-mobile-tab ${!isRegister ? 'is-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`auth-mobile-tab ${isRegister ? 'is-active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Create Account
          </button>
        </div>

        {/* Sign In Panel */}
        <section
          className="auth-panel auth-panel--login"
          aria-hidden={isRegister || isSuccessActive}
          inert={isRegister || isSuccessActive}
        >
          <div className="auth-panel-inner">
            <img src="/images/TechMart.png" alt="TechMart" className="auth-logo auth-logo--hero" />
            <h1 className="auth-heading">Welcome Back</h1>

            <SocialAuthButtons loading={loading} onSocialLogin={handleSocialLogin} />

            <form className="auth-form" onSubmit={handleLoginSubmit}>
              <div className="auth-input-group">
                <label className="sr-only" htmlFor="login-email">
                  Email Address
                </label>
                <Mail size={16} aria-hidden="true" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="Email Address"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>

              <div className="auth-input-group">
                <label className="sr-only" htmlFor="login-password">
                  Password
                </label>
                <Lock size={16} aria-hidden="true" />
                <input
                  id="login-password"
                  name="password"
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  placeholder="Password"
                  className="has-eye-toggle"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-eye-btn"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  title={showLoginPassword ? 'Hide password' : 'Show password'}
                >
                  {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {!isRegister && error && (
                <p className="auth-error-banner" role="alert">
                  {error}
                </p>
              )}

              <div className="auth-forgot-row">
                <Link to="/forgot-password" className="auth-inline-link">
                  Forgot Password?
                </Link>
              </div>

              <button className="auth-submit" type="submit" disabled={loading}>
                <span>{loading && !isRegister ? 'Signing in...' : 'Sign In'}</span>
                <LogIn size={17} aria-hidden="true" />
              </button>
            </form>

            <div className="auth-demo-box">
              <div className="auth-demo-title">
                <Info size={14} aria-hidden="true" /> Demo Login Credentials
              </div>
              <div className="demo-pills">
                <button
                  type="button"
                  className="demo-pill"
                  onClick={() => {
                    setLoginEmail('admin@techmart.com');
                    setLoginPassword('admin123');
                  }}
                >
                  Admin: admin@techmart.com / admin123
                </button>
                <button
                  type="button"
                  className="demo-pill"
                  onClick={() => {
                    setLoginEmail('alex@techmart.com');
                    setLoginPassword('user123');
                  }}
                >
                  User: alex@techmart.com / user123
                </button>
              </div>
            </div>

            <p className="auth-mobile-switch">
              New to TechMart?{' '}
              <button type="button" className="auth-inline-link" onClick={() => switchMode('register')}>
                Create an account
              </button>
            </p>
          </div>
        </section>

        {/* Sign Up Panel */}
        <section
          className="auth-panel auth-panel--register"
          aria-hidden={!isRegister || isSuccessActive}
          inert={!isRegister || isSuccessActive}
        >
          <div className="auth-panel-inner">
            {otpStep ? (
              <div className="auth-otp-view">
                <div className="auth-otp-top-bar" aria-hidden="true" />
                <img src="/images/TechMart.png" alt="TechMart" className="auth-logo auth-logo--otp" />
                <h1 className="auth-heading auth-otp-title">Enter your code</h1>
                <p className="auth-otp-subtitle">
                  We sent a 6-digit code to <strong>{maskEmail(registerEmail)}</strong>
                </p>

                {demoOtp && (
                  <button
                    type="button"
                    className="otp-demo-box auth-otp-demo-btn"
                    onClick={handleDemoOtpFill}
                    title="Click to auto-fill demo OTP"
                  >
                    Demo OTP: <strong>{demoOtp}</strong> (Click to fill)
                  </button>
                )}

                <form className="auth-otp-form" onSubmit={handleOtpVerifySubmit}>
                  <div
                    className={`auth-otp-fan ${otpCode.length === 6 ? 'is-complete' : ''} ${
                      isRegister && error ? 'has-error' : ''
                    }`}
                    role="group"
                    aria-label="6-digit verification code"
                    onPaste={handleOtpPaste}
                  >
                    {otpDigits.map((digit, index) => (
                      <div
                        key={index}
                        className="auth-otp-slot"
                        style={{ '--otp-index': index }}
                      >
                        <input
                          ref={(el) => {
                            otpInputsRef.current[index] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          autoComplete={index === 0 ? 'one-time-code' : 'off'}
                          aria-label={`Digit ${index + 1} of 6`}
                          className={`auth-otp-card ${digit ? 'is-filled' : ''}`}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        />
                      </div>
                    ))}
                  </div>

                  {isRegister && error && (
                    <p className="auth-error-banner" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    className="auth-submit"
                    type="submit"
                    disabled={loading || otpCode.length < 6}
                  >
                    <span>{loading && isRegister ? 'Verifying...' : 'Verify & Create Account'}</span>
                    <ShieldCheck size={17} aria-hidden="true" />
                  </button>
                </form>

                <div className="auth-otp-footer">
                  <span>Didn&apos;t get a code?</span>
                  <button
                    type="button"
                    className="auth-inline-link"
                    disabled={resendCooldown > 0 || loading}
                    onClick={handleResendOtp}
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend'}
                  </button>
                </div>

                <button
                  type="button"
                  className="auth-otp-back"
                  onClick={() => {
                    dispatch(clearAuthError());
                    setOtpStep(false);
                  }}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Edit signup details</span>
                </button>
              </div>
            ) : (
              <>
                <img src="/images/TechMart.png" alt="TechMart" className="auth-logo auth-logo--hero" />
                <h1 className="auth-heading">Create Account</h1>

                <SocialAuthButtons loading={loading} onSocialLogin={handleSocialLogin} />

                <form className="auth-form" onSubmit={handleRegisterSubmit}>
                  <div className="auth-input-group">
                    <label className="sr-only" htmlFor="register-name">
                      Full Name
                    </label>
                    <User size={16} aria-hidden="true" />
                    <input
                      id="register-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Full Name"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                    />
                  </div>

                  <div className="auth-input-group">
                    <label className="sr-only" htmlFor="register-email">
                      Email Address
                    </label>
                    <Mail size={16} aria-hidden="true" />
                    <input
                      id="register-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="username"
                      spellCheck={false}
                      enterKeyHint="next"
                      placeholder="Gmail / Email Address"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                    />
                  </div>

                  <div className="auth-input-group">
                    <label className="sr-only" htmlFor="register-password">
                      Password
                    </label>
                    <Lock size={16} aria-hidden="true" />
                    <input
                      id="register-password"
                      name="new-password"
                      type={showRegisterPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      enterKeyHint="done"
                      placeholder="Create Password (min. 6 chars)"
                      className="has-eye-toggle"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-eye-btn"
                      onClick={() => setShowRegisterPassword((prev) => !prev)}
                      aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                      title={showRegisterPassword ? 'Hide password' : 'Show password'}
                    >
                      {showRegisterPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {registerPassword && (
                    <div className="auth-strength" aria-live="polite">
                      <div className="auth-strength-bars">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`auth-strength-bar ${
                              strength.level >= step ? `is-level-${strength.level}` : ''
                            }`}
                          />
                        ))}
                      </div>
                      <span className="auth-strength-label">{strength.label}</span>
                    </div>
                  )}

                  {isRegister && error && (
                    <p className="auth-error-banner" role="alert">
                      {error}
                    </p>
                  )}

                  <button className="auth-submit" type="submit" disabled={loading}>
                    <span>{loading && isRegister ? 'Sending OTP...' : 'Send Verification OTP'}</span>
                    <UserPlus size={17} aria-hidden="true" />
                  </button>
                </form>

                <p className="auth-mobile-switch">
                  Already have an account?{' '}
                  <button type="button" className="auth-inline-link" onClick={() => switchMode('login')}>
                    Sign In
                  </button>
                </p>
              </>
            )}
          </div>
        </section>

        {/* Desktop 3D Book-Page Flip Overlay */}
        <aside
          className="auth-flip-page"
          aria-hidden={isSuccessActive}
          inert={isSuccessActive}
        >
          <div
            className="auth-flip-face auth-flip-face--front"
            aria-hidden={isRegister}
            inert={isRegister}
          >
            <div className="auth-overlay-glow auth-overlay-glow--one" aria-hidden="true" />
            <div className="auth-overlay-glow auth-overlay-glow--two" aria-hidden="true" />
            <div className="auth-flip-content">
              <div className="auth-flip-icon">
                <UserPlus size={46} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h2>Hello, friend!</h2>
              <p>Enter your personal details and start journey with us</p>
              <button
                type="button"
                className="auth-ghost-btn auth-ghost-btn--lg"
                onClick={() => switchMode('register')}
              >
                <span>Register</span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="auth-flip-face auth-flip-face--back"
            aria-hidden={!isRegister}
            inert={!isRegister}
          >
            <div className="auth-overlay-glow auth-overlay-glow--one" aria-hidden="true" />
            <div className="auth-overlay-glow auth-overlay-glow--two" aria-hidden="true" />
            <div className="auth-flip-content">
              <div className="auth-flip-icon">
                <LogIn size={46} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h2>Welcome Back!</h2>
              <p>To keep connected with us please login with your personal info</p>
              <button
                type="button"
                className="auth-ghost-btn auth-ghost-btn--lg"
                onClick={() => switchMode('login')}
              >
                <span>Log In</span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>

        {isSuccessActive && (
          <div className="auth-success-overlay" role="status" aria-live="polite">
            <SuccessBurst />
            <SuccessCheckmarkBadge />
            <h2>{loginSuccess.title}</h2>
            <p>{loginSuccess.subtitle}</p>
          </div>
        )}
        </div>

        <LampWidget
          isOn={lampOn}
          onToggle={() => setLampOn((v) => !v)}
          activeColorId={lampColorId}
          onSelectColor={(id) => {
            setLampColorId(id);
            if (!lampOn) setLampOn(true);
          }}
          resolvedColor={resolvedLampColor}
        />
      </div>
    </main>
  );
}
