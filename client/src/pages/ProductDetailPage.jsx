import { useState } from 'react';
import { ArrowLeft, Heart, MessageSquare, ShoppingCart, Star } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { addToCart } from '../store/cartSlice.js';
import { addProductReview } from '../store/productsSlice.js';
import { toggleWishlist } from '../store/wishlistSlice.js';

export default function ProductDetailPage({ onNotify }) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const product = useSelector((state) =>
    state.products.items.find((p) => String(p.id) === String(id))
  );
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  if (!product) {
    return (
      <main className="container page-pad">
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Shop
        </Link>
        <p style={{ color: 'var(--muted)', marginTop: '1.5rem' }}>Product not found.</p>
      </main>
    );
  }

  const isWishlisted = wishlistItems.some((i) => i.id === product.id);
  const specsEntries = Object.entries(product.specs || {});
  const reviews = product.reviews || [];

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!user) {
      onNotify?.('Please sign in to post a review');
      return;
    }
    setSubmittingReview(true);
    try {
      await dispatch(
        addProductReview({
          productId: product.id,
          userName: user.name,
          rating,
          comment
        })
      ).unwrap();
      setComment('');
      setRating(5);
      onNotify?.('Review posted!');
    } catch (err) {
      onNotify?.(err.message || 'Failed to post review');
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <main className="container page-pad">
      <Link to="/" className="btn btn-secondary" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="panel detail-grid">
        <img src={product.image} alt={product.name} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
            {product.brand} · {product.category}
          </div>
          <h1 style={{ fontSize: '1.85rem', lineHeight: 1.2 }}>{product.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="price" style={{ fontSize: '1.75rem' }}>
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice > product.price && (
              <span className="original-price">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.9rem' }}>
            <span className="rating" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              {[1, 2, 3, 4, 5].map((n) => {
                const r = Number(product.rating || 5);
                const filled = n <= Math.floor(r);
                const half = !filled && n === Math.floor(r) + 1 && r % 1 >= 0.3;
                return (
                  <Star
                    key={n}
                    size={16}
                    fill={filled ? '#f97316' : half ? '#fdba74' : '#fed7aa'}
                    color={filled ? '#f97316' : half ? '#fb923c' : '#fed7aa'}
                  />
                );
              })}
              <span style={{ marginLeft: '4px', color: 'var(--text)', fontWeight: 600 }}>
                {Number(product.rating || 5).toFixed(1)} ({product.reviewsCount || 0} reviews)
              </span>
            </span>
            <span style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--danger)' }}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <p style={{ color: 'var(--muted)' }}>{product.description}</p>

          {specsEntries.length > 0 && (
            <div className="specs-list">
              <strong style={{ fontSize: '0.92rem' }}>Technical Specifications</strong>
              {specsEntries.map(([key, value]) => (
                <div className="spec-row" key={key}>
                  <span>{key}</span>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              disabled={product.stock <= 0}
              onClick={() => {
                dispatch(addToCart(product));
                onNotify?.(`Added ${product.name} to cart`);
              }}
            >
              <ShoppingCart size={17} />
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>

            <button
              className={`btn btn-secondary wishlist-detail-btn ${isWishlisted ? 'active' : ''}`}
              onClick={() => {
                dispatch(toggleWishlist(product));
                onNotify?.(
                  isWishlisted
                    ? `Removed ${product.name} from wishlist`
                    : `Saved ${product.name} to wishlist`
                );
              }}
            >
              <Heart
                size={17}
                fill={isWishlisted ? '#ef4444' : 'none'}
                color={isWishlisted ? '#ef4444' : 'currentColor'}
              />
              {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
          </div>
        </div>
      </div>

      <section className="panel">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <MessageSquare size={20} color="var(--accent)" /> Customer Reviews ({reviews.length})
        </h2>

        {user ? (
          <form onSubmit={handleReviewSubmit} style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.88rem', color: 'var(--muted)', marginRight: '0.35rem' }}>
                Your Rating:
              </span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} stars`}
                >
                  <Star size={20} fill={n <= rating ? '#f59e0b' : 'none'} color="#f59e0b" />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={2}
              placeholder="Share your experience with this product..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button
              className="btn btn-primary"
              type="submit"
              disabled={submittingReview}
              style={{ width: 'fit-content' }}
            >
              {submittingReview ? 'Posting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <p style={{ color: 'var(--muted)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Sign in
            </Link>{' '}
            to leave a product review.
          </p>
        )}

        {reviews.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            No customer reviews yet. Be the first to review {product.name}!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong>{rev.userName}</strong>
                  <span className="stars">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={13} fill={n <= rev.rating ? '#f59e0b' : 'none'} />
                    ))}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
