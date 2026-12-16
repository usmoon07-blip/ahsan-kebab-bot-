import { useEffect, useState } from 'react';
import { RotateCcw, Phone } from 'lucide-react';
import { useApp } from '../AppContext';
import { api } from '../api';
import { inTelegram } from '../telegram';
import { LANGS } from '../i18n';
import { CURRENCIES, money } from '../money';

export default function Profile() {
  const { t, lang, setLang, currency, setCurrency, user, name, productById, setQty, cart, setTab } = useApp();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    if (!inTelegram) {
      setOrders([]);
      return;
    }
    api.orders().then(setOrders).catch(() => setOrders([]));
  }, []);

  const reorder = (order) => {
    order.items
      .filter((i) => !i.upsell && productById.has(i.productId))
      .forEach((i) => setQty(i.productId, (cart[i.productId] || 0) + i.qty));
    setTab('cart');
  };

  const fmtDate = (d) => {
    const x = new Date(d);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(x.getDate())}.${pad(x.getMonth() + 1)}.${x.getFullYear()} · ${pad(x.getHours())}:${pad(x.getMinutes())}`;
  };

  const displayName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : t.guest;

  return (
    <div className="page profile">
      <h1 className="page-title serif">{t.profileTitle}</h1>

      <div className="profile-card">
        <div className="avatar big">{displayName.slice(0, 1).toUpperCase()}</div>
        <div>
          <strong>{displayName}</strong>
          {user?.phone && <span dir="ltr"><Phone size={13} /> {user.phone}</span>}
          {user?.username && <span dir="ltr">@{user.username}</span>}
        </div>
      </div>

      <h2 className="block-title">{t.language}</h2>
      <div className="pill-row">
        {LANGS.map((l) => (
          <button type="button" key={l.code} className={lang === l.code ? 'pill active' : 'pill'} onClick={() => setLang(l.code)}>
            <span>{l.flag}</span> {l.label}
          </button>
        ))}
      </div>

      <h2 className="block-title">{t.currency}</h2>
      <div className="pill-row">
        {CURRENCIES.map((c) => (
          <button type="button" key={c} className={currency === c ? 'pill active' : 'pill'} onClick={() => setCurrency(c)}>
            {c === 'UZS' ? "🇺🇿 so'm" : c === 'USD' ? '🇺🇸 $ USD' : '🇸🇦 SAR'}
          </button>
        ))}
      </div>

      <h2 className="block-title">{t.myOrders}</h2>
      {orders === null && <div className="skeleton" />}
      {orders?.length === 0 && <p className="muted">{inTelegram ? t.noOrders : t.openInTelegram}</p>}
      <div className="orders">
        {orders?.map((o) => {
          const rates = { usdRate: o.usdRate, sarRate: o.sarRate };
          return (
            <div className="order-card" key={o.id}>
              <div className="order-head">
                <strong>{t.order} #{o.id}</strong>
                <span className={`status status-${o.status}`}>{t.statuses[o.status]}</span>
              </div>
              <div className="order-date">{fmtDate(o.createdAt)}</div>
              <div className="order-thumbs">
                {o.items.slice(0, 4).map((i) => (
                  <img key={`${i.productId}-${i.upsell}`} src={i.imageUrl} alt="" />
                ))}
              </div>
              <ul className="order-items">
                {o.items.map((i) => (
                  <li key={`${i.productId}-${i.upsell}`}>
                    <span>{name(i.name)} × {i.qty}</span>
                    <span>{money(i.price * i.qty, currency, rates, lang)}</span>
                  </li>
                ))}
              </ul>
              <div className="order-foot">
                <strong>{money(o.total, currency, rates, lang)}</strong>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => reorder(o)}>
                  <RotateCcw size={15} /> {t.reorder}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
