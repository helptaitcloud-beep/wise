import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const defaultProfile = {
  firstName: '',
  lastName: '',
  dob: '',
  accountName: '',
  email: '',
  phoneCountryCode: '+91',
  phone: '',
};

const Step = ({ title, children }) => (
  <div style={{ padding: 20 }}>
    <h3>{title}</h3>
    <div style={{ marginTop: 10 }}>{children}</div>
  </div>
);

const SetupWizard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('profile');
    const base = saved ? JSON.parse(saved) : defaultProfile;
    // Prefill email from auth
    return { ...base, email: base.email || user?.email || '' };
  });

  useEffect(() => {
    const isCompleted = localStorage.getItem('profileCompleted') === 'true';
    if (isCompleted) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setProfile((p) => ({ ...p, [name]: value }));
  };

  const next = () => setStep((s) => Math.min(2, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  const complete = () => {
    localStorage.setItem('profile', JSON.stringify(profile));
    localStorage.setItem('profileCompleted', 'true');
    navigate('/vps-plans');
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Welcome! Let’s set up your account</h2>
      <p>Complete these steps. You can edit details anytime in Account Details.</p>
      {step === 1 && (
        <Step title="Basic Profile">
          <div style={{ maxWidth: 520 }}>
            <label>First Name</label>
            <input name="firstName" value={profile.firstName} onChange={onChange} className="input" />
            <label>Last Name</label>
            <input name="lastName" value={profile.lastName} onChange={onChange} className="input" />
            <label>Date of Birth</label>
            <input name="dob" type="date" value={profile.dob} onChange={onChange} className="input" />
            <label>Account Name</label>
            <input name="accountName" value={profile.accountName} onChange={onChange} className="input" />
            <label>Email Address</label>
            <input name="email" type="email" value={profile.email} onChange={onChange} className="input" disabled />
            <label>Phone</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <select name="phoneCountryCode" value={profile.phoneCountryCode} onChange={onChange} className="input" style={{ width: 120 }}>
                <option value="+91">+91 (IN)</option>
                <option value="+1">+1 (US)</option>
                <option value="+44">+44 (UK)</option>
              </select>
              <input name="phone" value={profile.phone} onChange={onChange} className="input" style={{ flex: 1 }} />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="primary-btn" onClick={next}>Next</button>
          </div>
        </Step>
      )}
      {step === 2 && (
        <Step title="Review & Continue">
          <p>Please review your details. You can modify them later in Account Details.</p>
          <ul>
            <li><strong>First Name:</strong> {profile.firstName || '—'}</li>
            <li><strong>Last Name:</strong> {profile.lastName || '—'}</li>
            <li><strong>DOB:</strong> {profile.dob || '—'}</li>
            <li><strong>Account Name:</strong> {profile.accountName || '—'}</li>
            <li><strong>Email:</strong> {profile.email || '—'}</li>
            <li><strong>Phone:</strong> {profile.phoneCountryCode} {profile.phone || '—'}</li>
          </ul>
          <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
            <button className="primary-btn" onClick={back}>Back</button>
            <button className="primary-btn" onClick={complete}>Complete Setup</button>
          </div>
        </Step>
      )}
    </div>
  );
};

export default SetupWizard;