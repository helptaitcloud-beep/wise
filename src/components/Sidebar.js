import React, { useState } from 'react';
import './Sidebar.css';
import { FaHome, FaServer, FaCreditCard, FaLifeRing, FaShieldAlt, FaWallet } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const [openVPS, setOpenVPS] = useState(true);
  const [openBilling, setOpenBilling] = useState(false);
  const { isAdmin } = useAuth();

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <div className="sidebar">
      <div className="logo-container">
        <div className="logo">HOSTINGER</div>
      </div>
      <nav className="sidebar-nav">
        <ul>
          <li className={isActive('/dashboard') ? 'active' : ''}>
            <Link to="/dashboard"><FaHome className="nav-icon" /> Home</Link>
          </li>

          <li className={`section ${openVPS ? 'open' : ''}`}>
            <button className="section-toggle" onClick={() => setOpenVPS((s) => !s)}>
              <FaServer className="nav-icon" /> VPS
              <span className="chevron">{openVPS ? '▾' : '▸'}</span>
            </button>
            {openVPS && (
              <ul className="subnav">
                <li className={isActive('/dashboard') ? 'active' : ''}>
                  <Link to="/dashboard">Active Services</Link>
                </li>
                <li className={isActive('/vps-plans') ? 'active' : ''}>
                  <Link to="/vps-plans">Order a New Service</Link>
                </li>
                <li className={isActive('/vps-management') ? 'active' : ''}>
                  <Link to="/vps-management">VPS Management</Link>
                </li>
              </ul>
            )}
          </li>

          <li className={`section ${openBilling ? 'open' : ''}`}>
            <button className="section-toggle" onClick={() => setOpenBilling((s) => !s)}>
              <FaCreditCard className="nav-icon" /> Billing
              <span className="chevron">{openBilling ? '▾' : '▸'}</span>
            </button>
            {openBilling && (
              <ul className="subnav">
                <li className={isActive('/billing/subscriptions') ? 'active' : ''}>
                  <Link to="/billing/subscriptions">Subscriptions</Link>
                </li>
                <li className={isActive('/billing/history') ? 'active' : ''}>
                  <Link to="/billing/history">Payment History</Link>
                </li>
                <li className={isActive('/billing/methods') ? 'active' : ''}>
                  <Link to="/billing/methods">Payment Methods</Link>
                </li>
                <li className={isActive('/wallet') ? 'active' : ''}>
                  <Link to="/wallet"><FaWallet className="nav-icon" /> Wallet</Link>
                </li>
              </ul>
            )}
          </li>

          {isAdmin && (
            <li className={isActive('/admin') ? 'active' : ''}>
              <Link to="/admin"><FaShieldAlt className="nav-icon" /> Admin</Link>
            </li>
          )}
        </ul>
      </nav>
      <div className="account-section">
        <Link to="/support" className="account-link">
          <span className="account-icon">
            <FaLifeRing />
          </span>
          Support
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;