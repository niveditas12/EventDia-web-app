import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../components/AccountDeletion.css'; // Separate CSS file
import {
  requestAccountDeletion,
  verifyDeleteAccountOtp,
  resendDeleteAccountOtp
} from '../api/api';

const AccountDeletion = () => {
  const navigate = useNavigate();

  // Step management
  const [step, setStep] = useState('delete-form'); // delete-form | delete-otp | delete-success

  // Form data state
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    reason: ''
  });

  // OTP verification state
  const [otpData, setOtpData] = useState({
    request_id: null,
    email: '',
    otp: ''
  });

  // UI states
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [otpExpiry, setOtpExpiry] = useState(null);
  const [estimatedCompletion, setEstimatedCompletion] = useState(null);
  const [phoneError, setPhoneError] = useState('');

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Special handling for phone input
    if (name === 'phone') {
      // Remove any non-digit characters
      const cleanedValue = value.replace(/\D/g, '');

      // Limit to 10 digits
      const truncatedValue = cleanedValue.slice(0, 10);

      setFormData(prev => ({
        ...prev,
        [name]: truncatedValue
      }));

      // Validate phone number
      if (truncatedValue.length > 0 && truncatedValue.length !== 10) {
        setPhoneError('');
      } else {
        setPhoneError('');
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    if (error) setError('');
    if (success) setSuccess('');
  };

  // Handle OTP input changes
  const handleOtpChange = (e) => {
    // Allow only digits for OTP
    const cleanedValue = e.target.value.replace(/\D/g, '');
    setOtpData(prev => ({
      ...prev,
      otp: cleanedValue
    }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Validate phone number
  const validatePhone = (phone) => {
    return phone.length === 10 && /^\d+$/.test(phone);
  };

  // Handle form submission (Step 1)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    // Check if all fields are filled
    if (!formData.email || !formData.phone || !formData.reason) {
      setError('All fields are required');
      setIsLoading(false);
      return;
    }

    // Validate phone number
    if (!validatePhone(formData.phone)) {
      setError('Please enter a valid 10-digit phone number');
      setIsLoading(false);
      return;
    }

    try {
      const res = await requestAccountDeletion(formData);

      // Set OTP data from response
      setOtpData({
        request_id: res.data.request_id,
        email: res.data.email,
        otp: ''
      });

      setOtpExpiry(res.data.otp_expires_at);
      setSuccess(res.message || 'OTP sent to your email. Please verify to confirm account deletion.');

      // Move to OTP verification step
      setStep('delete-otp');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit request. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle OTP verification (Step 2)
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    if (!otpData.otp || otpData.otp.length < 4) {
      setError('Please enter a valid OTP');
      setIsLoading(false);
      return;
    }

    try {
      const res = await verifyDeleteAccountOtp({
        request_id: otpData.request_id,
        email: otpData.email,
        otp: otpData.otp
      });

      setEstimatedCompletion(res.data.estimated_completion);
      setSuccess(res.message || 'OTP verified successfully. Your account deletion request has been confirmed.');

      // Move to success step
      setStep('delete-success');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'OTP verification failed. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle resend OTP
  const handleResendOtp = async () => {
    setResendLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await resendDeleteAccountOtp({
        request_id: otpData.request_id,
        email: otpData.email
      });

      setOtpExpiry(res.data?.otp_expires_at || null);
      setSuccess(res.message || 'OTP resent successfully. Please check your email.');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to resend OTP. Please try again.'
      );
    } finally {
      setResendLoading(false);
    }
  };

  // Handle back to home
  const handleBackToHome = () => {
    navigate('/');
  };

  // Handle cancel deletion
  const handleCancel = () => {
    setStep('delete-form');
    setFormData({ email: '', phone: '', reason: '' });
    setOtpData({ request_id: null, email: '', otp: '' });
    setError('');
    setSuccess('');
    setPhoneError('');
  };

  // Render delete account form
  const renderDeleteForm = () => (
    <form className="delete-form" onSubmit={handleSubmit}>
      <h2 className="delete-form-title">Delete Account</h2>
      <p className="delete-form-subtitle">
        This action is irreversible. Please provide your details to proceed.
      </p>

      {error && (
        <div className="delete-error-message">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="delete-success-message">
          <i className="fas fa-check-circle"></i>
          {success}
        </div>
      )}

      <div className="delete-form-group">
        <label className="delete-form-label">Email Address</label>
        <input
          type="email"
          className="delete-form-control"
          placeholder="your.email@example.com"
          name="email"
          value={formData.email}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
      </div>

      <div className="delete-form-group">
        <label className="delete-form-label">Phone Number</label>
        <div className="delete-phone-input-wrapper">
          <span className="delete-phone-prefix">+91</span>
          <input
            type="tel"
            className="delete-form-control delete-phone-input"
            placeholder="Enter 10-digit number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            disabled={isLoading}
            maxLength="10"
            pattern="\d*"
            inputMode="numeric"
            required
          />
        </div>
        {phoneError && (
          <small className="delete-field-error">{phoneError}</small>
        )}
      </div>

      <div className="delete-form-group">
        <label className="delete-form-label">Reason for Deletion</label>
        <textarea
          className="delete-form-control"
          placeholder="Tell us why you want to delete your account"
          name="reason"
          rows="4"
          value={formData.reason}
          onChange={handleChange}
          disabled={isLoading}
          required
        />
      </div>

      <button
        type="submit"
        className="delete-btn delete-btn-primary"
        disabled={isLoading || (formData.phone.length > 0 && formData.phone.length !== 10)}
      >
        {isLoading ? (
          <>
            <span className="delete-spinner"></span>
            Submitting...
          </>
        ) : (
          'Delete My Account'
        )}
      </button>
    </form>
  );

  // Render OTP verification form
  const renderOtpForm = () => (
    <form className="delete-otp-form" onSubmit={handleVerifyOtp}>
      <h2 className="delete-form-title">Verify OTP</h2>
      <p className="delete-form-subtitle">
        Enter the 4-digit OTP sent to <strong>{otpData.email} & +91 {formData.phone}</strong>
      </p>

      {error && (
        <div className="delete-error-message">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="delete-success-message">
          <i className="fas fa-check-circle"></i>
          {success}
        </div>
      )}
      <p className="delete-success-message">
        <i className="fas fa-info-circle"></i>
        <span>Your account will be permanently deleted. This action cannot be undone.</span>
      </p>
      <div className="delete-form-group">
        <label className="delete-form-label">Enter OTP</label>
        <input
          type="text"
          className="delete-form-control"
          placeholder="Enter 4-digit OTP"
          name="otp"
          value={otpData.otp}
          onChange={handleOtpChange}
          disabled={isLoading}
          maxLength="4"
          pattern="\d*"
          inputMode="numeric"
          required
        />
      </div>

      <button
        type="submit"
        className="delete-btn delete-btn-primary"
        disabled={isLoading || otpData.otp.length !== 4}
      >
        {isLoading ? (
          <>
            <span className="delete-spinner"></span>
            Verifying...
          </>
        ) : (
          'Verify OTP'
        )}
      </button>

      <div className="delete-otp-actions">
        <button
          type="button"
          className="delete-btn-secondary"
          onClick={handleResendOtp}
          disabled={resendLoading || isLoading}
        >
          {resendLoading ? (
            <>
              <span className="delete-spinner-small"></span>
              Resending...
            </>
          ) : (
            'Resend OTP'
          )}
        </button>

        <button
          type="button"
          className="delete-btn-link"
          onClick={handleCancel}
          disabled={isLoading}
        >
          Cancel
        </button>
      </div>
    </form>
  );

  // Render success message with enhanced UI (no auto-redirect)
  const renderSuccess = () => (
    <div className="delete-success-container">



      <div className="delete-success-card">
        <div className="delete-success-icon-large">
          <i className="fas fa-check-circle"></i>
        </div>

        <div className="delete-success-message-large">
          {success || 'Your account deletion request has been successfully verified and confirmed.'}
        </div>

        <div className="delete-success-details">
          <p className="delete-success-detail-item">
            <i className="fas fa-envelope"></i>
            <span>Confirmation sent to: <strong>{otpData.email}</strong></span>
          </p>
          <p className="delete-success-detail-item">
            <i className="fas fa-phone"></i>
            <span>Confirmation sent to: <strong>+91 {formData.phone}</strong></span>
          </p>


        </div>

        <div className="delete-success-actions">
          <button
            className="delete-btn delete-btn-primary delete-btn-large"
            onClick={handleBackToHome}
          >
            <i className="fas fa-home"></i>
            Back to Home
          </button>

          <p className="delete-success-message-small">
            Click the button above to return to the homepage
          </p>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="delete-success-decoration">
        <div className="delete-success-decoration-1"></div>
        <div className="delete-success-decoration-2"></div>
      </div>
    </div>
  );

  return (
    <div className="delete-page-container">
      <div className="delete-form-wrapper">
        {/* Step Indicators with improved styling */}
        <div className="delete-step-indicators">
          <div className={`delete-step ${step === 'delete-form' ? 'active' : ''} ${step !== 'delete-form' ? 'completed' : ''}`}>
            <span className="delete-step-number">
              {step !== 'delete-form' ? <i className="fas fa-check"></i> : '1'}
            </span>
            <span className="delete-step-label">Request</span>
          </div>
          <div className={`delete-step-line ${step !== 'delete-form' ? 'active' : ''}`}></div>

          <div className={`delete-step ${step === 'delete-otp' ? 'active' : ''} ${step === 'delete-success' ? 'completed' : ''}`}>
            <span className="delete-step-number">
              {step === 'delete-success' ? <i className="fas fa-check"></i> : '2'}
            </span>
            <span className="delete-step-label">Verify</span>
          </div>
          <div className={`delete-step-line ${step === 'delete-success' ? 'active' : ''}`}></div>

          <div className={`delete-step ${step === 'delete-success' ? 'active completed' : ''}`}>
            <span className="delete-step-number">3</span>
            <span className="delete-step-label">Complete</span>
          </div>
        </div>

        {/* Render appropriate step */}
        {step === 'delete-form' && renderDeleteForm()}
        {step === 'delete-otp' && renderOtpForm()}
        {step === 'delete-success' && renderSuccess()}
      </div>
    </div>
  );
};

export default AccountDeletion;