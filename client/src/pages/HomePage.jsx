import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid, List, Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../components/ProductCard.jsx';
import { setCategory, setSearchQuery, setSortBy } from '../store/productsSlice.js';

const ITEMS_PER_PAGE = 12;

const HERO_SLIDES = [
  {
    pill: 'NEW LAUNCH 2026',
    title: 'Latest Electronics Collection',
    subtitle: 'Up to 50% Off On Next-Gen Gadgets',
    image: '/images/home.png',
    category: 'All'
  },
  {
    pill: 'PRO AUDIO',
    title: 'Wireless Sound & ANC Gear',
    subtitle: 'Studio Headphones, Earbuds & Party Speakers',
    image: '/images/banners/banner1.jpg',
    category: 'Audio'
  },
  {
    pill: 'CAMERAS & CREATORS',
    title: 'Capture Every Detail in 4K',
    subtitle: 'Mirrorless, DSLR & Creator Laptops',
    image: '/images/banners/banner2.jpg',
    category: 'Cameras'
  },
  {
    pill: 'GAMING & WEARABLES',
    title: 'Upgrade Your Daily Setup',
    subtitle: 'Smartwatches, Consoles & Pro Accessories',
    image: '/images/banners/banner3.jpg',
    category: 'Gaming'
  }
];

const CATEGORY_CARDS = [
  {
    title: 'Audio & Earphones',
    subtitle: 'Enjoy Immersive Sound',
    category: 'Audio',
    image: '/images/category/earphone.png',
    tone: 'tone-dark'
  },
  {
    title: 'Smart Wearables',
    subtitle: 'Track Every Beat',
    category: 'Wearables',
    image: '/images/category/watch.png',
    tone: 'tone-amber'
  },
  {
    title: 'Pro Laptops',
    subtitle: 'Power Your Workflow',
    category: 'Laptops',
    image: '/images/category/macbook.png',
    tone: 'tone-red'
  },
  {
    title: 'Next-Gen Gaming',
    subtitle: 'Play Without Limits',
    category: 'Gaming',
    image: '/images/category/gaming.png',
    tone: 'tone-slate'
  },
  {
    title: 'Wireless Speakers',
    subtitle: 'Room-Filling Bass',
    category: 'Audio',
    image: '/images/category/speaker.png',
    tone: 'tone-green'
  },
  {
    title: 'Flagship Phones',
    subtitle: 'Pro Cameras & 5G',
    category: 'Smartphones',
    image: '/images/category/vr.png',
    tone: 'tone-blue'
  }
];

export default function HomePage({ onNotify }) {
  const dispatch = useDispatch();
  const catalogRef = useRef(null);
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [slide, setSlide] = useState(0);
  const [dealSeconds, setDealSeconds] = useState(5 * 3600 + 42 * 60 + 18);
  const swipeStartX = useRef(null);

  useEffect(() => {
    const t = setInterval(() => {
      setDealSeconds((s) => (s > 0 ? s - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const dealH = String(Math.floor(dealSeconds / 3600)).padStart(2, '0');
  const dealM = String(Math.floor((dealSeconds % 3600) / 60)).padStart(2, '0');
  const dealS = String(dealSeconds % 60).padStart(2, '0');

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);
  const { items, loading, selectedCategory, searchQuery, sortBy } = useSelector(
    (state) => state.products
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(items.map((p) => p.category)))],
    [items]
  );

  const filteredProducts = useMemo(() => {
    let list = [...items];
    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [items, selectedCategory, searchQuery, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, page]);

  return (
    <main className="container">
      <section className="hero">
        <div
          className="hero-banner"
          style={{ backgroundImage: `url('${HERO_SLIDES[slide].image}')`, cursor: 'grab' }}
          onPointerDown={(e) => {
            swipeStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (swipeStartX.current === null) return;
            const diff = e.clientX - swipeStartX.current;
            swipeStartX.current = null;
            if (diff > 45) {
              setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
            } else if (diff < -45) {
              setSlide((s) => (s + 1) % HERO_SLIDES.length);
            }
          }}
        >
          <div className="hero-banner-overlay" />
          <button
            type="button"
            className="hero-arrow hero-arrow-left"
            onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Previous slide"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="hero-banner-content">
            <span className="hero-pill">{HERO_SLIDES[slide].pill}</span>
            <h1>{HERO_SLIDES[slide].title}</h1>
            <p>{HERO_SLIDES[slide].subtitle}</p>
            <button
              type="button"
              className="hero-cta"
              onClick={() => {
                dispatch(setCategory(HERO_SLIDES[slide].category));
                catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Shop Now <ArrowRight size={17} />
            </button>
          </div>

          <button
            type="button"
            className="hero-arrow hero-arrow-right"
            onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
            aria-label="Next slide"
          >
            <ChevronRight size={20} />
          </button>

          <div className="hero-dots">
            {HERO_SLIDES.map((_, idx) => (
              <button
                type="button"
                key={idx}
                className={`hero-dot ${slide === idx ? 'active' : ''}`}
                onClick={() => setSlide(idx)}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="showcase-section">
        <div className="section-head">
          <h2>Shop by Category</h2>
          <p>Jump straight into our curated electronics collections</p>
        </div>
        <div className="cat-showcase-grid">
          {CATEGORY_CARDS.map((card) => (
            <button
              type="button"
              key={card.title}
              className={`cat-showcase-card ${card.tone}`}
              onClick={() => {
                dispatch(setCategory(card.category));
                catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="cat-showcase-text">
                <span>{card.subtitle}</span>
                <h3>{card.title}</h3>
                <span className="cat-showcase-cta">Browse →</span>
              </div>
              <img src={card.image} alt={card.title} loading="lazy" />
            </button>
          ))}
        </div>
      </section>

      <section className="toolbar" ref={catalogRef}>
        <div className="categories">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`cat-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => dispatch(setCategory(cat))}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-sort">
          <div className="search-wrap">
            <Search size={16} />
            <input
              placeholder="Search laptops, phones, audio..."
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            />
          </div>

          <select value={sortBy} onChange={(e) => dispatch(setSortBy(e.target.value))}>
            <option value="">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
              aria-label="Grid view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List view"
              aria-label="List view"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <section className="product-grid" aria-label="Loading products">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div className="skeleton-card" key={idx}>
              <div className="skeleton-box skeleton-img" />
              <div className="skeleton-box skeleton-line short" />
              <div className="skeleton-box skeleton-line" />
              <div className="skeleton-box skeleton-line medium" />
              <div className="skeleton-box skeleton-btn" />
            </div>
          ))}
        </section>
      ) : filteredProducts.length === 0 ? (
        <p style={{ color: 'var(--muted)', padding: '2rem 0' }}>
          No products matched your filter.
        </p>
      ) : (
        <>
          <section className={viewMode === 'list' ? 'product-list-view' : 'product-grid'}>
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} onNotify={onNotify} />
            ))}
          </section>

          {totalPages > 1 && (
            <div className="pagination-bar">
              <button
                type="button"
                className="page-btn"
                disabled={page === 1}
                onClick={() => {
                  setPage((p) => p - 1);
                  catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
                <button
                  type="button"
                  key={num}
                  className={`page-btn ${page === num ? 'active' : ''}`}
                  onClick={() => {
                    setPage(num);
                    catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                disabled={page === totalPages}
                onClick={() => {
                  setPage((p) => p + 1);
                  catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <section
        className="deal-banner"
        style={{ backgroundImage: "url('/images/banners/deal-bg.jpg')" }}
      >
        <div className="deal-banner-overlay" />
        <div className="deal-banner-content">
          <span className="hero-pill">FLASH SALE · LIMITED TIME</span>
          <h2>Weekend Electronics Flash Deals</h2>
          <p>Save up to 35% on flagship laptops, ANC headphones, and smartwatches.</p>
          <div className="deal-timer">
            <span>{dealH}h</span>
            <span>{dealM}m</span>
            <span>{dealS}s</span>
          </div>
          <button
            type="button"
            className="hero-cta"
            onClick={() => {
              dispatch(setCategory('Audio'));
              catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Shop Flash Deals <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </main>
  );
}
