import React, { useState } from 'react';
import SignUpForm from '../components/auth/SignUpForm';
import LoginForm from '../components/auth/LoginForm';
import PasswordResetForm from '../components/auth/PasswordResetForm';
import './AuthPage.css';

function AuthPage({ onLogin }) {
  const [authMode, setAuthMode] = useState('signup');

  const toggleAuthMode = () => {
    setAuthMode((currentMode) =>
      currentMode === 'signup' ? 'login' : 'signup'
    );
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>🎬 Media Manager</h1>
            <p>Organize and manage your media library</p>
          </div>

          {authMode === 'signup' ? (
            <SignUpForm onLogin={onLogin} onToggle={toggleAuthMode} />
          ) : authMode === 'login' ? (
            <LoginForm
              onLogin={onLogin}
              onToggle={toggleAuthMode}
              onForgotPassword={() => setAuthMode('reset')}
            />
          ) : (
            <PasswordResetForm onBackToLogin={() => setAuthMode('login')} />
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
