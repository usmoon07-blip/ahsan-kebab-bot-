import { useCallback, useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, ShoppingBag, Receipt, Drumstick, Truck, XCircle, Banknote, CreditCard, RefreshCw } from 'lucide-react';
import { api } from '../api';
import { ChartCard, BarChart, HBarList, DataTable } from '../components/Charts';
import { uzs, alt, num, pct, shortDate, name, CATEGORIES, STATUSES, LANG_NAMES } from '../utils';

const PERIODS = [
  { id: 'today', label: 'Bugun' },
  { id: '7d', label: '7 kun' },
  { id: '30d', label: '30 kun' },
  { id: 'all', label: 'Hammasi' },
];
const PERIOD_PREV = { today: 'kechaga', '7d': 'oldingi 7 kunga', '30d': 'oldingi 30 kunga' };
const WEEKDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
const WEEKDAYS_FULL = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const CASH = { key: 'cash', label: 'Naqd', color: 'var(--series-cash)' };
const CARD = { key: 'card', label: 'Karta', color: 'var(--series-card)' };

function Delta({ now, prev, label }) {
  if (prev === null || prev === undefined) return null;
  if (!prev) return now ? <span className="delta up"><TrendingUp size={14} /> yangi</span> : null;
  const d = (now - prev) / prev;
  const up = d >= 0;
  return (
    <span className={up ? 'delta up' : 'delta down'} title={`${label} nisbatan`}>
      {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {d >= 9 ? `×${num(d + 1, 0)}` : `${up ? '+' : ''}${Math.round(d * 100)}%`}
    </span>
  );
}

function Kpi({ icon: Icon, label, value, sub, delta }) {
  return (
    <div className="kpi">
      <div className="kpi-top">
        <span className="kpi-icon"><Icon size={18} /></span>
        <span className="kpi-label">{label}</span>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-sub">{delta}{sub && <span>{sub}</span>}</div>
    </div>
  );
}

export default function Dashboard() {
  const [period, setPeriod] = useState('7d');
  const [s, setS] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    api.stats(period).then(setS).catch(() => setError(true));
  }, [period]);

  useEffect(() => {
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [load]);

  if (error) return <div className="page"><div className="alert">Statistikani yuklab bo'lmadi. <button type="button" className="link" onClick={load}>Qayta urinish</button></div></div>;
  if (!s) return <div className="page"><div className="loading">Yuklanmoqda…</div></div>;

  const { kpi, payment, rates } = s;
  const prevLabel = PERIOD_PREV[period];
  const payTotal = payment.cash.amount + payment.card.amount || 1;

  const daily = s.daily.map((d) => ({
    label: shortDate(d.date),
    tooltipTitle: d.date.split('-').reverse().join('.'),
    cash: d.cash,
    card: d.card,
    extra: `${d.orders} ta buyurtma`,
  }));
  const hourly = s.hourly.map((h) => ({ label: String(h.hour).padStart(2, '0'), tooltipTitle: `${String(h.hour).padStart(2, '0')}:00 – ${String(h.hour).padStart(2, '0')}:59`, orders: h.orders, extra: uzs(h.revenue) }));
  const weekday = s.weekday.map((w) => ({ label: WEEKDAYS[w.day], tooltipTitle: WEEKDAYS_FULL[w.day], orders: w.orders, extra: uzs(w.revenue) }));
  const busiestHour = s.hourly.reduce((m, h) => (h.orders > m.orders ? h : m), { orders: 0 });
  const busiestDay = s.weekday.reduce((m, w) => (w.orders > m.orders ? w : m), { orders: 0 });
  const statusTotal = Object.values(s.statuses).reduce((a, b) => a + b, 0);
  const langTotal = s.languages.reduce((a, b) => a + b.count, 0) || 1;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Statistika</h1>
          <p className="muted">Kafe faoliyati bo'yicha asosiy ko'rsatkichlar. Barcha summalar so'mda, yonida $ va SAR.</p>
        </div>
        <div className="filters">
          <div className="segmented">
            {PERIODS.map((p) => (
              <button type="button" key={p.id} className={period === p.id ? 'active' : ''} onClick={() => { setS(null); setPeriod(p.id); }}>{p.label}</button>
            ))}
          </div>
          <button type="button" className="icon-btn bordered" onClick={load} title="Yangilash"><RefreshCw size={18} /></button>
        </div>
      </div>

      <div className="summary-strip">
        {[
          ['Bugun', s.summary.today],
          ['Shu hafta (7 kun)', s.summary.week],
          ['Shu oy (30 kun)', s.summary.month],
        ].map(([label, v]) => (
          <div key={label} className="strip-item">
            <span>{label}</span>
            <strong>{uzs(v.revenue)}</strong>
            <em>{v.orders} ta buyurtma · {alt(v.revenue, rates)}</em>
          </div>
        ))}
      </div>

      <div className="kpi-grid">
        <Kpi icon={Wallet} label="Tushum" value={uzs(kpi.revenue)} sub={alt(kpi.revenue, rates)} delta={<Delta now={kpi.revenue} prev={kpi.prevRevenue} label={prevLabel} />} />
        <Kpi icon={ShoppingBag} label="Buyurtmalar" value={num(kpi.orders)} sub={prevLabel ? `${prevLabel} nisbatan` : 'jami'} delta={<Delta now={kpi.orders} prev={kpi.prevOrders} label={prevLabel} />} />
        <Kpi icon={Receipt} label="O'rtacha chek" value={uzs(kpi.avgCheck)} sub={alt(kpi.avgCheck, rates)} />
        <Kpi icon={Drumstick} label="Sotilgan taomlar" value={`${num(kpi.itemsSold)} ta`} sub={kpi.orders ? `buyurtmada o'rtacha ${num(kpi.itemsSold / kpi.orders, 1)} ta` : ''} />
        <Kpi icon={Truck} label="Yetkazish to'lovlari" value={uzs(kpi.deliveryRevenue)} sub={alt(kpi.deliveryRevenue, rates)} />
        <Kpi icon={XCircle} label="Bekor qilingan" value={`${kpi.cancelled} ta`} sub={`barcha buyurtmalarning ${pct(kpi.cancelRate)}`} />
      </div>

      <div className="grid-2">
        <section className="card">
          <header className="card-head"><h3>Naqd va karta</h3></header>
          <div className="pay-split">
            <div className="pay-item">
              <span className="pay-icon cash"><Banknote size={20} /></span>
              <div>
                <span className="muted small">Naqd · {payment.cash.count} ta</span>
                <strong>{uzs(payment.cash.amount)}</strong>
                <em>{alt(payment.cash.amount, rates)}</em>
              </div>
              <b className="pay-share">{pct(payment.cash.amount / payTotal)}</b>
            </div>
            <div className="pay-item">
              <span className="pay-icon card"><CreditCard size={20} /></span>
              <div>
                <span className="muted small">Karta · {payment.card.count} ta</span>
                <strong>{uzs(payment.card.amount)}</strong>
                <em>{alt(payment.card.amount, rates)}</em>
              </div>
              <b className="pay-share">{pct(payment.card.amount / payTotal)}</b>
            </div>
          </div>
          <div className="split-bar" title={`Naqd ${pct(payment.cash.amount / payTotal)} · Karta ${pct(payment.card.amount / payTotal)}`}>
            {payment.cash.amount > 0 && <div style={{ flexGrow: payment.cash.amount, background: 'var(--series-cash)' }} />}
            {payment.card.amount > 0 && <div style={{ flexGrow: payment.card.amount, background: 'var(--series-card)' }} />}
          </div>
          <div className="legend">
            <span><i style={{ background: 'var(--series-cash)' }} />Naqd</span>
            <span><i style={{ background: 'var(--series-card)' }} />Karta</span>
          </div>
          <div className="card-pay-status">
            <div><span className="dot ok" />Karta — tasdiqlangan <b>{uzs(payment.card.paid)}</b></div>
            <div><span className="dot warn" />Karta — tasdiqlanmagan <b>{uzs(payment.card.unpaid)}</b></div>
          </div>
        </section>

        <section className="card">
          <header className="card-head"><h3>Mijozlar</h3></header>
          <div className="mini-stats">
            <div><span>Jami mijozlar</span><strong>{num(s.customers.total)}</strong></div>
            <div><span>Shu davrda xarid qilgan</span><strong>{num(s.customers.active)}</strong></div>
            <div><span>Yangi mijozlar</span><strong>{num(s.customers.new)}</strong></div>
            <div><span>Qaytgan mijozlar</span><strong>{num(s.customers.returning)} <small>({pct(s.customers.repeatRate)})</small></strong></div>
          </div>
          <h4 className="sub-head">Eng faol mijozlar</h4>
          {s.customers.top.length ? (
            <ol className="top-customers">
              {s.customers.top.map((c) => (
                <li key={c.userId}>
                  <span className="tc-name">{c.name || '—'} <em>{c.phone}</em></span>
                  <span className="tc-val">{c.orders} ta · <b>{uzs(c.spent)}</b></span>
                </li>
              ))}
            </ol>
          ) : <p className="muted empty-note">Hali ma'lumot yo'q</p>}
        </section>
      </div>

      <ChartCard
        title="Kunlik tushum"
        subtitle={`Oxirgi ${s.daily.length} kun, bekor qilinganlarsiz`}
        legend={[CASH, CARD]}
        table={<DataTable columns={[
          { key: 'd', label: 'Sana', render: (r) => r.date.split('-').reverse().join('.') },
          { key: 'o', label: 'Buyurtmalar', align: 'right', render: (r) => r.orders },
          { key: 'c', label: 'Naqd', align: 'right', render: (r) => uzs(r.cash) },
          { key: 'k', label: 'Karta', align: 'right', render: (r) => uzs(r.card) },
          { key: 't', label: 'Jami', align: 'right', render: (r) => uzs(r.revenue) },
        ]} rows={[...s.daily].reverse()} />}
      >
        <BarChart data={daily} series={[CASH, CARD]} formatTooltip={uzs} labelEvery={s.daily.length > 14 ? Math.ceil(s.daily.length / 10) : 1} />
      </ChartCard>

      <div className="grid-2">
        <ChartCard
          title="Soatlar bo'yicha buyurtmalar"
          subtitle={busiestHour.orders ? `Eng band vaqt: ${String(busiestHour.hour).padStart(2, '0')}:00 – ${String(busiestHour.hour + 1).padStart(2, '0')}:00` : 'Tanlangan davr uchun'}
          table={<DataTable columns={[
            { key: 'h', label: 'Soat', render: (r) => `${String(r.hour).padStart(2, '0')}:00` },
            { key: 'o', label: 'Buyurtmalar', align: 'right', render: (r) => r.orders },
            { key: 'r', label: 'Tushum', align: 'right', render: (r) => uzs(r.revenue) },
          ]} rows={s.hourly.filter((h) => h.orders)} />}
        >
          <BarChart data={hourly} series={[{ key: 'orders', label: 'Buyurtmalar', color: 'var(--series-cash)' }]} format={(v) => num(v)} labelEvery={3} height={200} />
        </ChartCard>
        <ChartCard
          title="Hafta kunlari"
          subtitle={busiestDay.orders ? `Eng band kun: ${WEEKDAYS_FULL[busiestDay.day]}` : 'Tanlangan davr uchun'}
          table={<DataTable columns={[
            { key: 'd', label: 'Kun', render: (r) => WEEKDAYS_FULL[r.day] },
            { key: 'o', label: 'Buyurtmalar', align: 'right', render: (r) => r.orders },
            { key: 'r', label: 'Tushum', align: 'right', render: (r) => uzs(r.revenue) },
          ]} rows={s.weekday} />}
        >
          <BarChart data={weekday} series={[{ key: 'orders', label: 'Buyurtmalar', color: 'var(--series-cash)' }]} format={(v) => num(v)} height={200} />
        </ChartCard>
      </div>

      <div className="grid-2">
        <section className="card">
          <header className="card-head"><h3>Eng ko'p sotilgan taomlar</h3></header>
          <HBarList
            rows={s.topProducts.map((p) => ({ key: p.productId, label: name(p.name), value: p.qty, image: p.imageUrl, revenue: p.revenue }))}
            valueLabel={(v) => `${num(v)} ta`}
            secondaryLabel={(r) => uzs(r.revenue)}
          />
        </section>
        <section className="card">
          <header className="card-head"><h3>Kategoriyalar bo'yicha tushum</h3></header>
          <HBarList
            rows={s.categories.map((c) => ({ key: c.category, label: CATEGORIES[c.category] || c.category, value: c.revenue, qty: c.qty }))}
            valueLabel={(v) => uzs(v)}
            secondaryLabel={(r) => `${num(r.qty)} ta sotilgan · ${alt(r.value, rates)}`}
          />
          <h4 className="sub-head">Buyurtma holatlari</h4>
          <div className="status-grid">
            {Object.entries(s.statuses).map(([k, v]) => (
              <div key={k} className={`status-tile status-${k}`}>
                <span>{STATUSES[k]}</span>
                <strong>{v}</strong>
                <em>{statusTotal ? pct(v / statusTotal) : '0%'}</em>
              </div>
            ))}
          </div>
          <h4 className="sub-head">Mijozlar tili</h4>
          <div className="lang-row">
            {s.languages.sort((a, b) => b.count - a.count).map((l) => (
              <span key={l.language} className="lang-chip">{LANG_NAMES[l.language] || l.language} <b>{l.count}</b> <em>{pct(l.count / langTotal)}</em></span>
            ))}
            {!s.languages.length && <span className="muted">—</span>}
          </div>
        </section>
      </div>
      <p className="muted small footnote">Kurs: 1 $ = {num(rates.usdRate)} so'm · 1 SAR = {num(rates.sarRate)} so'm · Statistika har daqiqada yangilanadi.</p>
    </div>
  );
}
