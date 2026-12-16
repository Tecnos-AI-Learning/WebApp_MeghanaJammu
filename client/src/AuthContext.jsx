import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { api, getToken, setToken, TOKEN_KEY } from './api.js';

const TIMEOUT_MS = 10_000;

const AuthContext = createContext(null);

// Usage: const { user, checking, checkFailed, retryCheck, login, register, logout, expired, userApi } = useAuth();
// - user: { id, name, email }, or null when not known to be logged in
// - checking: true while a saved token is being checked
// - checkFailed: true when there is a saved token but it could not be checked (e.g. the
//   server is down). The user may still be logged in. retryCheck tries again.
// - expired: true after a 401 logged the user out, until the next login, register or logout.
//   LoginPage shows the message for it.
// - userApi: like api(), for requests that need a login. A 401 reply logs the user out, and
//   the error then has loggedOut = true.
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Without a token there is nothing to check: the user is logged out.
  const [checking, setChecking] = useState(() => Boolean(getToken()));
  const [checkFailed, setCheckFailed] = useState(false);
  const [expired, setExpired] = useState(false);
  // Goes up by 1 on each check, login and logout, so late replies to older checks are ignored.
  const latestCheck = useRef(0);
  // The token that belongs to user. The saved token can differ for a moment, when another
  // tab has just logged in as someone else.
  const userToken = useRef(null);

  // Sets the whole login state at once, and cancels any check still running.
  function finish(newUser, token = null) {
    latestCheck.current += 1;
    userToken.current = token;
    setUser(newUser);
    setChecking(false);
    setCheckFailed(false);
    setExpired(false);
  }

  // Logs the user out after the server rejected the saved token.
  function expire() {
    setToken(null);
    finish(null);
    setExpired(true);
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
    userToken.current = null;
    setUser(null);
    setChecking(true);
    setCheckFailed(false);
    setExpired(false);

    try {
      const data = await api('/auth/me', { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (thisCheck !== latestCheck.current) return;
      if (!data?.user) throw new Error('The server sent an unexpected response.');
      finish(data.user, token);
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
        expire();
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
    finish(data.user, data.token);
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

  // Always sends the token of the user on the screen, so a click can never change the saved
  // spots of someone who just logged in from another tab.
  async function userApi(path, options) {
    const token = userToken.current;
    try {
      const data = await api(path, { signal: AbortSignal.timeout(TIMEOUT_MS), ...options, token });
      if (data === null) throw new Error('The server sent an unexpected response.');
      return data;
    } catch (error) {
      // Ignore a late 401 for a user who is no longer the current one.
      if (error.status === 401 && token === userToken.current) {
        if (getToken() === token) {
          expire();
          error.loggedOut = true;
        } else {
          // Another tab replaced the token in the meantime: check the new one.
          checkToken();
        }
      }
      throw error;
    }
  }

  const value = {
    user,
    checking,
    checkFailed,
    retryCheck: checkToken,
    login,
    register,
    logout,
    expired,
    userApi,
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
