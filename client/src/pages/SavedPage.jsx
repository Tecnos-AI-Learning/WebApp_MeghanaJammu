import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import PageStatus from '../components/PageStatus.jsx';
import SpotCard from '../components/SpotCard.jsx';
import { UNCONFIRMED_MESSAGE, useSavedSpots } from '../useSavedSpots.js';

// A spot card with a Remove button.
// - onRemoved: called after the server removed the spot
// - onTimeout: called with the error when the server did not answer in time
function SavedSpot({ spot, onRemoved, onTimeout }) {
  const { userApi } = useAuth();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  async function handleRemove() {
    setError(null);
    setSending(true);
    try {
      await userApi(`/saved/${spot.id}`, { method: 'DELETE' });
      onRemoved();
    } catch (err) {
      setError(err);
      setSending(false);
      if (err.timedOut) onTimeout(err);
    }
  }

  return (
    <div className="saved-item">
      <SpotCard spot={spot} />
      <button
        type="button"
        className="button button-secondary"
        aria-label={`Remove ${spot.name}`}
        disabled={sending}
        onClick={handleRemove}
      >
        {sending ? 'Removing...' : 'Remove'}
      </button>
      {error && (
        <p className="form-error" role="alert">
          Could not remove this spot. {error.message}
        </p>
      )}
    </div>
  );
}

// Shown inside ProtectedRoute, so there is always a logged-in user here.
export default function SavedPage() {
  const { spots, error, reload, setSpots } = useSavedSpots();
  const [timeoutMessage, setTimeoutMessage] = useState(null);
  const [unconfirmed, setUnconfirmed] = useState(false); // true once a remove timed out

  // The spot may have been removed anyway, so load the list again to show the real state.
  function handleTimeout(err) {
    setTimeoutMessage(err.message);
    setUnconfirmed(true);
    reload();
  }

  function handleRetry() {
    setTimeoutMessage(null);
    reload();
  }

  if (error) {
    return (
      <PageStatus
        error={unconfirmed ? new Error(UNCONFIRMED_MESSAGE) : error}
        onRetry={handleRetry}
      />
    );
  }

  const timeoutNotice = timeoutMessage && (
    <p className="form-error page-notice" role="alert">
      {timeoutMessage}
    </p>
  );

  if (!spots) {
    return (
      <section>
        {timeoutNotice}
        <PageStatus />
      </section>
    );
  }

  return (
    <section>
      <h1>My Saved</h1>
      {timeoutNotice}
      {spots.length === 0 ? (
        <div className="empty-state panel">
          <Icon name="heart" />
          <h2>No saved spots yet</h2>
          <p>Found a place you like? Press Save on its page and it will wait for you here.</p>
          <Link to="/" className="button">
            Explore Tokyo
          </Link>
        </div>
      ) : (
        <div className="card-grid">
          {spots.map((spot) => (
            <SavedSpot
              key={spot.id}
              spot={spot}
              onRemoved={() => {
                setTimeoutMessage(null);
                // null while the list is being loaded again
                setSpots((current) => current && current.filter((s) => s.id !== spot.id));
              }}
              onTimeout={handleTimeout}
            />
          ))}
        </div>
      )}
    </section>
  );
}
