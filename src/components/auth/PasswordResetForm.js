import React, { useState } from 'react';
import { authAPI } from '../../services/api';
import './AuthForms.css';

function PasswordResetForm({ onBackToLogin }) {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [stage, setStage] = useState('request');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await authAPI.forgotPassword(email);
      setMessage(response.data.message);
      setResetToken(response.data.resetToken || '');
      setStage('reset');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to start password reset. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await authAPI.resetPassword(resetToken, newPassword);
      setMessage(response.data.message);
      setNewPassword('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reset password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={stage === 'request' ? handleRequestReset : handleResetPassword}
      className="auth-form"
    >
      <h2>Reset Password</h2>
      <p className="auth-helper">
        {stage === 'request'
          ? "Enter the email tied to your account to generate a reset token."
          : 'Use the reset token to set a new password.'}
      </p>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      {stage === 'request' ? (
        <div className="form-group">
          <label htmlFor="reset-email">Email</label>
          <input
            type="email"
            id="reset-email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>
      ) : (
        <>
          <div className="form-group">
            <label htmlFor="reset-token">Reset Token</label>
            <input
              type="text"
              id="reset-token"
              name="token"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              placeholder="Paste your reset token"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-password">New Password</label>
            <input
              type="password"
              id="new-password"
              name="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter a new password"
              required
            />
          </div>

          <p className="auth-helper auth-helper-inline">
            Development note: the backend returns the reset token directly until
            email delivery is added.
          </p>
        </>
      )}

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading
          ? 'Working...'
          : stage === 'request'
            ? 'Generate Reset Token'
            : 'Reset Password'}
      </button>

      {stage === 'reset' && (
        <p className="auth-secondary-action">
          <button
            type="button"
            className="toggle-link"
            onClick={() => {
              setStage('request');
              setMessage('');
              setError('');
              setResetToken('');
              setNewPassword('');
            }}
          >
            Start over
          </button>
        </p>
      )}

      <p className="auth-toggle">
        Remembered your password?{' '}
        <button type="button" className="toggle-link" onClick={onBackToLogin}>
          Back to Login
        </button>
      </p>
    </form>
  );
}

export default PasswordResetForm;
