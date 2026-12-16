const SYMBOLS = {
  UZS: { uz: "so'm", ru: 'сум', en: 'UZS', ar: 'سوم' },
  USD: { uz: '$', ru: '$', en: '$', ar: '$' },
  SAR: { uz: 'SAR', ru: 'SAR', en: 'SAR', ar: 'ر.س' },
};

function convert(uzs, currency, rates) {
  if (currency === 'USD') return uzs / rates.usdRate;
  if (currency === 'SAR') return uzs / rates.sarRate;
  return uzs;
}

function toUzs(amount, currency, rates) {
  if (currency === 'USD') return Math.round(amount * rates.usdRate);
  if (currency === 'SAR') return Math.round(amount * rates.sarRate);
  return Math.round(amount);
}

function format(uzs, currency, rates, lang = 'uz') {
  const value = convert(uzs, currency, rates);
  const digits = currency === 'UZS' ? 0 : 2;
  const num = value
    .toFixed(digits)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const sym = SYMBOLS[currency][lang] || SYMBOLS[currency].en;
  if (currency === 'USD') return `$${num}`;
  return `${num} ${sym}`;
}

function formatAll(uzs, rates, lang = 'uz') {
  return ['UZS', 'USD', 'SAR'].map((c) => format(uzs, c, rates, lang)).join(' · ');
}

module.exports = { convert, toUzs, format, formatAll };
