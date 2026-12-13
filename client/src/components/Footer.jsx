import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { setCategory } from '../store/productsSlice.js';

export default function Footer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function goToCategory(cat) {
    dispatch(setCategory(cat));
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <img src="/images/TechMart.png" alt="TechMart" style={{ height: '54px', width: 'auto' }} />
          <p>
            Powering your world with the latest laptops, smartphones, wearables, audio, and
            gaming gear.
          </p>
        </div>

        <div>
          <h4>Quick Links</h4>
          <ul>
            <li>
              <Link to="/">Shop All</Link>
            </li>
            <li>
              <Link to="/wishlist">Wishlist</Link>
            </li>
            <li>
              <Link to="/cart">Shopping Cart</Link>
            </li>
            <li>
              <Link to="/orders">Order History</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Categories</h4>
          <ul>
            {['Laptops', 'Smartphones', 'Audio', 'Wearables', 'Gaming', 'Accessories'].map(
              (cat) => (
                <li key={cat}>
                  <button type="button" onClick={() => goToCategory(cat)}>
                    {cat}
                  </button>
                </li>
              )
            )}
          </ul>
        </div>

        <div>
          <h4>Customer Care</h4>
          <ul>
            <li>support@techmart.com</li>
            <li>Mon – Sat: 9:00 AM – 8:00 PM</li>
            <li>Free Shipping over ₹5,000</li>
            <li>UPI · RuPay · BHIM · COD</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} TechMart Electronics. All rights reserved.
      </div>
    </footer>
  );
}
