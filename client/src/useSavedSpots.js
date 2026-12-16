import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

// Shown when a save or remove timed out, and loading the list after that failed too.
export const UNCONFIRMED_MESSAGE = 'We could not confirm whether the change was saved.';

// Loads the logged-in user's saved spots. Nothing is cached, unlike useApi.
// Only use it in a component that has key={user.id} on itself or a parent, so that everything
// is thrown away when the user changes.
// Usage: const { spots, error, reload, setSpots } = useSavedSpots();
// spots is null until they are loaded.
export function useSavedSpots() {
  const { userApi } = useAuth();
  const [spots, setSpots] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0); // goes up by 1 on each reload

  useEffect(() => {
    let ignore = false; // true once the user has moved on, so a late reply is dropped

    userApi('/saved')
      .then((data) => {
        if (!ignore) setSpots(data);
      })
      .catch((err) => {
        if (!ignore) setError(err);
      });

    return () => {
      ignore = true;
    };
  }, [attempt]);

  // Loads the list again. Clearing the result shows the loading state meanwhile.
  function reload() {
    setSpots(null);
    setError(null);
    setAttempt((n) => n + 1);
  }

  return { spots, error, reload, setSpots };
}
