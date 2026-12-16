import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { api } from '../api';
import { num } from '../utils';

export default function Settings() {
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.settings().then(setForm).catch(() => setError("Sozlamalarni yuklab bo'lmadi"));
  }, []);

  if (!form) return <div className="page">{error ? <div className="alert">{error}</div> : <p className="loading">Yuklanmoqda…</p>}</div>;

  const set = (k, v) => {
    setSaved(false);
    setForm((f) => ({ ...f, [k]: v }));
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setForm(await api.saveSettings(form));
      setSaved(true);
    } catch {
      setError('Saqlashda xato');
    }
  };

  const usd = Number(form.usdRate) || 1;
  const sar = Number(form.sarRate) || 1;
  const feeUzs = form.deliveryFeeCurrency === 'USD' ? form.deliveryFeeAmount * usd : form.deliveryFeeCurrency === 'SAR' ? form.deliveryFeeAmount * sar : Number(form.deliveryFeeAmount);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Sozlamalar</h1>
          <p className="muted">Valyuta kursi, yetkazib berish narxi va karta ma'lumotlari.</p>
        </div>
      </div>

      <form className="settings" onSubmit={save}>
        <section className="card">
          <h3>Valyuta kursi</h3>
          <p className="muted small">Narxlar bazada so'mda saqlanadi. Dollar va riyal shu kurs bo'yicha hisoblanadi.</p>
          <div className="row-2">
            <label className="field">
              <span>1 AQSH dollari ($) = … so'm</span>
              <input type="number" min="1" step="any" value={form.usdRate} onChange={(e) => set('usdRate', e.target.value)} />
            </label>
            <label className="field">
              <span>1 Saudiya riyali (SAR) = … so'm</span>
              <input type="number" min="1" step="any" value={form.sarRate} onChange={(e) => set('sarRate', e.target.value)} />
            </label>
          </div>
        </section>

        <section className="card">
          <h3>Yetkazib berish narxi</h3>
          <div className="row-2">
            <label className="field">
              <span>Narx</span>
              <input type="number" min="0" step="any" value={form.deliveryFeeAmount} onChange={(e) => set('deliveryFeeAmount', e.target.value)} />
            </label>
            <label className="field">
              <span>Valyuta</span>
              <select value={form.deliveryFeeCurrency} onChange={(e) => set('deliveryFeeCurrency', e.target.value)}>
                <option value="UZS">so'm (UZS)</option>
                <option value="USD">dollar (USD)</option>
                <option value="SAR">riyal (SAR)</option>
              </select>
            </label>
          </div>
          <p className="muted small">Hozirgi kurs bo'yicha: <b>{num(feeUzs)} so'm</b> · ${num(feeUzs / usd, 2)} · {num(feeUzs / sar, 2)} SAR</p>
        </section>

        <section className="card">
          <h3>Karta orqali to'lov</h3>
          <p className="muted small">Mijoz "Karta" ni tanlasa, shu raqam ko'rinadi va u nusxalab, o'tkazma qiladi. Bo'sh qoldirilsa — karta orqali to'lov o'chadi.</p>
          <div className="row-2">
            <label className="field">
              <span>Karta raqami</span>
              <input value={form.cardNumber} onChange={(e) => set('cardNumber', e.target.value)} placeholder="8600 1234 5678 9012" />
            </label>
            <label className="field">
              <span>Karta egasi</span>
              <input value={form.cardHolder} onChange={(e) => set('cardHolder', e.target.value)} placeholder="ISM FAMILIYA" />
            </label>
          </div>
        </section>

        <section className="card">
          <h3>Aloqa</h3>
          <label className="field">
            <span>Kafe telefon raqami (Mini App'da "Qo'ng'iroq" tugmasi uchun)</span>
            <input value={form.restaurantPhone} onChange={(e) => set('restaurantPhone', e.target.value)} placeholder="+998 90 123 45 67" />
          </label>
        </section>

        <div className="settings-actions">
          {error && <span className="form-error">{error}</span>}
          {saved && <span className="ok-note"><Check size={16} /> Saqlandi</span>}
          <button type="submit" className="btn btn-dark">Saqlash</button>
        </div>
      </form>
    </div>
  );
}
