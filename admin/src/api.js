const TOKEN_KEY = 'adminToken';

export const auth = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      Authorization: `Bearer ${auth.get() || ''}`,
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login') {
    auth.clear();
    window.dispatchEvent(new Event('admin-logout'));
  }
  if (!res.ok) throw Object.assign(new Error(data.error || 'network'), { code: data.error || 'network' });
  return data;
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });

export const api = {
  login: (password) => request('/login', json('POST', { password })),
  stats: (period) => request(`/stats?period=${period}`),
  orders: (params) => request(`/orders?${new URLSearchParams(params)}`),
  updateOrder: (id, body) => request(`/orders/${id}`, json('PATCH', body)),
  products: () => request('/products'),
  createProduct: (body) => request('/products', json('POST', body)),
  updateProduct: (id, body) => request(`/products/${id}`, json('PUT', body)),
  toggleProduct: (id) => request(`/products/${id}/toggle`, { method: 'PATCH' }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  upload: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/upload', { method: 'POST', body: fd });
  },
  customers: () => request('/customers'),
  settings: () => request('/settings'),
  saveSettings: (body) => request('/settings', json('PUT', body)),
};
