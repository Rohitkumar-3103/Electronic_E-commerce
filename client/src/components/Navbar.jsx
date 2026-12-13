import {
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Search,
  ShoppingBag,
  User
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice.js';
import { setSearchQuery } from '../store/productsSlice.js';

export default function Navbar({ theme, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const searchQuery = useSelector((state) => state.products.searchQuery);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  function handleLogout() {
    dispatch(logout());
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <img src="/images/TechMart.png" alt="TechMart" className="brand-logo" />
        </Link>

        <div className="nav-search">
          <Search size={16} />
          <input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => {
              dispatch(setSearchQuery(e.target.value));
              if (window.location.pathname !== '/') navigate('/');
            }}
          />
        </div>

        <nav className="nav-actions">
          <NavLink to="/" end className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
            Shop
          </NavLink>

          <NavLink to="/about" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>
            About
          </NavLink>

          <NavLink
            to="/wishlist"
            className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
          >
            <Heart size={15} />
            Wishlist
            {wishlistItems.length > 0 && (
              <span className="pill-count">{wishlistItems.length}</span>
            )}
          </NavLink>

          {user && (
            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <User size={15} />
              Profile
            </NavLink>
          )}

          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={15} />
              Admin
            </NavLink>
          )}

          <button
            type="button"
            className={`day-night-toggle ${theme === 'dark' ? 'is-dark' : ''}`}
            onClick={onToggleTheme}
            title="Toggle Light / Dark mode"
            aria-label="Toggle Light / Dark mode"
          >
            <span className="toggle-sky" />
            <span className="toggle-clouds">
              <span />
              <span />
              <span />
            </span>
            <span className="toggle-stars">
              <span />
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="toggle-knob">
              <span className="crater crater-1" />
              <span className="crater crater-2" />
              <span className="crater crater-3" />
            </span>
          </button>

          <NavLink to="/cart" className="nav-pill cart-btn">
            <ShoppingBag size={15} />
            Cart
            <span className="cart-badge">{cartCount}</span>
          </NavLink>

          {user ? (
            <button
              className="nav-pill logout-btn"
              onClick={handleLogout}
              title={`Signed in as ${user.email}`}
            >
              <LogOut size={15} />
              Logout
            </button>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
            >
              <LogIn size={15} />
              Login
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
