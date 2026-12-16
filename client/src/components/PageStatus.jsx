import { Link } from 'react-router';

// Shown by a page while its data is loading, or when loading failed.
// onRetry is called by "Try again", e.g. the reload function from useApi.
// inSection: for one part of a page that has its own h1. Uses an h3 and no link to Explore.
export default function PageStatus({ error, onRetry, inSection = false }) {
  if (!error) {
    return (
      <p className="muted" role="status">
        Loading...
      </p>
    );
  }

  // 400 means the address itself is wrong, e.g. /spots/abc. Trying again would not help.
  const notFound = error.status === 404 || error.status === 400;
  const Heading = inSection ? 'h3' : 'h1';

  return (
    <section className="error-box" role="alert">
      <Heading>{notFound ? 'Not found' : 'Something went wrong'}</Heading>
      <p>{error.message}</p>
      {!notFound && (
        <p>
          <button type="button" className="button" onClick={onRetry}>
            Try again
          </button>
        </p>
      )}
      {!inSection && <Link to="/">Back to Explore</Link>}
    </section>
  );
}
