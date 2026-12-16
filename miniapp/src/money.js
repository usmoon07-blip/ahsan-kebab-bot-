const SYMBOL = {
  UZS: { uz: "so'm", ru: 'сум', en: 'UZS', ar: 'سوم' },
  SAR: { uz: 'SAR', ru: 'SAR', en: 'SAR', ar: 'ر.س' },
};

export function convert(uzs, currency, rates) {
  if (currency === 'USD') return uzs / rates.usdRate;
  if (currency === 'SAR') return uzs / rates.sarRate;
  return uzs;
}

export function money(uzs, currency, rates, lang = 'uz') {
  const value = convert(uzs || 0, currency, rates);
  const digits = currency === 'UZS' ? 0 : 2;
  const num = value.toFixed(digits).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  if (currency === 'USD') return `$${num}`;
  return `${num}\u00a0${SYMBOL[currency][lang] || SYMBOL[currency].en}`;
}

export const CURRENCIES = ['UZS', 'USD', 'SAR'];
