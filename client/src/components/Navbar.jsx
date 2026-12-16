import { startTransition } from 'react';
import { Link, useLocation, useMatch, useNavigate } from 'react-router';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, checking, checkFailed, retryCheck, logout } = useAuth();
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const onSavedPage = useMatch('/saved');

  // Tells the login and register pages where to return to. When one of them is already
  // open, keep the page it was opened from.
  const onAuthPage = pathname === '/login' || pathname === '/register';
  const authState = onAuthPage ? state : { from: pathname + search };

  // /saved needs a login, so leave it for Home. The router changes pages in a transition. Both
  // changes must be in the same one, or ProtectedRoute would go to /login first.
  function handleLogout() {
    startTransition(() => {
      if (onSavedPage) navigate('/');
      logout();
    });
  }

  return (
    <header className="navbar">
      <nav className="container navbar-inner">
        <Link to="/" className="brand">
          Tokyo Travel Guide
        </Link>
        <div className="nav-links">
          <Link to="/">Explore</Link>
          {user && <Link to="/saved">My Saved</Link>}
          {/* While checking, show neither set of links, so the wrong one never flashes. */}
          {!checking && !checkFailed && !user && (
            <>
              <Link to="/login" state={authState} replace={onAuthPage}>
                Login
              </Link>
              <Link to="/register" state={authState} replace={onAuthPage}>
                Register
              </Link>
            </>
          )}
          {checkFailed && (
            <button
              type="button"
              className="link-button"
              title="Could not check your login"
              onClick={retryCheck}
            >
              Try again
            </button>
          )}
          {user && (
            <span className="user-name" title={user.name}>
              {user.name}
            </span>
          )}
          {(user || checkFailed) && (
            <button type="button" className="link-button" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
