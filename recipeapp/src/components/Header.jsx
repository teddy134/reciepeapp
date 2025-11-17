import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Header.css';

const Header = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { user, logout } = useAuth();

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">Recipe App</div>

        <div className="search-bar">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM18 18l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search for recipes, ingredients etc..."
            className="search-input"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        <div className="auth-buttons">
          {user ? (
            <>
              <span className="user-name">Hello, {user.name}!</span>
              <button className="btn-secondary" onClick={logout}>Log Out</button>
            </>
          ) : (
            <>
              <button className="btn-secondary">Log In</button>
              <button className="btn-primary">Want to Join?</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
