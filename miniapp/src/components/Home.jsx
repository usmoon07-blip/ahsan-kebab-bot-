import { useState } from 'react';
import { ArrowRight, UtensilsCrossed, BadgePercent, ScrollText, Phone, Plus } from 'lucide-react';
import { useApp } from '../AppContext';
import { openPhone } from '../telegram';
import StoryViewer from './StoryViewer';

const STORY_IMAGES = ['/uploads/seed/mangal-set.svg', '/uploads/seed/chicken-shashlik.svg', '/uploads/seed/lula-kabob.svg', '/uploads/seed/lamb-shashlik.svg'];

export default function Home() {
  const { t, user, products, fmt, name, goCatalog, setTab, openProduct, addToCart, config } = useApp();
  const [story, setStory] = useState(null);
  const [seen, setSeen] = useState(() => JSON.parse(localStorage.getItem('storiesSeen') || '[]'));

  const firstName = user?.firstName || t.guest;
  const popular = products.filter((p) => p.category !== 'ichimlik' && p.category !== 'garnir').slice(0, 6);
  const promo = products.find((p) => p.category === 'set');
  const hasDiscount = products.some((p) => p.oldPrice && p.oldPrice > p.price);

  const openStory = (i) => {
    setStory(i);
    const next = [...new Set([...seen, i])];
    setSeen(next);
    localStorage.setItem('storiesSeen', JSON.stringify(next));
  };

  const quick = [
    { icon: UtensilsCrossed, label: t.quick.menu, onClick: () => goCatalog('all') },
    { icon: BadgePercent, label: t.quick.offers, onClick: () => goCatalog(hasDiscount ? 'set' : 'all') },
    { icon: ScrollText, label: t.quick.orders, onClick: () => setTab('profile') },
    ...(config?.restaurantPhone ? [{ icon: Phone, label: t.quick.call, onClick: () => openPhone(config.restaurantPhone) }] : []),
  ];

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-bg" />
        <header className="home-header">
          <div className="brand">
            <img src="/logo.svg" alt="" width="38" height="38" />
            <div>
              <div className="brand-name">AHSAN <span>KEBAB</span></div>
              <div className="brand-tag">AUTHENTIC UZBEK MANGAL</div>
            </div>
          </div>
          <button type="button" className="avatar" onClick={() => setTab('profile')} aria-label={t.nav.profile}>
            {firstName.slice(0, 1).toUpperCase()}
          </button>
        </header>

        <div className="greeting">
          <strong>{t.hello(firstName)}</strong>
          <span>{t.welcomeSub}</span>
        </div>

        <div className="stories">
          {t.stories.map((s, i) => (
            <button type="button" key={s.title} className={seen.includes(i) ? 'story seen' : 'story'} onClick={() => openStory(i)}>
              <span className="story-ring"><img src={STORY_IMAGES[i]} alt="" /></span>
              <span className="story-label">{s.title}</span>
            </button>
          ))}
        </div>

        <div className="hero-copy">
          <div className="kicker">{t.heroKicker}</div>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroSub}</p>
          <button type="button" className="btn btn-yellow btn-lg" onClick={() => goCatalog('all')}>
            {t.newOrder}
            <span className="btn-arrow"><ArrowRight size={18} className="flip" /></span>
          </button>
        </div>
      </section>

      <section className="sheet-surface">
        <div className="grabber" />
        <div className="quick">
          {quick.map(({ icon: Icon, label, onClick }, i) => (
            <button type="button" key={label} className="quick-item" onClick={onClick}>
              <span className={i === 0 ? 'quick-icon active' : 'quick-icon'}><Icon size={22} strokeWidth={1.8} /></span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {promo && (
          <button type="button" className="promo" onClick={() => openProduct(promo)}>
            <img src={promo.imageUrl} alt="" />
            <div className="promo-text">
              <strong>{t.promoTitle}</strong>
              <span>{t.promoSub}</span>
              <div className="promo-price">
                <b>{fmt(promo.price)}</b>
                {promo.oldPrice > promo.price && <s>{fmt(promo.oldPrice)}</s>}
              </div>
            </div>
            <span className="circle-btn light"><ArrowRight size={16} className="flip" /></span>
          </button>
        )}

        <div className="section-head">
          <h2>{t.popular}</h2>
          <button type="button" onClick={() => goCatalog('all')}>{t.seeAll}</button>
        </div>
        <div className="h-scroll">
          {popular.map((p) => (
            <div key={p.id} className="mini-card" role="button" tabIndex={0} onClick={() => openProduct(p)} onKeyDown={(e) => e.key === 'Enter' && openProduct(p)}>
              <img src={p.imageUrl} alt="" />
              <div className="mini-card-body">
                <strong>{name(p.name)}</strong>
                <div className="mini-card-row">
                  <span className="price-new">{fmt(p.price)}</span>
                  <button type="button" className="circle-btn" aria-label="+" onClick={(e) => { e.stopPropagation(); addToCart(p); }}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {story !== null && (
        <StoryViewer
          stories={t.stories.map((s, i) => ({ ...s, image: STORY_IMAGES[i] }))}
          start={story}
          onClose={() => setStory(null)}
          onCta={() => {
            setStory(null);
            goCatalog('all');
          }}
          ctaLabel={t.storyCta}
        />
      )}
    </div>
  );
}
