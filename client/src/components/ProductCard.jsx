import { Heart, ShoppingBasket, Star } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { addToCart } from '../store/cartSlice.js';
import { toggleWishlist } from '../store/wishlistSlice.js';

export default function ProductCard({ product, onNotify }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlistItems.some((i) => i.id === product.id);
  const outOfStock = product.stock <= 0;

  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <article className="product-card">
      <div className="product-img-wrap">
        <Link
          to={`/product/${product.id}`}
          style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/images/home.png';
            }}
          />
        </Link>
        {product.badge && <span className="badge">{product.badge}</span>}
        <button
          className={`wishlist-fab ${isWishlisted ? 'active' : ''}`}
          onClick={() => {
            dispatch(toggleWishlist(product));
            onNotify?.(
              isWishlisted
                ? `Removed ${product.name} from wishlist`
                : `Saved ${product.name} to wishlist`
            );
          }}
          aria-label="Toggle wishlist"
        >
          <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-body">
        <span className="product-category">{product.category}</span>

        <Link to={`/product/${product.id}`} className="product-title">
          {product.name}
        </Link>

        <div className="rating-row">
          <span className="stars">
            {[1, 2, 3, 4, 5].map((n) => {
              const rating = Number(product.rating || 5);
              const isFull = n <= Math.floor(rating);
              const isHalf = !isFull && n === Math.floor(rating) + 1 && rating % 1 >= 0.3;

              if (isHalf) {
                return (
                  <span
                    key={n}
                    style={{ position: 'relative', display: 'inline-flex', width: 13, height: 13 }}
                  >
                    <Star size={13} fill="none" />
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '50%',
                        overflow: 'hidden'
                      }}
                    >
                      <Star size={13} fill="#f59e0b" />
                    </span>
                  </span>
                );
              }

              return (
                <Star
                  key={n}
                  size={13}
                  fill={isFull ? '#f59e0b' : 'none'}
                />
              );
            })}
          </span>
          <span>{Number(product.rating || 5).toFixed(1)}</span>
        </div>

        <div className="price-row">
          <span className="price">₹{product.price.toLocaleString('en-IN')}</span>
          {product.originalPrice > product.price && (
            <>
              <span className="original-price">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
              {discount > 0 && <span className="discount-tag">{discount}% OFF</span>}
            </>
          )}
        </div>

        <button
          className="add-cart-full"
          disabled={outOfStock}
          onClick={() => {
            dispatch(addToCart(product));
            onNotify?.(`Added ${product.name} to cart`);
          }}
        >
          <ShoppingBasket size={16} />
          {outOfStock ? 'Sold Out' : 'Add To Cart'}
        </button>
      </div>
    </article>
  );
}
