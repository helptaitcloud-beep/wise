import React, { useState } from 'react';
import './Auth.css';

const Forgot = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="auth-page">
      <div className="hostinger-logo">HOSTINGER</div>
      <div className="auth-card">
        <h2 className="auth-title">Reset your password</h2>
        {!sent ? (
          <>
            <div className="hint">Enter your email and we'll send a password reset link.</div>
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
              <button type="submit" className="primary-btn">Send reset link</button>
            </form>
          </>
        ) : (
          <div className="hint">If an account exists for <strong>{email}</strong>, a reset link has been sent. Please check your inbox.</div>
        )}
      </div>
    </div>
  );
};

export default Forgot;