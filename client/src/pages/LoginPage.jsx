import { Link, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import AuthForm from '../components/AuthForm.jsx';

export default function LoginPage() {
  const { login, expired } = useAuth();
  const { state } = useLocation(); // passed on, so Register also returns to the right page

  return (
    <AuthForm
      title="Login"
      submitLabel="Login"
      sendingLabel="Logging in..."
      onSubmit={login}
      footer={
        <>
          No account yet?{' '}
          <Link to="/register" state={state} replace>
            Register
          </Link>
        </>
      }
    >
      {expired && (
        <p className="form-error" role="alert">
          Your login has expired. Please log in again.
        </p>
      )}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
    </AuthForm>
  );
}
