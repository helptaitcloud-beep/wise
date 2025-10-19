import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  FaUser, 
  FaCalendarAlt, 
  FaEnvelope, 
  FaPhone, 
  FaGlobe,
  FaArrowRight,
  FaArrowLeft,
  FaCheck
} from 'react-icons/fa';
import './ProfileWizard.css';

const ProfileWizard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    accountName: '',
    email: user?.email || '',
    phoneNumber: '',
    countryCode: '+1',
    country: 'US'
  });

  const countries = [
    { code: 'US', name: 'United States', dialCode: '+1' },
    { code: 'IN', name: 'India', dialCode: '+91' },
    { code: 'GB', name: 'United Kingdom', dialCode: '+44' },
    { code: 'CA', name: 'Canada', dialCode: '+1' },
    { code: 'AU', name: 'Australia', dialCode: '+61' },
    { code: 'DE', name: 'Germany', dialCode: '+49' },
    { code: 'FR', name: 'France', dialCode: '+33' },
    { code: 'JP', name: 'Japan', dialCode: '+81' },
    { code: 'SG', name: 'Singapore', dialCode: '+65' },
    { code: 'MY', name: 'Malaysia', dialCode: '+60' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCountryChange = (countryCode) => {
    const country = countries.find(c => c.code === countryCode);
    setFormData(prev => ({
      ...prev,
      country: countryCode,
      countryCode: country.dialCode
    }));
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.firstName && formData.lastName && formData.dateOfBirth;
      case 2:
        return formData.accountName && formData.phoneNumber;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: formData.dateOfBirth,
        accountName: formData.accountName,
        phoneNumber: formData.phoneNumber,
        countryCode: formData.countryCode,
        country: formData.country,
        profileCompleted: true,
        updatedAt: new Date()
      });

      navigate('/vps-plans');
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="wizard-step">
      <div className="step-header">
        <div className="step-icon">
          <FaUser />
        </div>
        <h2>Personal Information</h2>
        <p>Let's start with your basic information</p>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>First Name *</label>
          <input
            type="text"
            value={formData.firstName}
            onChange={(e) => handleInputChange('firstName', e.target.value)}
            placeholder="Enter your first name"
            required
          />
        </div>

        <div className="form-group">
          <label>Last Name *</label>
          <input
            type="text"
            value={formData.lastName}
            onChange={(e) => handleInputChange('lastName', e.target.value)}
            placeholder="Enter your last name"
            required
          />
        </div>

        <div className="form-group">
          <label>Date of Birth *</label>
          <input
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
            required
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="wizard-step">
      <div className="step-header">
        <div className="step-icon">
          <FaGlobe />
        </div>
        <h2>Account Details</h2>
        <p>Set up your account information</p>
      </div>

      <div className="form-group">
        <label>Account Name *</label>
        <input
          type="text"
          value={formData.accountName}
          onChange={(e) => handleInputChange('accountName', e.target.value)}
          placeholder="Choose a display name for your account"
          required
        />
      </div>

      <div className="form-group">
        <label>Email Address</label>
        <div className="input-with-icon">
          <FaEnvelope className="input-icon" />
          <input
            type="email"
            value={formData.email}
            disabled
            className="disabled-input"
          />
        </div>
        <small>Email address is pre-filled from your registration</small>
      </div>

      <div className="form-group">
        <label>Phone Number *</label>
        <div className="phone-input-group">
          <select
            value={formData.country}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="country-select"
          >
            {countries.map(country => (
              <option key={country.code} value={country.code}>
                {country.dialCode} {country.name}
              </option>
            ))}
          </select>
          <div className="input-with-icon">
            <FaPhone className="input-icon" />
            <input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              placeholder="Enter your phone number"
              required
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="wizard-step">
      <div className="step-header">
        <div className="step-icon">
          <FaCheck />
        </div>
        <h2>Review & Complete</h2>
        <p>Review your information before proceeding</p>
      </div>

      <div className="review-card">
        <h3>Personal Information</h3>
        <div className="review-item">
          <span className="label">Name:</span>
          <span className="value">{formData.firstName} {formData.lastName}</span>
        </div>
        <div className="review-item">
          <span className="label">Date of Birth:</span>
          <span className="value">{formData.dateOfBirth}</span>
        </div>

        <h3>Account Information</h3>
        <div className="review-item">
          <span className="label">Account Name:</span>
          <span className="value">{formData.accountName}</span>
        </div>
        <div className="review-item">
          <span className="label">Email:</span>
          <span className="value">{formData.email}</span>
        </div>
        <div className="review-item">
          <span className="label">Phone:</span>
          <span className="value">{formData.countryCode} {formData.phoneNumber}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="profile-wizard">
      <div className="wizard-container">
        <div className="wizard-header">
          <h1>Complete Your Profile</h1>
          <p>Set up your account to get started with VPS hosting</p>
        </div>

        <div className="wizard-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${(currentStep / 3) * 100}%` }}
            ></div>
          </div>
          <div className="progress-steps">
            <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
              <div className="step-number">1</div>
              <span>Personal Info</span>
            </div>
            <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
              <div className="step-number">2</div>
              <span>Account Details</span>
            </div>
            <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
              <div className="step-number">3</div>
              <span>Review</span>
            </div>
          </div>
        </div>

        <div className="wizard-content">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </div>

        <div className="wizard-actions">
          {currentStep > 1 && (
            <button 
              className="btn btn-secondary"
              onClick={handlePrevious}
            >
              <FaArrowLeft /> Previous
            </button>
          )}
          
          {currentStep < 3 ? (
            <button 
              className="btn btn-primary"
              onClick={handleNext}
              disabled={!validateStep(currentStep)}
            >
              Next <FaArrowRight />
            </button>
          ) : (
            <button 
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Completing...' : 'Complete Setup'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileWizard;
