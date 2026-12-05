// Talks to the game backend's admin API. No password, hash or key lives here: the server checks the sign-in and returns a
// 30-minute token, kept in sessionStorage (gone when the tab closes).

/** Admin API of the production backend (AdminApiUrl output of the game-midnight-inn-prod stack). Not a secret. */
const PROD_API = 'https://0yvfx6oii4.execute-api.us-east-1.amazonaws.com';
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const API_BASE = LOCAL ? '' : PROD_API;

const KEY = 'mk-admin-session';

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

export function session() {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (s && s.token && Date.parse(s.expiresAt) > Date.now() + 5000) return s;
  } catch { /* corrupt entry: treat as signed out */ }
  sessionStorage.removeItem(KEY);
  return null;
}

const keep = (s) => sessionStorage.setItem(KEY, JSON.stringify(s));
export const signOut = () => sessionStorage.removeItem(KEY);

async function call(method, path, body, auth = true) {
  if (!LOCAL && !API_BASE) throw new ApiError(0, 'not_configured', 'Admin API chưa được cấu hình.');
  const headers = { 'content-type': 'application/json' };
  const s = auth ? session() : null;
  if (auth && !s) throw new ApiError(401, 'missing_token', 'Phiên đã hết hạn.');
  if (s) headers.authorization = `Bearer ${s.token}`;
  let res;
  try {
    res = await fetch(API_BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', credentials: 'omit' });
  } catch {
    throw new ApiError(0, 'network', 'Không kết nối được máy chủ.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const code = data?.error?.code || 'error';
    // A wrong current password in the change form is a 401 too, but the session itself is still good.
    if (res.status === 401 && auth && code !== 'invalid_credentials') signOut();
    throw new ApiError(res.status, code, data?.error?.message);
  }
  return data;
}

export async function login(email, password) {
  const s = await call('POST', '/v1/admin/login', { email, password }, false);
  keep(s);
  return s;
}

export async function changePassword(currentPassword, newPassword) {
  const s = await call('POST', '/v1/admin/password', { currentPassword, newPassword });
  keep(s);
  return s;
}

export const stats = () => call('GET', '/v1/admin/stats');
export const players = (offset, limit) => call('GET', `/v1/admin/players?offset=${offset}&limit=${limit}`);
