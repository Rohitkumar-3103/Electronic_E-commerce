import { useEffect, useState } from 'react';
import { ArrowUp, Check } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AboutPage from './pages/AboutPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OrderDetailPage from './pages/OrderDetailPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import VerifyEmailPage from './pages/VerifyEmailPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import { fetchProducts } from './store/productsSlice.js';

export default function App() {
  const dispatch = useDispatch();
  const [toast, setToast] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('techmart_theme') || 'light');

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 240);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('techmart_theme', theme);
  }, [theme]);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  return (
    <div>
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <Routes>
        <Route path="/" element={<HomePage onNotify={notify} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage onNotify={notify} />} />
        <Route path="/product/:id" element={<ProductDetailPage onNotify={notify} />} />
        <Route path="/wishlist" element={<WishlistPage onNotify={notify} />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<AuthPage mode="login" onNotify={notify} />} />
        <Route path="/register" element={<AuthPage mode="register" onNotify={notify} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage onNotify={notify} />} />
        <Route path="/verify/:token" element={<VerifyEmailPage onNotify={notify} />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboardPage onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {showScrollTop && (
        <button
          type="button"
          className="scroll-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          title="Back to top"
        >
          <ArrowUp size={20} strokeWidth={2.5} />
        </button>
      )}

      {toast && (
        <div className="toast">
          <span className="toast-icon">
            <Check size={13} strokeWidth={3} />
          </span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
