import { useState } from 'react';
import { compact } from '../utils';

function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * p;
}

export function ChartCard({ title, subtitle, legend, table, children, className = '' }) {
  const [view, setView] = useState('chart');
  return (
    <section className={`card chart-card ${className}`}>
      <header className="card-head">
        <div>
          <h3>{title}</h3>
          {subtitle && <p className="muted small">{subtitle}</p>}
        </div>
        {table && (
          <div className="toggle">
            <button type="button" className={view === 'chart' ? 'active' : ''} onClick={() => setView('chart')}>Grafik</button>
            <button type="button" className={view === 'table' ? 'active' : ''} onClick={() => setView('table')}>Jadval</button>
          </div>
        )}
      </header>
      {legend && view === 'chart' && (
        <div className="legend">
          {legend.map((l) => (
            <span key={l.label}><i style={{ background: l.color }} />{l.label}</span>
          ))}
        </div>
      )}
      {view === 'chart' ? children : table}
    </section>
  );
}

/**
 * Ustunli grafik. series: [{ key, label, color }], data: [{ label, tooltipTitle, ...values }]
 */
export function BarChart({ data, series, height = 220, format = compact, formatTooltip = format, labelEvery = 1 }) {
  const [hover, setHover] = useState(null);
  const totals = data.map((d) => series.reduce((s, x) => s + (d[x.key] || 0), 0));
  const max = niceMax(Math.max(...totals, 0));
  const ticks = [max, max / 2, 0];
  const peak = totals.indexOf(Math.max(...totals));

  return (
    <div className="bar-chart" style={{ height }}>
      <div className="bar-axis">
        {ticks.map((t) => <span key={t}>{format(t)}</span>)}
      </div>
      <div className="bar-plot">
        {ticks.map((t, i) => <div key={t} className="grid-line" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }} />)}
        <div className="bars">
          {data.map((d, i) => (
            <div
              key={d.label + i}
              className={hover === i ? 'bar-col hover' : 'bar-col'}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div className="bar-stack" style={{ height: `${(totals[i] / max) * 100}%` }}>
                {totals[i] > 0 && i === peak && hover === null && <span className="bar-peak">{format(totals[i])}</span>}
                {series.map((s) =>
                  d[s.key] > 0 ? <div key={s.key} className="bar-seg" style={{ flexGrow: d[s.key], background: s.color }} /> : null,
                )}
              </div>
              <span className="bar-label">{i % labelEvery === 0 ? d.label : ''}</span>
              {hover === i && (
                <div className={i > data.length / 2 ? 'tooltip left' : 'tooltip'}>
                  <strong>{d.tooltipTitle || d.label}</strong>
                  {series.map((s) => (
                    <div key={s.key} className="tt-row">
                      <i style={{ background: s.color }} />
                      <span>{s.label}</span>
                      <b>{formatTooltip(d[s.key] || 0)}</b>
                    </div>
                  ))}
                  {series.length > 1 && (
                    <div className="tt-row total"><span>Jami</span><b>{formatTooltip(totals[i])}</b></div>
                  )}
                  {d.extra && <div className="tt-extra">{d.extra}</div>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Gorizontal ro'yxat-grafik (top mahsulotlar, kategoriyalar) */
export function HBarList({ rows, color = 'var(--series-cash)', valueLabel, secondaryLabel }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (!rows.length) return <p className="muted empty-note">Hali ma'lumot yo'q</p>;
  return (
    <div className="hbar-list">
      {rows.map((r) => (
        <div key={r.key} className="hbar-row" title={`${r.label}: ${valueLabel(r.value)}`}>
          {r.image !== undefined && (r.image ? <img src={r.image} alt="" /> : <span className="hbar-img-ph" />)}
          <div className="hbar-main">
            <div className="hbar-top">
              <span className="hbar-label">{r.label}</span>
              <span className="hbar-value">{valueLabel(r.value)}</span>
            </div>
            <div className="hbar-track"><div className="hbar-fill" style={{ width: `${(r.value / max) * 100}%`, background: color }} /></div>
            {secondaryLabel && <div className="hbar-sub">{secondaryLabel(r)}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function DataTable({ columns, rows }) {
  return (
    <div className="table-wrap">
      <table className="table compact">
        <thead>
          <tr>{columns.map((c) => <th key={c.key} className={c.align === 'right' ? 'right' : ''}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <tr key={i}>{columns.map((c) => <td key={c.key} className={c.align === 'right' ? 'right num' : ''}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
