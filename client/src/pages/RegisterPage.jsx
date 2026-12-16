import { Link, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import AuthForm from '../components/AuthForm.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const { state } = useLocation(); // passed on, so Login also returns to the right page

  return (
    <AuthForm
      title="Register"
      submitLabel="Create account"
      sendingLabel="Creating account..."
      onSubmit={register}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={state} replace>
            Login
          </Link>
        </>
      }
    >
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" autoComplete="name" required />
      </div>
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
          autoComplete="new-password"
          aria-describedby="password-hint"
          required
        />
        <small id="password-hint" className="muted">
          At least 8 characters
        </small>
      </div>
    </AuthForm>
  );
}
