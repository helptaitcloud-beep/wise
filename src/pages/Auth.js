import React, { useState } from 'react';
import './Auth.css';
import { FaGoogle, FaEye, FaEyeSlash } from 'react-icons/fa';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Auth = ({ mode = 'login' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, googleLogin } = useAuth();

  const pageMode = location.pathname.includes('login') ? 'login' : mode;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const toggleMode = () => {
    navigate(pageMode === 'login' ? '/register' : '/login');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const action = pageMode === 'login' ? login : register;
    const res = await action(email, password, remember);

    if (res.ok) {
      navigate(pageMode === 'login' ? '/setup' : '/verify');
    } else {
      setError(res.error || `${pageMode === 'login' ? 'Login' : 'Registration'} failed`);
    }
  };

  const onGoogle = async () => {
    setError('');
    const res = await googleLogin(remember);
    if (res.ok) navigate('/setup');
    else setError(res.error || 'Google login failed');
  };

  return (
    <div className="auth-page">
      <div className="hostinger-logo">HOSTINGER</div>

      <div className="auth-card">
        <h2 className="auth-title">{pageMode === 'login' ? 'Log in' : 'Register'}</h2>

        {/* ✅ Google Login only */}
        <div className="oauth-row" style={{ gridTemplateColumns: '1fr' }}>
          <button className="oauth-btn" onClick={onGoogle}>
            <FaGoogle className="oauth-icon" />
            Continue with Google
          </button>
        </div>

        <div className="or-divider">or</div>

        <form className="auth-form" onSubmit={onSubmit}>
          <label className="input-label">Email address</label>
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label className="input-label">Password</label>
          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              className="input password-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <input
              id="remember"
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <label htmlFor="remember" className="input-label" style={{ margin: 0 }}>
              Remember me
            </label>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="primary-btn">
            {pageMode === 'login' ? 'Log in' : 'Register'}
          </button>
        </form>

        <div className="switch-mode">
          {pageMode === 'login' ? (
            <>
              Don’t have an account?{' '}
              <button className="link-btn" onClick={toggleMode}>Sign Up</button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button className="link-btn" onClick={toggleMode}>Log in</button>
            </>
          )}
        </div>

        <div className="support-links">
          <Link to="/forgot" className="legal-link">
            Can’t Access Your Account?
          </Link>
        </div>

        <div className="legal">
          By continuing you agree with our{' '}
          <Link to="#" className="legal-link">Terms of Service</Link> and confirm that you have read our{' '}
          <Link to="#" className="legal-link">Privacy Policy</Link>
        </div>
      </div>
    </div>
  );
};

export default Auth;
