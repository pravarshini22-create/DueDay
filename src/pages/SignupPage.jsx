import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/AuthLayout';
import {
  AlertIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from '../components/Icons';

export function SignupPage({ onSwitchToLogin }) {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await signUp({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
      });

      // When email confirmation is enabled on Supabase, session will be null
      if (!data?.session) {
        setSuccessMessage(
          `Account created! We sent a verification link to ${trimmedEmail}. Please confirm your email before signing in.`
        );
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setError(err?.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organizing your day in a private, personalized workspace."
      footer={
        <>
          Already have an account?{' '}
          <button type="button" className="auth-link-btn" onClick={onSwitchToLogin}>
            Sign in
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

        {successMessage && (
          <div className="auth-alert success" role="status">
            <CheckCircleIcon size={17} />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="field">
          <label htmlFor="signup-name" className="field-label">
            Full name
          </label>
          <div className="input-with-icon">
            <span className="input-leading-icon">
              <UserIcon size={17} />
            </span>
            <input
              id="signup-name"
              type="text"
              className="input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Priya Sharma"
              autoComplete="name"
              disabled={submitting}
              maxLength={60}
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="signup-email" className="field-label">
            Email address
          </label>
          <div className="input-with-icon">
            <span className="input-leading-icon">
              <MailIcon size={17} />
            </span>
            <input
              id="signup-email"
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
          <label htmlFor="signup-password" className="field-label">
            Password
          </label>
          <div className="input-with-icon has-trailing">
            <span className="input-leading-icon">
              <LockIcon size={17} />
            </span>
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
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

        <div className="field">
          <label htmlFor="signup-confirm-password" className="field-label">
            Confirm password
          </label>
          <div className="input-with-icon">
            <span className="input-leading-icon">
              <LockIcon size={17} />
            </span>
            <input
              id="signup-confirm-password"
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              disabled={submitting}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary auth-submit-btn"
          disabled={submitting}
        >
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
    </AuthLayout>
  );
}
