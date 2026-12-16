import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import PageStatus from './PageStatus.jsx';

// The parts that LoginPage and RegisterPage share: sending, the error message and the redirect.
// - children: the labelled fields. Each input's name becomes a key in the values for onSubmit.
// - onSubmit: login or register from useAuth
// - footer: the link to the other page
export default function AuthForm({ title, submitLabel, sendingLabel, onSubmit, footer, children }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  if (checking) return <PageStatus />;

  // Runs right after a login or register, and also when a logged-in user opens this page.
  // "from" is the page whose Login or Register link was used. It is missing when the
  // address was typed by hand, so that goes Home.
  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError(null);
    setSending(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err);
    } finally {
      setSending(false);
    }
  }

  // noValidate: the server checks the fields, so its messages are the ones shown.
  return (
    <section className="auth-page panel">
      <h1>{title}</h1>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {children}
        {error && (
          <p className="form-error" role="alert">
            {error.message}
          </p>
        )}
        <button type="submit" className="button" disabled={sending}>
          {sending ? sendingLabel : submitLabel}
        </button>
      </form>
      <p>{footer}</p>
    </section>
  );
}
