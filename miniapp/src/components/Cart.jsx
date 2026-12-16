import { useMemo, useState } from 'react';
import { Minus, Plus, MapPin, Copy, Check, Banknote, CreditCard, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../AppContext';
import { api } from '../api';
import { tg, inTelegram, haptic } from '../telegram';
import { CURRENCIES, money } from '../money';

function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const el = document.createElement('textarea');
  el.value = text;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  el.remove();
  return Promise.resolve();
}

function getLocation() {
  return new Promise((resolve, reject) => {
    const lm = tg?.LocationManager;
    if (inTelegram && lm && tg.isVersionAtLeast?.('8.0')) {
      lm.init(() => {
        if (!lm.isLocationAvailable) return reject(new Error('unavailable'));
        lm.getLocation((loc) => (loc ? resolve({ lat: loc.latitude, lng: loc.longitude }) : reject(new Error('denied'))));
      });
      return;
    }
    if (!navigator.geolocation) return reject(new Error('unavailable'));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 15000 },
    );
  });
}

export default function Cart() {
  const { t, lang, user, setUser, config, rates, currency, fmt, name, products, cartItems, cartSubtotal, setQty, clearCart, goCatalog, setTab } = useApp();
  const upsellProduct = useMemo(
    () => products.find((p) => p.upsellPrice && !cartItems.some((i) => i.product.id === p.id)),
    [products, cartItems],
  );
  const [upsellOn, setUpsellOn] = useState(false);
  const [address, setAddress] = useState(() => localStorage.getItem('address') || '');
  const [location, setLocation] = useState(null);
  const [locState, setLocState] = useState('idle');
  const [phone, setPhone] = useState(user?.phone || '');
  const [comment, setComment] = useState('');
  const [payment, setPayment] = useState('cash');
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const cardEnabled = Boolean(config?.cardNumber);
  const upsellAmount = upsellOn && upsellProduct ? upsellProduct.upsellPrice : 0;
  const subtotal = cartSubtotal + upsellAmount;
  const delivery = config?.deliveryFee || 0;
  const total = subtotal + delivery;

  const locate = async () => {
    setLocState('loading');
    try {
      setLocation(await getLocation());
      setLocState('ok');
      haptic.success();
    } catch {
      setLocState('error');
      haptic.error();
    }
  };

  const copyCard = async () => {
    await copyText(config.cardNumber.replace(/\s/g, ''));
    haptic.success();
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const submit = async () => {
    setError('');
    if (!inTelegram) {
      setError(t.openInTelegram);
      return;
    }
    if (!address.trim() && !location) {
      setError(t.errors.address_required);
      haptic.error();
      return;
    }
    setSending(true);
    try {
      await api.createOrder({
        items: cartItems.map((i) => ({ productId: i.product.id, qty: i.qty })),
        upsellIds: upsellAmount ? [upsellProduct.id] : [],
        phone,
        address,
        location,
        comment,
        paymentMethod: payment,
        currency,
      });
      localStorage.setItem('address', address);
      if (!user?.phone) setUser({ ...user, phone });
      haptic.success();
      clearCart();
      setDone(true);
      setTimeout(() => tg?.close(), 1600);
    } catch (e) {
      haptic.error();
      setError(t.errors[e.code] || t.errors.network);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="success">
        <div className="success-icon"><Check size={40} /></div>
        <h1 className="serif">{t.successTitle}</h1>
        <p>{t.successSub}</p>
        {!inTelegram && <button type="button" className="btn btn-dark" onClick={() => setTab('home')}>{t.nav.home}</button>}
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="page">
        <h1 className="page-title serif">{t.cartTitle}</h1>
        <div className="empty">
          <div className="empty-icon"><ShoppingBag size={34} /></div>
          <strong>{t.cartEmpty}</strong>
          <span>{t.cartEmptySub}</span>
          <button type="button" className="btn btn-dark" onClick={() => goCatalog('all')}>{t.goToMenu}</button>
        </div>
      </div>
    );
  }

  const others = CURRENCIES.filter((c) => c !== currency);

  return (
    <div className="page cart">
      <h1 className="page-title serif">{t.cartTitle}</h1>

      <div className="card-list">
        {cartItems.map(({ product, qty }) => (
          <div className="cart-row" key={product.id}>
            <img src={product.imageUrl} alt="" />
            <div className="cart-row-info">
              <strong>{name(product.name)}</strong>
              <span className="price-new">{fmt(product.price * qty)}</span>
            </div>
            <div className="stepper small">
              <button type="button" onClick={() => setQty(product.id, qty - 1)} aria-label="-">
                {qty === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
              </button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty(product.id, qty + 1)} aria-label="+"><Plus size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {upsellProduct && (
        <label className={upsellOn ? 'upsell on' : 'upsell'}>
          <img src={upsellProduct.imageUrl} alt="" />
          <span className="upsell-text">
            {t.upsell(name(upsellProduct.name), fmt(upsellProduct.upsellPrice))}
            {upsellProduct.price > upsellProduct.upsellPrice && <s>{fmt(upsellProduct.price)}</s>}
          </span>
          <input type="checkbox" className="switch" checked={upsellOn} onChange={(e) => { haptic.tap(); setUpsellOn(e.target.checked); }} />
        </label>
      )}

      <h2 className="block-title">{t.deliveryTitle}</h2>
      <div className="form-card">
        <label className="field">
          <span>{t.address}</span>
          <textarea rows={2} value={address} placeholder={t.addressPh} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <button type="button" className={locState === 'ok' ? 'loc-btn ok' : 'loc-btn'} onClick={locate} disabled={locState === 'loading'}>
          {locState === 'ok' ? <Check size={18} /> : <MapPin size={18} />}
          {locState === 'loading' ? t.locating : locState === 'ok' ? t.located : t.locate}
        </button>
        {locState === 'error' && <div className="hint error">{t.locationError}</div>}
        <label className="field">
          <span>{t.phone}</span>
          <input type="tel" inputMode="tel" dir="ltr" value={phone} placeholder="+998 90 123 45 67" onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="field">
          <span>{t.comment}</span>
          <input type="text" value={comment} placeholder={t.commentPh} onChange={(e) => setComment(e.target.value)} />
        </label>
      </div>

      <h2 className="block-title">{t.payment}</h2>
      <div className="segmented">
        <button type="button" className={payment === 'cash' ? 'active' : ''} onClick={() => setPayment('cash')}>
          <Banknote size={18} /> {t.cash}
        </button>
        <button type="button" className={payment === 'card' ? 'active' : ''} onClick={() => cardEnabled && setPayment('card')} disabled={!cardEnabled}>
          <CreditCard size={18} /> {t.card}
        </button>
      </div>
      {!cardEnabled && <div className="hint">{t.cardOff}</div>}
      {payment === 'card' && cardEnabled && (
        <div className="bank-card">
          <div className="bank-card-top">
            <img src="/logo.svg" alt="" width="30" height="30" />
            <span>AHSAN KEBAB</span>
          </div>
          <p>{t.cardNote}</p>
          <div className="bank-card-number" dir="ltr">{config.cardNumber}</div>
          {config.cardHolder && <div className="bank-card-holder" dir="ltr">{config.cardHolder}</div>}
          <button type="button" className="btn btn-yellow btn-sm" onClick={copyCard}>
            {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? t.copied : t.copy}
          </button>
        </div>
      )}

      <div className="summary">
        <div><span>{t.subtotal}</span><span>{fmt(subtotal)}</span></div>
        <div><span>{t.deliveryFee}</span><span>{fmt(delivery)}</span></div>
        <div className="summary-total"><span>{t.total}</span><strong>{fmt(total)}</strong></div>
        <div className="summary-alt" dir="ltr">{others.map((c) => money(total, c, rates, lang)).join('  ·  ')}</div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="sticky-cta">
        <button type="button" className="btn btn-dark btn-block" onClick={submit} disabled={sending}>
          <span>{sending ? t.sending : t.confirm}</span>
          <span className="divider" />
          <span>{fmt(total)}</span>
        </button>
      </div>
    </div>
  );
}
