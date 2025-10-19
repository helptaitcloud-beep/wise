import React, { useEffect, useState } from 'react';

const defaultProfile = {
  fullName: '',
  country: '',
  address: '',
  city: '',
  postalCode: '',
  phone: '',
};

const Profile = () => {
  const [profile, setProfile] = useState(defaultProfile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const existing = localStorage.getItem('profile');
    if (existing) setProfile(JSON.parse(existing));
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setProfile((p) => ({ ...p, [name]: value }));
  };

  const onSave = (e) => {
    e.preventDefault();
    localStorage.setItem('profile', JSON.stringify(profile));
    localStorage.setItem('profileCompleted', 'true');
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Account Details</h2>
      <p>Edit your profile information. This is required before purchasing.</p>
      <form onSubmit={onSave} style={{ maxWidth: 520 }}>
        <label>Full Name</label>
        <input name="fullName" value={profile.fullName} onChange={onChange} className="input" />
        <label>Country</label>
        <input name="country" value={profile.country} onChange={onChange} className="input" />
        <label>Address</label>
        <input name="address" value={profile.address} onChange={onChange} className="input" />
        <label>City</label>
        <input name="city" value={profile.city} onChange={onChange} className="input" />
        <label>Postal Code</label>
        <input name="postalCode" value={profile.postalCode} onChange={onChange} className="input" />
        <label>Phone</label>
        <input name="phone" value={profile.phone} onChange={onChange} className="input" />
        <button className="primary-btn" type="submit" style={{ marginTop: 12 }}>Save changes</button>
      </form>
      {saved && <div className="hint" style={{ marginTop: 10 }}>Profile saved.</div>}
    </div>
  );
};

export default Profile;