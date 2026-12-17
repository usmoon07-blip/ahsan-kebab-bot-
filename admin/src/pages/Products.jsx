import { useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, ImageOff } from 'lucide-react';
import { api } from '../api';
import { uzs, name, CATEGORIES } from '../utils';
import Modal from '../components/Modal';

const LANGS = [
  ['uz', "O'zbekcha"],
  ['ru', 'Русский'],
  ['en', 'English'],
  ['ar', 'العربية'],
];

const empty = () => ({
  name: { uz: '', ru: '', en: '', ar: '' },
  description: { uz: '', ru: '', en: '', ar: '' },
  ingredients: { uz: '', ru: '', en: '', ar: '' },
  imageUrl: '',
  price: '',
  oldPrice: '',
  upsellPrice: '',
  category: 'shashlik',
  isActive: true,
  sortOrder: 0,
});

const toForm = (p) => ({
  ...p,
  ingredients: Object.fromEntries(LANGS.map(([l]) => [l, (p.ingredients?.[l] || []).join('\n')])),
  description: { uz: '', ru: '', en: '', ar: '', ...p.description },
  name: { uz: '', ru: '', en: '', ar: '', ...p.name },
  oldPrice: p.oldPrice ?? '',
  upsellPrice: p.upsellPrice ?? '',
});

// Telefon suratlari katta bo'ladi — yuklashdan oldin 1200px gacha kichraytiramiz
async function shrinkImage(file, max = 1200) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 900 * 1024) return file;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
  return blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
}

const ERRORS = {
  name_required: "O'zbekcha nomini kiriting",
  price_required: 'Narxni kiriting',
  invalid_category: 'Kategoriyani tanlang',
};

function ProductForm({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(initial);
  const [lang, setLang] = useState('uz');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setLangField = (key, value) => setForm((f) => ({ ...f, [key]: { ...f[key], [lang]: value } }));

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { url } = await api.upload(await shrinkImage(file));
      set('imageUrl', url);
    } catch {
      setError('Rasm yuklanmadi. Faqat JPG, PNG yoki WEBP formatdagi rasm.');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const body = { ...form, price: Number(form.price), sortOrder: Number(form.sortOrder) || 0 };
      const saved = form.id ? await api.updateProduct(form.id, body) : await api.createProduct(body);
      onSaved(saved);
    } catch (e) {
      setError(ERRORS[e.code] || 'Saqlashda xato');
    } finally {
      setSaving(false);
    }
  };

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <Modal
      wide
      title={form.id ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish"}
      onClose={onClose}
      footer={
        <>
          {error && <span className="form-error">{error}</span>}
          <button type="button" className="btn btn-outline" onClick={onClose}>Bekor qilish</button>
          <button type="button" className="btn btn-dark" onClick={save} disabled={saving || uploading}>{saving ? 'Saqlanmoqda…' : 'Saqlash'}</button>
        </>
      }
    >
      <div className="product-form">
        <div className="pf-image">
          <div className="pf-preview">
            {form.imageUrl ? <img src={form.imageUrl} alt="" /> : <ImageOff size={32} />}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files[0])} />
          <button type="button" className="btn btn-outline btn-wide" onClick={() => fileRef.current.click()} disabled={uploading}>
            <Upload size={16} /> {uploading ? 'Yuklanmoqda…' : 'Rasm yuklash'}
          </button>
          <label className="field">
            <span>yoki rasm havolasi (URL)</span>
            <input value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} placeholder="https://…" />
          </label>
          <label className="switch-row">
            <input type="checkbox" className="switch" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
            <span>{form.isActive ? 'Menyuda ko\'rinadi' : 'Menyudan yashirilgan'}</span>
          </label>
        </div>

        <div className="pf-fields">
          <div className="lang-tabs">
            {LANGS.map(([code, label]) => (
              <button type="button" key={code} className={lang === code ? 'tab active' : 'tab'} onClick={() => setLang(code)}>
                {label}{code === 'uz' && ' *'}{form.name[code] ? ' ✓' : ''}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Nomi ({lang.toUpperCase()})</span>
            <input dir={dir} value={form.name[lang]} onChange={(e) => setLangField('name', e.target.value)} placeholder={lang === 'uz' ? "Masalan: Qo'y go'shtli shashlik" : "Bo'sh qolsa — o'zbekcha ko'rsatiladi"} />
          </label>
          <label className="field">
            <span>Ta'rifi ({lang.toUpperCase()})</span>
            <textarea dir={dir} rows={3} value={form.description[lang]} onChange={(e) => setLangField('description', e.target.value)} />
          </label>
          <label className="field">
            <span>Tarkibi ({lang.toUpperCase()}) — har birini yangi qatordan yozing</span>
            <textarea dir={dir} rows={4} value={form.ingredients[lang]} onChange={(e) => setLangField('ingredients', e.target.value)} placeholder={"Qo'y go'shti\nPiyoz\nZira"} />
          </label>

          <div className="row-3">
            <label className="field">
              <span>Kategoriya</span>
              <select value={form.category} onChange={(e) => set('category', e.target.value)}>
                {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Yangi narx (so'm) *</span>
              <input type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} />
            </label>
            <label className="field">
              <span>Eski narx (ixtiyoriy)</span>
              <input type="number" min="0" value={form.oldPrice} onChange={(e) => set('oldPrice', e.target.value)} />
            </label>
          </div>
          <div className="row-3">
            <label className="field">
              <span>Savatchadagi taklif narxi</span>
              <input type="number" min="0" value={form.upsellPrice} onChange={(e) => set('upsellPrice', e.target.value)} placeholder="masalan 5000" />
            </label>
            <label className="field">
              <span>Tartib raqami</span>
              <input type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
            </label>
          </div>
          <p className="muted small">
            "Savatchadagi taklif narxi" to'ldirilsa, mijoz savatchasida "…ni atigi shu narxga qo'shasizmi?" degan taklif chiqadi (masalan, Coca-Cola 5 000 so'm).
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default function Products() {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = () => api.products().then(setList).catch(() => setList([]));
  useEffect(() => {
    load();
  }, []);

  const onSaved = (p) => {
    setList((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [...l, p]));
    setEditing(null);
  };

  const toggle = async (p) => {
    const updated = await api.toggleProduct(p.id);
    setList((l) => l.map((x) => (x.id === p.id ? updated : x)));
  };

  const remove = async () => {
    await api.deleteProduct(confirmDelete.id);
    setList((l) => l.filter((x) => x.id !== confirmDelete.id));
    setConfirmDelete(null);
  };

  const shown = list?.filter((p) => filter === 'all' || p.category === filter);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Mahsulotlar</h1>
          <p className="muted">Menyudagi taomlar: qo'shish, tahrirlash, yashirish va o'chirish.</p>
        </div>
        <button type="button" className="btn btn-yellow" onClick={() => setEditing(empty())}><Plus size={18} /> Yangi mahsulot</button>
      </div>

      <div className="toolbar">
        <div className="tabs">
          {[['all', 'Barchasi'], ...Object.entries(CATEGORIES)].map(([k, v]) => (
            <button type="button" key={k} className={filter === k ? 'tab active' : 'tab'} onClick={() => setFilter(k)}>
              {v} <em>{list ? list.filter((p) => k === 'all' || p.category === k).length : ''}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="card no-pad">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Rasm</th>
                <th>Nomi</th>
                <th>Kategoriya</th>
                <th className="right">Eski narx</th>
                <th className="right">Yangi narx</th>
                <th className="right">Taklif narxi</th>
                <th>Holat</th>
                <th className="right">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {shown?.map((p) => (
                <tr key={p.id} className={p.isActive ? '' : 'row-muted'}>
                  <td>{p.imageUrl ? <img className="thumb" src={p.imageUrl} alt="" /> : <span className="thumb ph"><ImageOff size={18} /></span>}</td>
                  <td>
                    <div className="cell-main">{name(p.name)}</div>
                    <div className="cell-sub">{['ru', 'en', 'ar'].filter((l) => p.name[l]).map((l) => l.toUpperCase()).join(' · ') || 'faqat UZ'}</div>
                  </td>
                  <td>{CATEGORIES[p.category] || p.category}</td>
                  <td className="right num">{p.oldPrice ? <s className="muted">{uzs(p.oldPrice)}</s> : '—'}</td>
                  <td className="right num"><b className="price-red">{uzs(p.price)}</b></td>
                  <td className="right num">{p.upsellPrice ? uzs(p.upsellPrice) : '—'}</td>
                  <td>
                    <label className="switch-row">
                      <input type="checkbox" className="switch" checked={p.isActive} onChange={() => toggle(p)} />
                      <span className="small">{p.isActive ? 'Faol' : 'Yashirin'}</span>
                    </label>
                  </td>
                  <td className="right nowrap">
                    <button type="button" className="icon-btn" title="Tahrirlash" onClick={() => setEditing(toForm(p))}><Pencil size={17} /></button>
                    <button type="button" className="icon-btn danger" title="O'chirish" onClick={() => setConfirmDelete(p)}><Trash2 size={17} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list && <p className="loading">Yuklanmoqda…</p>}
          {shown && !shown.length && <p className="muted empty-note center">Mahsulot yo'q</p>}
        </div>
      </div>

      {editing && <ProductForm initial={editing} onClose={() => setEditing(null)} onSaved={onSaved} />}

      {confirmDelete && (
        <Modal
          title="Mahsulotni o'chirish"
          onClose={() => setConfirmDelete(null)}
          footer={
            <>
              <button type="button" className="btn btn-outline" onClick={() => setConfirmDelete(null)}>Bekor qilish</button>
              <button type="button" className="btn btn-danger" onClick={remove}>Ha, o'chirish</button>
            </>
          }
        >
          <p><b>{name(confirmDelete.name)}</b> butunlay o'chiriladi. Eski buyurtmalar tarixida u saqlanib qoladi.</p>
          <p className="muted small">Agar vaqtincha sotilmasa — o'chirish o'rniga "Yashirin" qilib qo'ying.</p>
        </Modal>
      )}
    </div>
  );
}
