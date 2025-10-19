import React, { useState, useRef, useEffect } from 'react';
import './Header.css';
import { FaSearch, FaBell, FaQuestionCircle, FaBars, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FirebaseStatus from './FirebaseStatus';

const Header = ({ onMenuToggle, isMenuOpen }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'renewal', message: 'Service hPanel VPS-1 renews in 7 days.' },
    { id: 2, type: 'suspended', message: 'Payment failed. Service VPS-1 is suspended.' },
    { id: 3, type: 'terminated', message: 'Service VPS-2 has been terminated.' },
  ]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const clearNotifications = () => setNotifications([]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="mobile-menu-btn" onClick={onMenuToggle}>
          {isMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input type="text" placeholder="Search" className="search-input" />
          <div className="search-shortcut">Ctrl + K</div>
        </div>
      </div>
      <div className="header-actions">
        <button className="support-btn" onClick={() => navigate('/support')}>Support</button>
        <div className="header-icons">
          <button className="icon-btn" onClick={() => setShowNotifications((s) => !s)}>
            <FaBell />
            {notifications.length > 0 && <span className="notif-dot" />}
          </button>
          <div className={`notif-dropdown ${showNotifications ? 'open' : ''}`} ref={dropdownRef}>
            <div className="notif-header">
              <span>Notifications</span>
              <button className="link-btn" onClick={clearNotifications}>Clear all</button>
            </div>
            {notifications.length === 0 ? (
              <div className="notif-empty">No notifications</div>
            ) : (
              <ul className="notif-list">
                {notifications.map((n) => (
                  <li key={n.id} className={`notif-item ${n.type}`}>
                    {n.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button className="icon-btn" onClick={() => navigate('/faq')}>
            <FaQuestionCircle />
          </button>
          <div className="user-menu">
            <button className="icon-btn user-icon" onClick={() => navigate('/profile')}>
              <span className="user-initial">
                {user?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </span>
            </button>
            <div className="user-dropdown">
              <div className="user-info">
                <div className="user-name">{user?.displayName || 'User'}</div>
                <div className="user-email">{user?.email}</div>
              </div>
              <div className="user-actions">
                <button onClick={() => navigate('/profile')}>Profile</button>
                <button onClick={() => navigate('/billing/methods')}>Billing</button>
                <button onClick={handleLogout}>Logout</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;