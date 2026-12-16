export const num = (n, digits = 0) =>
  Number(n || 0)
    .toFixed(digits)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const uzs = (n) => `${num(n)} so'm`;

export const alt = (n, rates) =>
  rates ? `≈ $${num(n / rates.usdRate, 2)} · ${num(n / rates.sarRate, 2)} SAR` : '';

export const inCurrency = (n, currency, rates) => {
  if (currency === 'USD') return `$${num(n / rates.usdRate, 2)}`;
  if (currency === 'SAR') return `${num(n / rates.sarRate, 2)} SAR`;
  return uzs(n);
};

export const compact = (n) => {
  if (n >= 1e9) return `${num(n / 1e9, 1)} mlrd`;
  if (n >= 1e6) return `${num(n / 1e6, 1)} mln`;
  if (n >= 1e3) return `${num(n / 1e3, 0)} ming`;
  return num(n);
};

const pad = (n) => String(n).padStart(2, '0');
export const dateTime = (d) => {
  const x = new Date(d);
  return `${pad(x.getDate())}.${pad(x.getMonth() + 1)}.${x.getFullYear()} ${pad(x.getHours())}:${pad(x.getMinutes())}`;
};
export const shortDate = (key) => {
  const [, m, d] = key.split('-');
  return `${d}.${m}`;
};

export const pct = (v) => `${Math.round((v || 0) * 100)}%`;

export const CATEGORIES = {
  shashlik: 'Shashlik',
  kabob: 'Kabob',
  set: 'Setlar',
  garnir: 'Non va salat',
  ichimlik: 'Ichimliklar',
};

export const STATUSES = {
  pending: 'Kutilmoqda',
  accepted: 'Tayyorlanmoqda',
  delivering: "Yo'lda",
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

export const LANG_NAMES = { uz: "O'zbekcha", ru: 'Русский', en: 'English', ar: 'العربية' };

export const name = (field) => (field && (field.uz || field.ru || field.en || field.ar)) || '';
