const BASE = import.meta.env.VITE_PHP_BASE;

export const ALLOWED_DOMAINS = ['openmind.in', 'vishalretail.co.in'];

export function isDomainAllowed(email) {
  const domain = (email || '').split('@')[1]?.toLowerCase();
  return ALLOWED_DOMAINS.includes(domain);
}

async function call(endpoint, params = {}, method = 'GET') {
  const url = `${BASE}/${endpoint}`;
  const opts = method === 'GET'
    ? { method: 'GET' }
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params) };

  const res = await fetch(url, opts);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Request failed');
  return data;
}

export const sp = {
  sendOtp:          (email)           => call('sp-send-otp',       { email },             'POST'),
  verifyOtp:        (email, otp)      => call('sp-verify-otp',     { email, otp },        'POST'),
  loginWithPassword:(email, password) => call('sp-login-password', { email, password },   'POST'),
  getStores:        ()                => call('sp-get-stores',     {},                    'GET'),
  getDashboard:     (params)          => call('sp-get-dashboard',  params,               'POST'),
  getComplaints:    (params)          => call('sp-get-complaints', params,               'POST'),
  getProducts:      ()                => call('vmm-sp-products',   {},                    'GET'),
  getNatures:       ()                => call('vmm-sp-natures',    {},                    'GET'),
  logComplaint:     (data)            => call('sp-log-complaint',  data,                 'POST'),
};
