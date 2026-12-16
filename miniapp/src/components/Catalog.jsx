import { Plus } from 'lucide-react';
import { useApp } from '../AppContext';

export default function Catalog() {
  const { t, products, config, category, setCategory, fmt, name, openProduct, addToCart, cart } = useApp();
  const cats = (config?.categories || []).filter((c) => products.some((p) => p.category === c));
  const list = category === 'all' ? products : products.filter((p) => p.category === category);

  return (
    <div className="catalog">
      <section className="catalog-hero">
        <div className="hero-bg" />
        <div className="catalog-hero-text">
          <div className="kicker">{t.catalogKicker}</div>
          <h1>{t.catalogTitle}</h1>
        </div>
      </section>

      <section className="sheet-surface catalog-body">
        <div className="grabber" />
        <div className="chips">
          {['all', ...cats].map((c) => (
            <button type="button" key={c} className={category === c ? 'chip active' : 'chip'} onClick={() => setCategory(c)}>
              {c === 'all' ? t.all : t.categories[c] || c}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="muted center pad">{t.empty}</p>
        ) : (
          <div className="grid">
            {list.map((p) => (
              <div key={p.id} className="food-card" role="button" tabIndex={0} onClick={() => openProduct(p)} onKeyDown={(e) => e.key === 'Enter' && openProduct(p)}>
                <div className="food-img">
                  <img src={p.imageUrl} alt="" loading="lazy" />
                  {p.oldPrice > p.price && <span className="badge-sale">−{Math.round((1 - p.price / p.oldPrice) * 100)}%</span>}
                  {cart[p.id] > 0 && <span className="badge-qty">{cart[p.id]}</span>}
                </div>
                <div className="food-body">
                  <strong>{name(p.name)}</strong>
                  <div className="food-row">
                    <div className="food-prices">
                      {p.oldPrice > p.price && <s>{fmt(p.oldPrice)}</s>}
                      <span className="price-new">{fmt(p.price)}</span>
                    </div>
                    <button type="button" className="circle-btn light" aria-label="+" onClick={(e) => { e.stopPropagation(); addToCart(p); }}>
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
