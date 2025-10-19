import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Verify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, sendVerificationEmail, verifyEmail } = useAuth();
  const [status, setStatus] = useState({ sent: false, loading: false, error: null });

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleSend = async () => {
    setStatus((s) => ({ ...s, loading: true, error: null }));
    const res = await sendVerificationEmail();
    if (res.ok) {
      setStatus({ sent: true, loading: false, error: null });
    } else {
      setStatus({ sent: false, loading: false, error: 'Failed to send email' });
    }
  };

  const handleVerified = () => {
    verifyEmail();
    const redirectTo = location.state?.from?.pathname || '/setup';
    navigate(redirectTo, { replace: true });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Email verification required</h2>
      <p>
        We have created your account. Please verify your email address to continue.
      </p>
      <div style={{ marginTop: 12 }}>
        <button onClick={handleSend} disabled={status.loading}>
          {status.loading ? 'Sending…' : status.sent ? 'Resend verification email' : 'Send verification email'}
        </button>
        {status.sent && (
          <p style={{ color: '#555', marginTop: 8 }}>
            Verification email sent. Once verified, click the button below.
          </p>
        )}
      </div>
      <div style={{ marginTop: 20 }}>
        <button onClick={handleVerified} style={{ backgroundColor: '#673DE6', color: 'white', padding: '8px 14px', border: 'none', borderRadius: 4 }}>
          I have verified my email
        </button>
      </div>
    </div>
  );
};

export default Verify;