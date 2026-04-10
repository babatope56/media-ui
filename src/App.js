import React, { useState, useEffect } from 'react';
import './App.css';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import { authAPI } from './services/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verify session via the /me endpoint — relies on the httpOnly JWT cookie
    authAPI.me()
      .then((response) => {
        setCurrentUser(response.data.username);
        setIsAuthenticated(true);
      })
      .catch(() => {
        // 401 or network error — treat as logged out
        setIsAuthenticated(false);
      })
      .finally(() => setLoading(false));

    // Listen for the 401 event fired by the Axios response interceptor
    const onSessionExpired = () => {
      setIsAuthenticated(false);
      setCurrentUser(null);
    };
    window.addEventListener('session-expired', onSessionExpired);
    return () => window.removeEventListener('session-expired', onSessionExpired);
  }, []);

  const handleLogin = (username) => {
    setCurrentUser(username);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Ignore errors — clear local state regardless
    }
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="app">
      {isAuthenticated ? (
        <DashboardPage
          user={currentUser}
          onLogout={handleLogout}
        />
      ) : (
        <AuthPage onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;
