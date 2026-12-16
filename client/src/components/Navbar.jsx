import { Link, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';

// The My Saved link is added in step 10.
export default function Navbar() {
  const { user, checking, checkFailed, retryCheck, logout } = useAuth();
  const { pathname, search, state } = useLocation();

  // Tells the login and register pages where to return to. When one of them is already
  // open, keep the page it was opened from.
  const onAuthPage = pathname === '/login' || pathname === '/register';
  const authState = onAuthPage ? state : { from: pathname + search };

  return (
    <header className="navbar">
      <nav className="container navbar-inner">
        <Link to="/" className="brand">
          Tokyo Travel Guide
        </Link>
        <div className="nav-links">
          <Link to="/">Explore</Link>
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
            <button type="button" className="link-button" onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
