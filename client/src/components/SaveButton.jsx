import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import { UNCONFIRMED_MESSAGE, useSavedSpots } from '../useSavedSpots.js';
import Icon from './Icon.jsx';

// Saves or removes a spot. Logged-out users are sent to /login and come back afterwards.
// Give it key={spotId}, so that it starts from scratch for a different spot.
export default function SaveButton({ spotId }) {
  const { user, checking, checkFailed, retryCheck } = useAuth();
  const { pathname, search } = useLocation();
  const [loginNeeded, setLoginNeeded] = useState(false); // true when a click got a 401

  if (user) {
    return (
      <SaveToggle key={user.id} spotId={spotId} onLoggedOut={() => setLoginNeeded(true)} />
    );
  }

  if (checking) {
    return (
      <div className="save-area">
        <button type="button" className="button button-large" disabled>
          <Icon name="heart" />
          Save
        </button>
      </div>
    );
  }

  // The user may still be logged in, so do not send them to /login.
  if (checkFailed) return <SaveProblem message="Could not check your login." onRetry={retryCheck} />;

  const loginState = { from: pathname + search };
  if (loginNeeded) return <Navigate to="/login" state={loginState} replace />;

  return (
    <div className="save-area">
      <Link to="/login" state={loginState} className="button button-large">
        <Icon name="heart" />
        Save
      </Link>
    </div>
  );
}

// Shown instead of the button when it is not known whether the spot is saved.
function SaveProblem({ message, onRetry }) {
  return (
    <div className="save-area">
      <p className="form-error" role="alert">
        {message}
      </p>
      <button type="button" className="link-button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

// The button for a logged-in user.
// onLoggedOut is called when a click got a 401, so the login form can explain it.
function SaveToggle({ spotId, onLoggedOut }) {
  const { userApi } = useAuth();
  const { spots, error: loadError, reload } = useSavedSpots();
  const [changedTo, setChangedTo] = useState(null); // true or false after a click worked
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null); // the message when a click failed
  const [unconfirmed, setUnconfirmed] = useState(false); // true once a click timed out

  function handleRetry() {
    setError(null);
    reload();
  }

  if (loadError) {
    return (
      <SaveProblem
        message={
          unconfirmed
            ? UNCONFIRMED_MESSAGE
            : `Could not check if this spot is saved. ${loadError.message}`
        }
        onRetry={handleRetry}
      />
    );
  }

  const loading = spots === null;
  const saved = changedTo ?? (!loading && spots.some((spot) => spot.id === spotId));

  async function handleClick() {
    setError(null);
    setSending(true);
    try {
      const data = await userApi(`/saved/${spotId}`, { method: saved ? 'DELETE' : 'POST' });
      setChangedTo(data.saved);
    } catch (err) {
      if (err.loggedOut) {
        onLoggedOut();
      } else if (err.timedOut) {
        // The change may have been made anyway, so load the list again to show the real state.
        setError(err.message);
        setUnconfirmed(true);
        setChangedTo(null);
        reload();
      } else {
        setError(`Could not ${saved ? 'remove' : 'save'} this spot. ${err.message}`);
      }
    } finally {
      setSending(false);
    }
  }

  let label = saved ? 'Remove' : 'Save';
  if (unconfirmed && loading) label = 'Checking...';
  if (sending) label = saved ? 'Removing...' : 'Saving...';

  return (
    <div className="save-area">
      {saved && (
        <span className="tag" role="status">
          ✓ Saved
        </span>
      )}
      <button
        type="button"
        className={saved ? 'button button-large button-secondary' : 'button button-large'}
        disabled={loading || sending}
        onClick={handleClick}
      >
        {!saved && <Icon name="heart" />}
        {label}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
