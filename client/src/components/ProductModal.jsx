import { ShoppingCart, Star, X } from 'lucide-react';

export default function ProductModal({ product, onClose, onAddToCart }) {
  if (!product) return null;

  const specsEntries = Object.entries(product.specs || {});

  return (
    <div className="overlay center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {product.brand} · {product.category}
            </span>
            <h2 style={{ fontSize: '1.4rem' }}>{product.name}</h2>
          </div>
          <button className="btn btn-secondary" onClick={onClose} aria-label="Close details">
            <X size={18} />
          </button>
        </div>

        <div className="detail-grid">
          <img src={product.image} alt={product.name} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span className="price" style={{ fontSize: '1.65rem' }}>
                ${product.price.toLocaleString()}
              </span>
              {product.originalPrice > product.price && (
                <span className="original-price">
                  ${product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.88rem' }}>
              <span className="rating">
                <Star size={15} fill="currentColor" />
                {product.rating.toFixed(1)} ({product.reviewsCount} reviews)
              </span>
              <span style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--danger)' }}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <p style={{ color: 'var(--muted)', fontSize: '0.94rem' }}>
              {product.description}
            </p>

            {specsEntries.length > 0 && (
              <div className="specs-list">
                <strong style={{ fontSize: '0.9rem' }}>Technical Specifications</strong>
                {specsEntries.map(([key, value]) => (
                  <div className="spec-row" key={key}>
                    <span>{key}</span>
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ marginTop: 'auto' }}
              disabled={product.stock <= 0}
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
            >
              <ShoppingCart size={17} />
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
