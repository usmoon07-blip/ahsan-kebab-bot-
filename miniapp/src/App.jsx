import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppContext } from './AppContext';
import { api } from './api';
import { getDict, tr } from './i18n';
import { money } from './money';
import { tg, inTelegram, setHeader, storageGet, storageSet, haptic } from './telegram';
import Onboarding from './components/Onboarding';
import Home from './components/Home';
import Catalog from './components/Catalog';
import Cart from './components/Cart';
import Profile from './components/Profile';
import BottomNav from './components/BottomNav';
import ProductSheet from './components/ProductSheet';

const LANGS = ['uz', 'ru', 'en', 'ar'];

function detectLang() {
  const saved = localStorage.getItem('lang');
  if (LANGS.includes(saved)) return saved;
  const code = (tg?.initDataUnsafe?.user?.language_code || navigator.language || 'uz').slice(0, 2);
  return LANGS.includes(code) ? code : 'uz';
}

function loadCart() {
  try {
    const c = JSON.parse(localStorage.getItem('cart') || '{}');
    return c && typeof c === 'object' ? c : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [stage, setStage] = useState('loading');
  const [config, setConfig] = useState(null);
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [lang, setLangState] = useState(detectLang);
  const [currency, setCurrencyState] = useState(() => localStorage.getItem('currency') || 'UZS');
  const [tab, setTab] = useState('home');
  const [category, setCategory] = useState('all');
  const [cart, setCart] = useState(loadCart);
  const [sheet, setSheet] = useState(null);
  const [toast, setToast] = useState(null);
  const [loadError, setLoadError] = useState(false);

  const t = getDict(lang);
  const rates = useMemo(() => ({ usdRate: config?.usdRate || 1, sarRate: config?.sarRate || 1 }), [config]);
  const fmt = useCallback((uzs, cur = currency) => money(uzs, cur, rates, lang), [currency, rates, lang]);
  const name = useCallback((field) => tr(field, lang), [lang]);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const [cfg, list, me, onboarded] = await Promise.all([
        api.config(),
        api.products(),
        inTelegram ? api.me().catch(() => null) : Promise.resolve(null),
        storageGet('onboarded'),
      ]);
      setConfig(cfg);
      setProducts(list);
      if (me) {
        setUser(me);
        if (!localStorage.getItem('lang') && LANGS.includes(me.language)) setLangState(me.language);
        if (!localStorage.getItem('currency') && me.currency) setCurrencyState(me.currency);
      }
      setStage(onboarded ? 'app' : 'onboarding');
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Til yo'nalishi (arab tili — o'ngdan chapga)
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Telegram header rangi
  useEffect(() => {
    const dark = stage === 'onboarding' || (stage === 'app' && (tab === 'home' || tab === 'catalog'));
    setHeader(dark ? '#0c0907' : '#ffffff');
  }, [stage, tab]);

  // Telegram "Orqaga" tugmasi
  useEffect(() => {
    const back = tg?.BackButton;
    if (!back) return undefined;
    const visible = Boolean(sheet) || tab !== 'home';
    if (visible) back.show();
    else back.hide();
    const handler = () => {
      if (sheet) setSheet(null);
      else setTab('home');
    };
    back.onClick(handler);
    return () => back.offClick(handler);
  }, [sheet, tab]);

  const showToast = useCallback((text) => {
    setToast(text);
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => setToast(null), 1800);
  }, []);

  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ product: productById.get(Number(id)), qty }))
        .filter((i) => i.product && i.qty > 0),
    [cart, productById],
  );
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const cartSubtotal = cartItems.reduce((s, i) => s + i.product.price * i.qty, 0);

  const setQty = useCallback((id, qty) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(qty, 50);
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (product, qty = 1) => {
      haptic.tap();
      setCart((c) => ({ ...c, [product.id]: Math.min((c[product.id] || 0) + qty, 50) }));
      showToast(`${t.added}: ${tr(product.name, lang)}`);
    },
    [showToast, t, lang],
  );

  const clearCart = useCallback(() => setCart({}), []);

  const setLang = useCallback((l) => {
    setLangState(l);
    localStorage.setItem('lang', l);
    if (inTelegram) api.updateMe({ language: l }).then(setUser).catch(() => {});
  }, []);

  const setCurrency = useCallback((c) => {
    setCurrencyState(c);
    localStorage.setItem('currency', c);
    if (inTelegram) api.updateMe({ currency: c }).then(setUser).catch(() => {});
  }, []);

  const finishOnboarding = () => {
    storageSet('onboarded', '1');
    setStage('app');
  };

  const goCatalog = (cat = 'all') => {
    setCategory(cat);
    setTab('catalog');
    window.scrollTo(0, 0);
  };

  const ctx = {
    t, lang, setLang, currency, setCurrency, config, rates, fmt, name,
    products, productById, user, setUser,
    tab, setTab, category, setCategory, goCatalog,
    cart, cartItems, cartCount, cartSubtotal, setQty, addToCart, clearCart,
    openProduct: setSheet, showToast,
  };

  if (loadError) {
    return (
      <div className="center-screen">
        <img src="/logo.svg" alt="" width="72" height="72" />
        <p>{t.errors.network}</p>
        <button type="button" className="btn btn-dark" onClick={load}>↻</button>
      </div>
    );
  }

  if (stage === 'loading') {
    return (
      <div className="center-screen dark">
        <img src="/logo.svg" alt="" width="84" height="84" className="pulse" />
      </div>
    );
  }

  return (
    <AppContext.Provider value={ctx}>
      {stage === 'onboarding' ? (
        <Onboarding onDone={finishOnboarding} />
      ) : (
        <>
          <main className="screen" key={tab}>
            {tab === 'home' && <Home />}
            {tab === 'catalog' && <Catalog />}
            {tab === 'cart' && <Cart />}
            {tab === 'profile' && <Profile />}
          </main>
          {tab !== 'cart' && cartCount > 0 && (
            <button type="button" className="cart-float" onClick={() => setTab('cart')}>
              <span className="cart-float-count">{cartCount}</span>
              <span>{t.nav.cart}</span>
              <strong>{fmt(cartSubtotal)}</strong>
            </button>
          )}
          <BottomNav />
          {sheet && <ProductSheet product={sheet} onClose={() => setSheet(null)} />}
          {toast && <div className="toast">{toast}</div>}
        </>
      )}
    </AppContext.Provider>
  );
}
