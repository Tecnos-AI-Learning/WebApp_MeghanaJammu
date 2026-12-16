// Small fetch wrapper for the Express API.
// - Adds "Authorization: Bearer <token>" when the user is logged in.
// - Sends and receives JSON.
// - Throws an Error with the server's message (and .status) on failure.

export const TOKEN_KEY = 'tokyo_guide_token';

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

// Usage: api('/categories')  or  api('/auth/login', { method: 'POST', body: { email, password } })
// Pass a signal (e.g. AbortSignal.timeout(10_000)) to stop waiting for the server.
export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is it running?');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Response had no JSON body
  }

  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}
