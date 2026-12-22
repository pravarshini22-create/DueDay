import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/AuthLayout';
import { AlertIcon, CheckCircleIcon, MailIcon } from '../components/Icons';

export function ForgotPasswordPage({ onSwitchToLogin }) {
  const { sendPasswordResetEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(trimmedEmail);
      setSent(true);
    } catch (err) {
      setError(err?.message || 'Unable to send reset email. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your registered email address and we'll send you a password reset link."
      footer={
        <>
          Remembered your password?{' '}
          <button type="button" className="auth-link-btn" onClick={onSwitchToLogin}>
            Back to Sign In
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

        {sent ? (
          <div className="auth-alert success" role="status">
            <CheckCircleIcon size={17} />
            <span>
              Check your inbox! If an account exists for <strong>{email.trim()}</strong>,
              we sent a link to reset your password.
            </span>
          </div>
        ) : (
          <>
            <div className="field">
              <label htmlFor="forgot-email" className="field-label">
                Email address
              </label>
              <div className="input-with-icon">
                <span className="input-leading-icon">
                  <MailIcon size={17} />
                </span>
                <input
                  id="forgot-email"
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

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Sending link...' : 'Send Reset Link'}
            </button>
          </>
        )}
      </form>
    </AuthLayout>
  );
}
