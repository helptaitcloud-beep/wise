import React, { useState } from 'react';
import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Auth from './pages/Auth';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Forgot from './pages/Forgot';
import FAQ from './pages/FAQ';
import Profile from './pages/Profile';
import SetupWizard from './pages/SetupWizard';
import Subscriptions from './pages/Subscriptions';
import PaymentHistory from './pages/PaymentHistory';
import PaymentMethods from './pages/PaymentMethods';
import VPSPlans from './pages/VPSPlans';
import VPSManagement from './pages/VPSManagement';
import Support from './pages/Support';
import Wallet from './pages/Wallet';
import ProfileWizard from './pages/ProfileWizard';
import Checkout from './pages/Checkout';
import AdminRoute from './components/AdminRoute';
import AdminDashboard from './pages/AdminDashboard';
import Verify from './pages/Verify';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const mainLayout = (content) => (
    <div className="app-container">
      <Sidebar className={isMenuOpen ? 'open' : ''} />
      <div className="main-content">
        <Header onMenuToggle={() => setIsMenuOpen(!isMenuOpen)} isMenuOpen={isMenuOpen} />
        <div className="content-area"><ErrorBoundary>{content}</ErrorBoundary></div>
      </div>
    </div>
  );

  return (
    <Routes>
      {/* Auth routes (public-only) */}
      <Route path="/login" element={<PublicRoute><Auth mode="login" /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Auth mode="register" /></PublicRoute>} />
      <Route path="/forgot" element={<PublicRoute><Forgot /></PublicRoute>} />

      {/* Email verification (standalone) */}
      <Route path="/verify" element={<Verify />} />

      {/* Public FAQ */}
      <Route path="/faq" element={mainLayout(<FAQ />)} />

      {/* Protected routes */}
      <Route path="/dashboard" element={<ProtectedRoute>{mainLayout(<Dashboard />)}</ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute>{mainLayout(<Profile />)}</ProtectedRoute>} />
      <Route path="/setup" element={<ProtectedRoute>{mainLayout(<SetupWizard />)}</ProtectedRoute>} />
      <Route path="/support" element={<ProtectedRoute>{mainLayout(<Support />)}</ProtectedRoute>} />

      {/* Admin route */}
      <Route path="/admin" element={<AdminRoute>{mainLayout(<AdminDashboard />)}</AdminRoute>} />

      {/* Billing */}
      <Route path="/billing/subscriptions" element={<ProtectedRoute>{mainLayout(<Subscriptions />)}</ProtectedRoute>} />
      <Route path="/billing/history" element={<ProtectedRoute>{mainLayout(<PaymentHistory />)}</ProtectedRoute>} />
      <Route path="/billing/methods" element={<ProtectedRoute>{mainLayout(<PaymentMethods />)}</ProtectedRoute>} />
      <Route path="/wallet" element={<ProtectedRoute>{mainLayout(<Wallet />)}</ProtectedRoute>} />

      {/* VPS plans */}
      <Route path="/vps-plans" element={<ProtectedRoute>{mainLayout(<VPSPlans />)}</ProtectedRoute>} />
      <Route path="/vps-management" element={<ProtectedRoute>{mainLayout(<VPSManagement />)}</ProtectedRoute>} />
      
      {/* Profile and Checkout */}
      <Route path="/profile-wizard" element={<ProtectedRoute><ProfileWizard /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />

      {/* Default redirect to register */}
      <Route path="*" element={<Navigate to="/register" replace />} />
    </Routes>
  );
}

export default App;