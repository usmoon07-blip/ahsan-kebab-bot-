import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, MapPin, Banknote, CreditCard, Bell, BellOff, ExternalLink, RefreshCw } from 'lucide-react';
import { api } from '../api';
import { uzs, alt, inCurrency, dateTime, name, STATUSES } from '../utils';
import Modal from '../components/Modal';

const FILTERS = [['all', 'Barchasi'], ...Object.entries(STATUSES)];
const REFRESH_MS = 10000;

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.18, 0.36].forEach((t, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = [880, 1100, 1320][i];
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.18);
    });
  } catch {
    /* ovoz o'chirilgan */
  }
}

function mapUrl(loc) {
  if (loc?.lat == null || loc?.lng == null) return null;
  return `https://maps.google.com/?q=${loc.lat},${loc.lng}`;
}

export default function Orders() {
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [sound, setSound] = useState(() => localStorage.getItem('orderSound') !== 'off');
  const [fresh, setFresh] = useState(new Set());
  const [detail, setDetail] = useState(null);
  const lastId = useRef(Number(localStorage.getItem('lastSeenOrderId') || 0));

  const load = useCallback(async () => {
    try {
      const res = await api.orders({ status, search: query, page });
      setError(false);
      setData(res);
      if (lastId.current && res.latestId > lastId.current) {
        const newIds = res.items.filter((o) => o.id > lastId.current).map((o) => o.id);
        setFresh((prev) => new Set([...prev, ...newIds]));
        if (localStorage.getItem('orderSound') !== 'off') beep();
        document.title = `🔔 Yangi buyurtma! — Ahsan Kebab`;
      }
      if (res.latestId > lastId.current) {
        lastId.current = res.latestId;
        localStorage.setItem('lastSeenOrderId', String(res.latestId));
      }
    } catch {
      setError(true);
    }
  }, [status, query, page]);

  useEffect(() => {
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const reset = () => {
      document.title = 'Ahsan Kebab — Admin';
    };
    window.addEventListener('focus', reset);
    return () => {
      window.removeEventListener('focus', reset);
      reset();
    };
  }, []);

  const update = async (order, body) => {
    const updated = await api.updateOrder(order.id, body);
    setData((d) => ({ ...d, items: d.items.map((o) => (o.id === order.id ? updated : o)) }));
    setFresh((prev) => {
      const next = new Set(prev);
      next.delete(order.id);
      return next;
    });
    if (detail?.id === order.id) setDetail(updated);
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem('orderSound', next ? 'on' : 'off');
    if (next) beep();
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Buyurtmalar</h1>
          <p className="muted">Yangi buyurtmalar har {REFRESH_MS / 1000} soniyada avtomatik yangilanadi.</p>
        </div>
        <div className="filters">
          <button type="button" className={sound ? 'btn btn-outline' : 'btn btn-outline off'} onClick={toggleSound}>
            {sound ? <Bell size={17} /> : <BellOff size={17} />} {sound ? 'Ovoz yoqiq' : "Ovoz o'chiq"}
          </button>
          <button type="button" className="icon-btn bordered" onClick={load} title="Yangilash"><RefreshCw size={18} /></button>
        </div>
      </div>

      <div className="toolbar">
        <div className="tabs">
          {FILTERS.map(([id, label]) => (
            <button type="button" key={id} className={status === id ? 'tab active' : 'tab'} onClick={() => { setStatus(id); setPage(1); }}>{label}</button>
          ))}
        </div>
        <label className="search">
          <Search size={17} />
          <input placeholder="Ism, telefon yoki #raqam" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>

      {error && <div className="alert">Buyurtmalarni yuklab bo'lmadi. Backend ishlayotganini tekshiring.</div>}

      <div className="card no-pad">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Sana</th>
                <th>Mijoz</th>
                <th>Tarkibi</th>
                <th className="right">Summa</th>
                <th>To'lov</th>
                <th>Manzil</th>
                <th>Holat</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((o) => {
                const rates = { usdRate: o.usdRate, sarRate: o.sarRate };
                const map = mapUrl(o.location);
                return (
                  <tr key={o.id} className={fresh.has(o.id) ? 'row-new' : ''}>
                    <td><button type="button" className="link strong" onClick={() => setDetail(o)}>#{o.id}</button></td>
                    <td className="nowrap">{dateTime(o.createdAt)}</td>
                    <td>
                      <div className="cell-main">{o.user?.firstName} {o.user?.lastName || ''}</div>
                      <a className="cell-sub link" href={`tel:${o.phone}`}>{o.phone}</a>
                      {o.user?.username && <a className="cell-sub link" href={`https://t.me/${o.user.username}`} target="_blank" rel="noreferrer">@{o.user.username}</a>}
                    </td>
                    <td>
                      <ul className="items">
                        {o.items.map((i) => (
                          <li key={`${i.productId}-${i.upsell}`}>{name(i.name)} <b>× {i.qty}</b>{i.upsell && <span className="tag">aksiya</span>}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="right nowrap">
                      <div className="cell-main">{uzs(o.total)}</div>
                      <div className="cell-sub">{o.currency !== 'UZS' ? `mijoz: ${inCurrency(o.total, o.currency, rates)}` : alt(o.total, rates)}</div>
                    </td>
                    <td>
                      <span className={`pay-badge ${o.paymentMethod}`}>
                        {o.paymentMethod === 'card' ? <CreditCard size={14} /> : <Banknote size={14} />}
                        {o.paymentMethod === 'card' ? 'Karta' : 'Naqd'}
                      </span>
                      <label className="paid-check">
                        <input type="checkbox" checked={o.isPaid} onChange={(e) => update(o, { isPaid: e.target.checked })} />
                        {o.isPaid ? "To'langan" : "To'lanmagan"}
                      </label>
                    </td>
                    <td className="addr">
                      <div>{o.location?.address || '—'}</div>
                      {map && <a className="link small" href={map} target="_blank" rel="noreferrer"><MapPin size={13} /> Xaritada</a>}
                      {o.comment && <div className="cell-sub comment">💬 {o.comment}</div>}
                    </td>
                    <td>
                      <select className={`status-select status-${o.status}`} value={o.status} onChange={(e) => update(o, { status: e.target.value })}>
                        {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {data && !data.items.length && <p className="muted empty-note center">Buyurtmalar topilmadi</p>}
          {!data && !error && <p className="loading">Yuklanmoqda…</p>}
        </div>
      </div>

      {pages > 1 && (
        <div className="pager">
          <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Oldingi</button>
          <span>{page} / {pages} · jami {data.total}</span>
          <button type="button" className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Keyingi →</button>
        </div>
      )}

      {detail && (
        <Modal title={`Buyurtma #${detail.id}`} onClose={() => setDetail(null)}>
          <div className="detail-grid">
            <div><span>Sana</span><b>{dateTime(detail.createdAt)}</b></div>
            <div><span>Mijoz</span><b>{detail.user?.firstName} {detail.user?.lastName || ''}</b></div>
            <div><span>Telefon</span><b><a className="link" href={`tel:${detail.phone}`}>{detail.phone}</a></b></div>
            <div><span>To'lov</span><b>{detail.paymentMethod === 'card' ? 'Karta' : 'Naqd'} · {detail.isPaid ? "to'langan" : "to'lanmagan"}</b></div>
            <div className="full"><span>Manzil</span><b>{detail.location?.address || '—'}</b>
              {mapUrl(detail.location) && <a className="link small" href={mapUrl(detail.location)} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Google Maps'da ochish</a>}
            </div>
            {detail.comment && <div className="full"><span>Izoh</span><b>{detail.comment}</b></div>}
          </div>
          <table className="table compact">
            <tbody>
              {detail.items.map((i) => (
                <tr key={`${i.productId}-${i.upsell}`}>
                  <td>{name(i.name)} × {i.qty}</td>
                  <td className="right num">{uzs(i.price * i.qty)}</td>
                </tr>
              ))}
              <tr><td className="muted">Yetkazib berish</td><td className="right num">{uzs(detail.deliveryFee)}</td></tr>
              <tr className="total-row"><td>Jami</td><td className="right num">{uzs(detail.total)}<div className="cell-sub">{alt(detail.total, { usdRate: detail.usdRate, sarRate: detail.sarRate })}</div></td></tr>
            </tbody>
          </table>
          <div className="detail-status">
            <span>Holat:</span>
            <select className={`status-select status-${detail.status}`} value={detail.status} onChange={(e) => update(detail, { status: e.target.value })}>
              {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <span className="muted small">Holat o'zgarsa, mijozga bot orqali xabar boradi.</span>
          </div>
        </Modal>
      )}
    </div>
  );
}
