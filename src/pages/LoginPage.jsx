import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/AuthLayout';
import { AlertIcon, EyeIcon, EyeOffIcon, LockIcon, MailIcon } from '../components/Icons';

export function LoginPage({ onSwitchToSignup, onSwitchToForgot }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email: trimmedEmail, password });
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your personal tasks and deadlines."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <button type="button" className="auth-link-btn" onClick={onSwitchToSignup}>
            Create an account
          </button>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="auth-alert error" role="alert">
            <AlertIcon size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="field">
          <label htmlFor="login-email" className="field-label">
            Email address
          </label>
          <div className="input-with-icon">
            <span className="input-leading-icon">
              <MailIcon size={17} />
            </span>
            <input
              id="login-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={submitting}
              required
            />
          </div>
        </div>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="login-password" className="field-label">
              Password
            </label>
            <button
              type="button"
              className="auth-link-btn subtle"
              onClick={onSwitchToForgot}
            >
              Forgot password?
            </button>
          </div>
          <div className="input-with-icon has-trailing">
            <span className="input-leading-icon">
              <LockIcon size={17} />
            </span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={submitting}
              required
            />
            <button
              type="button"
              className="input-trailing-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary auth-submit-btn"
          disabled={submitting}
        >
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  );
}
