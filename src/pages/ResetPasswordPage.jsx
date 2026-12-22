import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/AuthLayout';
import { AlertIcon, EyeIcon, EyeOffIcon, LockIcon } from '../components/Icons';

export function ResetPasswordPage({ onComplete }) {
  const { updatePassword, clearPasswordRecovery } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Your new password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(newPassword);
      onComplete?.();
    } catch (err) {
      setError(err?.message || 'Could not update password. Your link may have expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your DueDay account."
      footer={
        <button
          type="button"
          className="auth-link-btn subtle"
          onClick={clearPasswordRecovery}
        >
          Cancel and return to dashboard
        </button>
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
          <label htmlFor="reset-new-password" className="field-label">
            New password
          </label>
          <div className="input-with-icon has-trailing">
            <span className="input-leading-icon">
              <LockIcon size={17} />
            </span>
            <input
              id="reset-new-password"
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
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
          <label htmlFor="reset-confirm-password" className="field-label">
            Confirm new password
          </label>
          <div className="input-with-icon">
            <span className="input-leading-icon">
              <LockIcon size={17} />
            </span>
            <input
              id="reset-confirm-password"
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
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
          {submitting ? 'Updating password...' : 'Update Password'}
        </button>
      </form>
    </AuthLayout>
  );
}
