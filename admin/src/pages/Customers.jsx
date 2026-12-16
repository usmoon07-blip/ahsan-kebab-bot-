import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api';
import { uzs, dateTime, LANG_NAMES } from '../utils';

const SORTS = {
  spent: (a, b) => b.totalSpent - a.totalSpent,
  orders: (a, b) => b.ordersCount - a.ordersCount,
  recent: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
};

export default function Customers() {
  const [list, setList] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('spent');

  useEffect(() => {
    api.customers().then(setList).catch(() => setList([]));
  }, []);

  const shown = useMemo(() => {
    if (!list) return null;
    const q = search.trim().toLowerCase();
    return list
      .filter((c) => !q || `${c.firstName} ${c.lastName || ''} ${c.phone || ''} ${c.username || ''}`.toLowerCase().includes(q))
      .sort(SORTS[sort]);
  }, [list, search, sort]);

  const buyers = list?.filter((c) => c.ordersCount > 0).length || 0;
  const repeat = list?.filter((c) => c.ordersCount > 1).length || 0;
  const revenue = list?.reduce((s, c) => s + c.totalSpent, 0) || 0;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Mijozlar</h1>
          <p className="muted">Botdan foydalangan barcha mijozlar va ularning xaridlari.</p>
        </div>
      </div>

      <div className="summary-strip">
        <div className="strip-item"><span>Jami mijozlar</span><strong>{list?.length ?? '—'}</strong><em>botni ishga tushirganlar</em></div>
        <div className="strip-item"><span>Xarid qilganlar</span><strong>{buyers}</strong><em>kamida 1 ta buyurtma</em></div>
        <div className="strip-item"><span>Doimiy mijozlar</span><strong>{repeat}</strong><em>2 va undan ko'p buyurtma</em></div>
        <div className="strip-item"><span>Mijoz boshiga o'rtacha</span><strong>{uzs(buyers ? Math.round(revenue / buyers) : 0)}</strong><em>xarid qilganlar bo'yicha</em></div>
      </div>

      <div className="toolbar">
        <div className="tabs">
          {[['spent', "Ko'p xarid"], ['orders', "Ko'p buyurtma"], ['recent', 'Yangi qo\'shilgan']].map(([k, v]) => (
            <button type="button" key={k} className={sort === k ? 'tab active' : 'tab'} onClick={() => setSort(k)}>{v}</button>
          ))}
        </div>
        <label className="search">
          <Search size={17} />
          <input placeholder="Ism, telefon yoki username" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>

      <div className="card no-pad">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Mijoz</th>
                <th>Telefon</th>
                <th>Til</th>
                <th className="right">Buyurtmalar</th>
                <th className="right">Jami xarid</th>
                <th>Oxirgi buyurtma</th>
                <th>Qo'shilgan</th>
              </tr>
            </thead>
            <tbody>
              {shown?.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="cell-main">{c.firstName} {c.lastName || ''}</div>
                    {c.username && <a className="cell-sub link" href={`https://t.me/${c.username}`} target="_blank" rel="noreferrer">@{c.username}</a>}
                  </td>
                  <td>{c.phone ? <a className="link" href={`tel:${c.phone}`}>{c.phone}</a> : <span className="muted">—</span>}</td>
                  <td>{LANG_NAMES[c.language] || c.language}</td>
                  <td className="right num">{c.ordersCount}</td>
                  <td className="right num"><b>{uzs(c.totalSpent)}</b></td>
                  <td className="nowrap">{c.lastOrderAt ? dateTime(c.lastOrderAt) : <span className="muted">—</span>}</td>
                  <td className="nowrap">{dateTime(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list && <p className="loading">Yuklanmoqda…</p>}
          {shown && !shown.length && <p className="muted empty-note center">Mijozlar topilmadi</p>}
        </div>
      </div>
    </div>
  );
}
