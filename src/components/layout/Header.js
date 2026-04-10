import React from 'react';
import './Header.css';

function Header({ user, onLogout }) {
  return (
    <header className="header">
      <div className="header-container">
        <div className="header-title">
          <h1>🎬 Media Manager</h1>
        </div>
        <div className="header-right">
          <span className="user-name">Welcome, {user}!</span>
          <button onClick={onLogout} className="btn btn-logout">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;

