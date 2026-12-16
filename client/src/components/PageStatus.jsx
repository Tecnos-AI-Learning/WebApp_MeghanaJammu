import { Link } from 'react-router';

// Shown by a page while its data is loading, or when loading failed.
// onRetry is called by "Try again", e.g. the reload function from useApi.
export default function PageStatus({ error, onRetry }) {
  if (!error) {
    return (
      <p className="muted" role="status">
        Loading...
      </p>
    );
  }

  // 400 means the address itself is wrong, e.g. /spots/abc. Trying again would not help.
  const notFound = error.status === 404 || error.status === 400;

  return (
    <section className="error-box" role="alert">
      <h1>{notFound ? 'Not found' : 'Something went wrong'}</h1>
      <p>{error.message}</p>
      {!notFound && (
        <p>
          <button type="button" className="button" onClick={onRetry}>
            Try again
          </button>
        </p>
      )}
      <Link to="/">Back to Explore</Link>
    </section>
  );
}
