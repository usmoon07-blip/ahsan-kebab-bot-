import { tg } from './telegram';

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Init-Data': tg?.initData || '',
      'ngrok-skip-browser-warning': '1',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'network'), { code: data.error || 'network' });
  return data;
}

export const api = {
  config: () => request('/config'),
  products: () => request('/products'),
  me: () => request('/me'),
  updateMe: (body) => request('/me', { method: 'PATCH', body: JSON.stringify(body) }),
  orders: () => request('/orders'),
  createOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
};
