import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { api, getToken, setToken, TOKEN_KEY } from './api.js';

const CHECK_TIMEOUT_MS = 10_000;

const AuthContext = createContext(null);

// Usage: const { user, checking, checkFailed, retryCheck, login, register, logout } = useAuth();
// - user: { id, name, email }, or null when not known to be logged in
// - checking: true while a saved token is being checked
// - checkFailed: true when there is a saved token but it could not be checked (e.g. the
//   server is down). The user may still be logged in. retryCheck tries again.
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Without a token there is nothing to check: the user is logged out.
  const [checking, setChecking] = useState(() => Boolean(getToken()));
  const [checkFailed, setCheckFailed] = useState(false);
  // Goes up by 1 on each check, login and logout, so late replies to older checks are ignored.
  const latestCheck = useRef(0);

  // Sets the whole login state at once, and cancels any check still running.
  function finish(newUser) {
    latestCheck.current += 1;
    setUser(newUser);
    setChecking(false);
    setCheckFailed(false);
  }

  // Finds out who the saved token belongs to.
  async function checkToken() {
    const token = getToken();
    if (!token) {
      finish(null);
      return;
    }

    latestCheck.current += 1;
    const thisCheck = latestCheck.current;
    setUser(null);
    setChecking(true);
    setCheckFailed(false);

    try {
      const data = await api('/auth/me', { signal: AbortSignal.timeout(CHECK_TIMEOUT_MS) });
      if (thisCheck !== latestCheck.current) return;
      if (!data?.user) throw new Error('The server sent an unexpected response.');
      finish(data.user);
    } catch (error) {
      if (thisCheck !== latestCheck.current) return;
      if (error.status !== 401) {
        // The token may still be good, so keep it.
        setChecking(false);
        setCheckFailed(true);
      } else if (getToken() !== token) {
        // Another tab replaced the token in the meantime: check the new one.
        checkToken();
      } else {
        setToken(null);
        finish(null);
      }
    }
  }

  useEffect(() => {
    checkToken();

    // Runs when another tab logs in or out. key is null when all storage was cleared.
    function handleStorage(event) {
      if (event.key === TOKEN_KEY || event.key === null) checkToken();
    }
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      latestCheck.current += 1;
    };
  }, []);

  // Login and register both answer with { token, user }.
  async function authenticate(path, body) {
    const data = await api(path, { method: 'POST', body });
    // api() returns null when the response was not JSON
    if (data === null) throw new Error('The server sent an unexpected response.');
    if (!setToken(data.token)) {
      // After a register the account exists by now, so the next step is to log in.
      throw new Error(
        'Your browser is blocking storage for this site, so you cannot be logged in. Allow it, then log in.'
      );
    }
    finish(data.user);
  }

  // Both throw an Error with the server's message when they fail.
  function login({ email, password }) {
    return authenticate('/auth/login', { email, password });
  }

  function register({ name, email, password }) {
    return authenticate('/auth/register', { name, email, password });
  }

  // Only forgets the token in the browser, so it also works when the server is down.
  function logout() {
    setToken(null);
    finish(null);
  }

  const value = { user, checking, checkFailed, retryCheck: checkToken, login, register, logout };
  return <AuthContext value={value}>{children}</AuthContext>;
}
