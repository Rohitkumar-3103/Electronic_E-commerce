import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { addToCart } from '../store/cartSlice.js';
import { removeFromWishlist } from '../store/wishlistSlice.js';

export default function WishlistPage({ onNotify }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);

  return (
    <main className="container page-pad">
      <div className="modal-header">
        <h1 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Heart size={24} color="#ef4444" /> My Wishlist ({wishlistItems.length})
        </h1>
        <Link to="/" className="btn btn-secondary">
          Continue Shopping
        </Link>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
            Your wishlist is empty. Save your favorite electronics to compare or buy later.
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {wishlistItems.map((product) => (
            <article className="product-card" key={product.id}>
              <Link to={`/product/${product.id}`} className="product-img-wrap">
                <img src={product.image} alt={product.name} />
              </Link>
              <div className="product-body">
                <div className="product-meta">
                  <span>
                    {product.brand} · {product.category}
                  </span>
                </div>
                <Link to={`/product/${product.id}`} className="product-title">
                  {product.name}
                </Link>
                <div className="price">₹{product.price.toLocaleString('en-IN')}</div>
                <div className="product-footer" style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto' }}>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={product.stock <= 0}
                    onClick={() => {
                      dispatch(addToCart(product));
                      onNotify?.(`Added ${product.name} to cart`);
                    }}
                  >
                    <ShoppingCart size={15} /> Move to Cart
                  </button>
                  <button
                    type="button"
                    className="cart-delete-btn"
                    onClick={() => {
                      dispatch(removeFromWishlist(product.id));
                      onNotify?.(`Removed ${product.name} from wishlist`);
                    }}
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
