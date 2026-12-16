import { Fragment } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import PageStatus from './PageStatus.jsx';

// Wraps a page that needs a login. Logged-out users go to /login and come back afterwards.
export default function ProtectedRoute({ children }) {
  const { user, checking, checkFailed, retryCheck } = useAuth();
  const { pathname, search } = useLocation();

  if (checking) return <PageStatus />;

  // The user may still be logged in, so do not send them to /login.
  if (checkFailed) {
    return <PageStatus error={new Error('Could not check your login.')} onRetry={retryCheck} />;
  }

  if (!user) return <Navigate to="/login" state={{ from: pathname + search }} replace />;

  // The key starts the page from scratch for a different user, so it never shows old data.
  return <Fragment key={user.id}>{children}</Fragment>;
}
