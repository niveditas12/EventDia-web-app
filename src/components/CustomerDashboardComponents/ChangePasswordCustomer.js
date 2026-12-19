import React, { useState } from 'react';
import '../../components/VendorDashboardComponents/MyProfile.css';
import { changePassword } from '../../api/api';

const ChangePasswordCustomer = () => {
  const [formData, setFormData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.current_password.trim()) {
      newErrors.current_password = 'Current password is required';
    }

    if (!formData.new_password.trim()) {
      newErrors.new_password = 'New password is required';
    } else if (formData.new_password.length < 6) {
      newErrors.new_password = 'Password must be at least 6 characters';
    }

    if (!formData.confirm_password.trim()) {
      newErrors.confirm_password = 'Please confirm your new password';
    } else if (formData.confirm_password !== formData.new_password) {
      newErrors.confirm_password = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (loading) {
      return;
    }

    if (!validateForm()) {
      setMessage({ type: 'error', text: 'Please fix the errors in the form' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Call the API with proper field mapping
      const response = await changePassword({
        current_password: formData.current_password,
        new_password: formData.new_password,
        confirm_password: formData.confirm_password
      });
      
      // Show success message
      setMessage({ 
        type: 'success', 
        text: response.message || response.success || 'Password changed successfully!' 
      });
      
      // Reset form
      setFormData({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });
      
      // Reset show password
      setShowPassword({
        current: false,
        new: false,
        confirm: false
      });
      
    } catch (error) {
      console.error('Error changing password:', error);
      
      // Handle API errors
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Error changing password. Please try again.';
      
      setMessage({ 
        type: 'error', 
        text: errorMessage 
      });
      
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      current_password: "",
      new_password: "",
      confirm_password: ""
    });
    setErrors({});
    setMessage({ type: '', text: '' });
    setShowPassword({
      current: false,
      new: false,
      confirm: false
    });
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  return (
    <div className="myprofile-container">
      <div className="myprofile-header">
        <h1 className="myprofile-title">Change Password</h1>
        <p className="myprofile-subtitle">
          For security, enter your current password and set a new password
        </p>
      </div>

      {message.text && (
        <div className={`myprofile-message myprofile-${message.type}`}>
          <div className="myprofile-message-content">
            {message.type === 'success' && (
              <i className="fas fa-check-circle myprofile-message-icon"></i>
            )}
            {message.type === 'error' && (
              <i className="fas fa-exclamation-circle myprofile-message-icon"></i>
            )}
            {message.text}
          </div>
          <button 
            className="myprofile-message-close"
            onClick={() => setMessage({ type: '', text: '' })}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="myprofile-form">
        <div className="myprofile-form-section">
          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Current Password</label>
            <div className="myprofile-input-with-icon">
              <input
                type={showPassword.current ? "text" : "password"}
                name="current_password"
                value={formData.current_password}
                onChange={handleChange}
                className={`myprofile-input ${errors.current_password ? 'myprofile-input-error' : ''}`}
                required
                placeholder="Enter current password"
              />
              <button
                type="button"
                className="myprofile-input-icon"
                onClick={() => togglePasswordVisibility('current')}
              >
                <i className={`fas ${showPassword.current ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.current_password && (
              <div className="myprofile-error-text">{errors.current_password}</div>
            )}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">New Password</label>
            <div className="myprofile-input-with-icon">
              <input
                type={showPassword.new ? "text" : "password"}
                name="new_password"
                value={formData.new_password}
                onChange={handleChange}
                className={`myprofile-input ${errors.new_password ? 'myprofile-input-error' : ''}`}
                required
                placeholder="Enter new password (min. 6 characters)"
              />
              <button
                type="button"
                className="myprofile-input-icon"
                onClick={() => togglePasswordVisibility('new')}
              >
                <i className={`fas ${showPassword.new ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.new_password && (
              <div className="myprofile-error-text">{errors.new_password}</div>
            )}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Confirm New Password</label>
            <div className="myprofile-input-with-icon">
              <input
                type={showPassword.confirm ? "text" : "password"}
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                className={`myprofile-input ${errors.confirm_password ? 'myprofile-input-error' : ''}`}
                required
                placeholder="Confirm new password"
              />
              <button
                type="button"
                className="myprofile-input-icon"
                onClick={() => togglePasswordVisibility('confirm')}
              >
                <i className={`fas ${showPassword.confirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.confirm_password && (
              <div className="myprofile-error-text">{errors.confirm_password}</div>
            )}
          </div>
        </div>

        <div className="myprofile-form-actions">
          <button 
            type="button"
            className="myprofile-cancel-btn"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            type="submit"
            className="myprofile-save-btn"
            disabled={loading}
          >
            {loading ? 'Changing Password...' : 'Change Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordCustomer;