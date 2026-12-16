export const tg = window.Telegram?.WebApp;
export const inTelegram = Boolean(tg?.initData);

export function initTelegram() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  try {
    tg.setBackgroundColor('#ffffff');
    tg.setBottomBarColor?.('#ffffff');
    tg.disableVerticalSwipes?.();
  } catch {
    /* eski Telegram versiyalari */
  }
}

export function setHeader(color) {
  try {
    tg?.setHeaderColor(color);
  } catch {
    /* ignore */
  }
}

export const haptic = {
  tap: () => tg?.HapticFeedback?.impactOccurred('light'),
  success: () => tg?.HapticFeedback?.notificationOccurred('success'),
  error: () => tg?.HapticFeedback?.notificationOccurred('error'),
};

// Onboarding faqat bir marta ko'rinishi uchun: Telegram CloudStorage yoki localStorage
export function storageGet(key) {
  return new Promise((resolve) => {
    const local = localStorage.getItem(key);
    if (local !== null) return resolve(local);
    if (inTelegram && tg.CloudStorage && tg.isVersionAtLeast?.('6.9')) {
      tg.CloudStorage.getItem(key, (err, value) => resolve(err ? null : value || null));
    } else resolve(null);
  });
}

export function storageSet(key, value) {
  localStorage.setItem(key, value);
  if (inTelegram && tg.CloudStorage && tg.isVersionAtLeast?.('6.9')) {
    tg.CloudStorage.setItem(key, value, () => {});
  }
}

export function openPhone(phone) {
  const url = `tel:${phone.replace(/\s/g, '')}`;
  window.location.href = url;
}
