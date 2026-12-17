// Small fetch wrapper for the Express API.
// - Adds "Authorization: Bearer <token>" when the user is logged in.
// - Sends and receives JSON.
// - Throws an Error with the server's message (and .status) on failure.

export const TOKEN_KEY = 'tokyo_guide_token';
const TIMEOUT_MS = 10_000;

// localStorage throws an error when the browser blocks storage for this site.
export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

// Returns false if the browser did not allow the change. Pass null to remove the token.
export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

function timeoutError() {
  const error = new Error('The server took too long to answer.');
  error.timedOut = true;
  return error;
}

// Usage: api('/categories')  or  api('/auth/login', { method: 'POST', body: { email, password } })
// Gives up when the server does not answer within 10 seconds. The error then has
// timedOut = true: the server may still have done what was asked.
// The saved token is sent unless another one is passed. For saved spots, use userApi from
// useAuth instead.
export async function api(path, { method = 'GET', body, token = getToken() } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'TimeoutError') throw timeoutError();
    throw new Error('Cannot reach the server. Is it running?');
  }

  let data = null;
  try {
    data = await res.json();
  } catch (err) {
    if (err.name === 'TimeoutError') throw timeoutError();
    // Response had no JSON body
  }

  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}
