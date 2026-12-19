import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../../components/VendorDashboardComponents/MyProfile.css';
import { getUserProfile, updateCustomerProfile } from '../../api/api';

const CustomerProfile = () => {
  const INTEREST_OPTIONS = [
    "Music Concerts",
    "Tech Conferences",
    "Food & Drink Festivals",
    "Art & Culture",
    "Workshops & Classes",
    "Networking",
    "Sports",
    "Comedy Shows"
  ];

  const [formData, setFormData] = useState({
    // Personal Information
    name: "",
    phone: "",
    email: "",

    // Profile
    profile_picture: null,
    date_of_birth: "",

    // Location
    city: "",
    country: "India",

    // Preferences
    promo_emails: false,
    sms_notifications: false,
    interests: []
  });

  // State for image preview
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [apiCalled, setApiCalled] = useState(false);

  // Dropdown state for interests
  const [showInterestsDropdown, setShowInterestsDropdown] = useState(false);
  const [interestsSearchTerm, setInterestsSearchTerm] = useState('');
  const [filteredInterests, setFilteredInterests] = useState(INTEREST_OPTIONS);

  // Refs for dropdown
  const interestsDropdownRef = useRef(null);

  // File input ref for clearing
  const fileInputRef = useRef(null);

  // Fetch user profile on component mount
  useEffect(() => {
    fetchUserProfile();
  }, []);

  // Handle click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (interestsDropdownRef.current && !interestsDropdownRef.current.contains(event.target)) {
        setShowInterestsDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Filter interests based on search term
  useEffect(() => {
    if (interestsSearchTerm.trim() === '') {
      setFilteredInterests(INTEREST_OPTIONS);
    } else {
      const filtered = INTEREST_OPTIONS.filter(interest =>
        interest.toLowerCase().includes(interestsSearchTerm.toLowerCase())
      );
      setFilteredInterests(filtered);
    }
  }, [interestsSearchTerm]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const fetchUserProfile = async () => {
    try {
      const response = await getUserProfile();
      console.log('API Response:', response);

      if (response.success && response.user) {
        const userData = response.user;
        const profileData = userData.profile || {};
        const vendorProfile = userData.vendorProfile || {};

        // Profile picture
        if (userData.image) {
          setExistingImage(userData.image);
          setImagePreview(userData.image);
        }

        // Parse interests properly
        let interestsArray = [];
        if (profileData.interests) {
          if (Array.isArray(profileData.interests)) {
            // Handle ["[\"Music Concerts\"]"] format
            if (profileData.interests.length > 0 && typeof profileData.interests[0] === 'string') {
              try {
                const parsed = JSON.parse(profileData.interests[0]);
                if (Array.isArray(parsed)) {
                  interestsArray = parsed;
                } else {
                  interestsArray = profileData.interests;
                }
              } catch (e) {
                interestsArray = profileData.interests;
              }
            } else {
              interestsArray = profileData.interests;
            }
          } else if (typeof profileData.interests === 'string') {
            try {
              interestsArray = JSON.parse(profileData.interests);
            } catch (e) {
              interestsArray = profileData.interests ? [profileData.interests] : [];
            }
          }
        }

        setFormData(prev => ({
          ...prev,
          name: userData.name || "",
          phone: userData.phone || "",
          email: userData.email || "",
          date_of_birth: profileData.date_of_birth ? profileData.date_of_birth.split('T')[0] : "",
          city: profileData.city || vendorProfile.city || userData.city || "",
          country: profileData.country || vendorProfile.country || userData.country || "India",
          promo_emails: profileData.promo_emails === true || profileData.promo_emails === "true",
          sms_notifications: profileData.sms_notifications === true || profileData.sms_notifications === "true",
          interests: interestsArray
        }));
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setMessage({
        type: 'error',
        text: 'Failed to load profile data. Please refresh the page.'
      });
    }
  };
  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Full name is required';
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone?.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.date_of_birth) {
      newErrors.date_of_birth = 'Date of birth is required';
    }

    if (!formData.city?.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.country?.trim()) {
      newErrors.country = 'Country is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone) => {
    // Remove any non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === 'file') {
      const file = files[0];
      if (file) {
        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
          setMessage({
            type: 'error',
            text: 'File size should be less than 5MB'
          });
          // Clear the file input
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
          return;
        }

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
        if (!allowedTypes.includes(file.type)) {
          setMessage({
            type: 'error',
            text: 'Please upload only image files (JPEG, PNG, GIF, WEBP)'
          });
          // Clear the file input
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
          return;
        }

        // Create preview URL
        if (imagePreview && imagePreview.startsWith('blob:')) {
          URL.revokeObjectURL(imagePreview);
        }
        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);
        setExistingImage(null);
        setFormData(prev => ({
          ...prev,
          profile_picture: file
        }));

      }
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  // Add this function after handleInterestSelect
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        setMessage({
          type: 'error',
          text: 'Please upload a valid image (JPEG, PNG, GIF, WEBP)'
        });
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Validate file size (max 2MB for profile picture)
      const maxSize = 2 * 1024 * 1024; // 2MB in bytes
      if (file.size > maxSize) {
        setMessage({
          type: 'error',
          text: 'Image size should be less than 2MB'
        });
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Clean up previous preview URL
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }

      // Create new preview
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setExistingImage(null);

      setFormData(prev => ({
        ...prev,
        profile_picture: file
      }));

      // Clear any previous errors
      if (errors.profile_picture) {
        setErrors(prev => ({
          ...prev,
          profile_picture: ''
        }));
      }
    }
  };

  // Add this function after handleImageChange
  const removeProfilePicture = () => {
    // Clean up preview URL
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setFormData(prev => ({
      ...prev,
      profile_picture: null
    }));
    setImagePreview(null);
    setExistingImage(null);

    // Clear file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  const handleInterestSelect = (interest) => {
    setFormData(prev => {
      const isSelected = prev.interests.includes(interest);

      if (isSelected) {
        return {
          ...prev,
          interests: prev.interests.filter(i => i !== interest)
        };
      } else {
        return {
          ...prev,
          interests: [...prev.interests, interest]
        };
      }
    });
  };

  const removeInterest = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      profile_picture: null
    }));
    setImagePreview(null);
    setExistingImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || apiCalled) {
      return;
    }

    if (!validateForm()) {
      setMessage({ type: 'error', text: 'Please fix the errors in the form' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });
    setApiCalled(true);

    try {
      const submitData = new FormData();

      // Add all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'profile_picture' && formData.profile_picture instanceof File) {
          submitData.append('profile_picture', formData.profile_picture);
        }
        else if (key === 'interests') {
          // Send interests as JSON string
          if (Array.isArray(formData[key]) && formData[key].length > 0) {
            submitData.append('interests', JSON.stringify(formData[key]));
          } else {
            submitData.append('interests', JSON.stringify([]));
          }
        }
        else if (key === 'promo_emails' || key === 'sms_notifications') {
          // Send boolean values as strings
          submitData.append(key, formData[key] ? 'true' : 'false');
        }
        else if (formData[key] !== null && formData[key] !== undefined) {
          submitData.append(key, formData[key]);
        }
      });

      console.log('Submitting data:', Object.fromEntries(submitData)); // Debug log

      const response = await updateCustomerProfile(submitData);

      if (response.success) {
        setMessage({
          type: 'success',
          text: response.message || 'Profile updated successfully!'
        });

        setIsEditing(false);
        // Refresh profile data
        await fetchUserProfile();
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }

    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || error.message || 'Error updating profile. Please try again.'
      });
      setApiCalled(false);
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setApiCalled(false);
      if (existingImage) {
        setImagePreview(existingImage);
      }
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setApiCalled(false);
    setErrors({});
    setMessage({ type: '', text: '' });
    fetchUserProfile();
    if (existingImage) {
      setImagePreview(existingImage);
    } else {
      setImagePreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (message.type === 'success') {
      const timer = setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [message]);



  return (
    <div className="myprofile-container">
      <div className="myprofile-header">
        <h1 className="myprofile-title">Customer Profile</h1>
        <div className="myprofile-actions">
          {!isEditing ? (
            <button
              type="button"
              className="myprofile-edit-btn"
              onClick={handleEditToggle}
            >
              <i className="fas fa-edit"></i> Edit Profile
            </button>
          ) : null}
        </div>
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

      <form
        id="customer-profile-form"
        onSubmit={handleSubmit}
        className="myprofile-form"
        noValidate
        encType="multipart/form-data"
      >
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Personal Information</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`myprofile-input ${errors.name ? 'myprofile-input-error' : ''}`}
              placeholder="John Doe"
              disabled={!isEditing}
            />
            {errors.name && <div className="myprofile-error-text">{errors.name}</div>}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`myprofile-input ${errors.email ? 'myprofile-input-error' : ''}`}
              placeholder="user@example.com"
              disabled={true}
            />
            {errors.email && <div className="myprofile-error-text">{errors.email}</div>}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`myprofile-input ${errors.phone ? 'myprofile-input-error' : ''}`}
              placeholder="Enter your mobile number"
              disabled={true}
            />
            {errors.phone && <div className="myprofile-error-text">{errors.phone}</div>}
          </div>
        </div>

        {/* Profile Information Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Profile Information</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Date of Birth</label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={`myprofile-input ${errors.date_of_birth ? 'myprofile-input-error' : ''}`}
              disabled={!isEditing}
            />
            {errors.date_of_birth && (
              <div className="myprofile-error-text">{errors.date_of_birth}</div>
            )}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Profile Picture</label>
            <div className="customer-image-upload">
              <div className="customer-image-preview-wrapper">
                {imagePreview || formData.profile_picture_url ? (
                  <div className="customer-image-container">
                    <img
                      src={imagePreview || formData.profile_picture_url}
                      alt="Profile preview"
                      className="customer-preview-image"
                    />
                    {isEditing && (
                      <button
                        type="button"
                        className="customer-remove-image-btn"
                        onClick={removeProfilePicture}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="customer-image-placeholder">
                    <i className="fas fa-user-circle"></i>
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="customer-upload-controls">
                  <input
                    type="file"
                    id="profile_picture"
                    name="profile_picture"
                    onChange={handleImageChange}
                    accept="image/jpeg,image/png,image/webp"
                    className="customer-file-input"
                    ref={fileInputRef}  // Yeh add karein

                  />
                  <label htmlFor="profile_picture" className="customer-file-label">
                    <i className="fas fa-upload"></i> Choose Image
                  </label>

                  <div className="customer-file-hint">
                    Max 2MB • JPEG, PNG, WEBP • 500×500px (Square)
                  </div>
                </div>
              )}

              {errors.profile_picture && (
                <div className="myprofile-error-text">{errors.profile_picture}</div>
              )}
            </div>
          </div>
        </div>

        {/* Location Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Location</h2>

          <div className="myprofile-form-row">
            <div className="myprofile-form-group myprofile-form-group-half">
              <label className="myprofile-label myprofile-required">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className={`myprofile-input ${errors.city ? 'myprofile-input-error' : ''}`}
                required
                placeholder="Mumbai"
                disabled={!isEditing}
              />
              {errors.city && (
                <div className="myprofile-error-text">{errors.city}</div>
              )}
            </div>

            <div className="myprofile-form-group myprofile-form-group-half">
              <label className="myprofile-label myprofile-required">Country</label>
              <input
                type="text"
                name="country"
                value="India"
                onChange={handleChange}
                className={`myprofile-input ${errors.country ? 'myprofile-input-error' : ''}`}
                required
                placeholder="India"
                disabled={true} />
              {errors.country && (
                <div className="myprofile-error-text">{errors.country}</div>
              )}
            </div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Preferences</h2>

          <div className="myprofile-checkbox-group">
            <label className="myprofile-checkbox-label">
              <input
                type="checkbox"
                name="promo_emails"
                checked={formData.promo_emails}
                onChange={handleChange}
                disabled={!isEditing}
              />
              <span>Receive promotional emails</span>
            </label>
          </div>

          <div className="myprofile-checkbox-group">
            <label className="myprofile-checkbox-label">
              <input
                type="checkbox"
                name="sms_notifications"
                checked={formData.sms_notifications}
                onChange={handleChange}
                disabled={!isEditing}
              />
              <span>Receive SMS notifications</span>
            </label>
          </div>
        </div>

        {/* Interests Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Interests</h2>

          {/* Selected Interests Tags */}
          {formData.interests.length > 0 && (
            <div className="selected-items-container">
              <label className="myprofile-label">Your Interests:</label>
              <div className="selected-tags">
                {formData.interests.map((interest, index) => (
                  <div key={index} className="selected-tag">
                    <span>{interest}</span>
                    {isEditing && (
                      <button
                        type="button"
                        className="remove-tag-btn"
                        onClick={() => removeInterest(interest)}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interests Dropdown */}
          <div className="myprofile-form-group" ref={interestsDropdownRef}>
            <label className="myprofile-label">Select Your Interests</label>
            <div
              className={`myprofile-dropdown-display ${showInterestsDropdown ? 'active' : ''} ${!isEditing ? 'disabled' : ''}`}
              onClick={() => isEditing && setShowInterestsDropdown(!showInterestsDropdown)}
            >
              {formData.interests.length > 0
                ? `${formData.interests.length} interest(s) selected`
                : 'Select Interests'}
              <i className={`fas ${showInterestsDropdown ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
            </div>

            {showInterestsDropdown && isEditing && (
              <div className="myprofile-dropdown-content">
                {/* Search Input */}
                <div className="myprofile-dropdown-search">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    placeholder="Search interests..."
                    value={interestsSearchTerm}
                    onChange={(e) => setInterestsSearchTerm(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>

                {/* Interests List */}
                <div className="myprofile-dropdown-list">
                  {filteredInterests.length === 0 ? (
                    <div className="myprofile-no-results">No interests found</div>
                  ) : (
                    filteredInterests.map((interest, index) => (
                      <div
                        key={index}
                        className={`myprofile-dropdown-option ${formData.interests.includes(interest) ? 'selected' : ''}`}
                        onClick={() => handleInterestSelect(interest)}
                      >
                        <input
                          type="checkbox"
                          checked={formData.interests.includes(interest)}
                          onChange={() => { }}
                          className="myprofile-checkbox-input"
                        />
                        {interest}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {formData.interests.length === 0 && !showInterestsDropdown && isEditing && (
              <small className="myprofile-hint">Select your interests</small>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="myprofile-form-actions">
            <button
              type="button"
              className="myprofile-cancel-btn"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="myprofile-save-btn"
              disabled={loading || apiCalled}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </form>

      {/* Add CSS styles for new components */}
      <style jsx>{`
        .selected-items-container {
          margin-bottom: 15px;
        }
        
        .selected-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 5px;
        }
        
        .selected-tag {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 13px;
        }
        
        .remove-tag-btn {
          background: none;
          border: none;
          color: white;
          margin-left: 6px;
          padding: 0;
          cursor: pointer;
          font-size: 12px;
          display: flex;
          align-items: center;
        }
        
        .remove-tag-btn:hover {
          opacity: 0.8;
        }
        
        .myprofile-dropdown-display {
          width: 100%;
          padding: 12px 16px;
          background: white;
          border: 2px solid #e0e0e0;
          border-radius: 10px;
          font-size: 15px;
          color: #333;
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 0.3s;
        }
        
        .myprofile-dropdown-display.active {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        .myprofile-dropdown-display.disabled {
          background: #f5f5f5;
          cursor: not-allowed;
          opacity: 0.7;
        }
        
        .myprofile-dropdown-content {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: white;
          border: 2px solid #e0e0e0;
          border-radius: 10px;
          margin-top: 5px;
          max-height: 350px;
          overflow: hidden;
          z-index: 1000;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        }
        
        .myprofile-dropdown-search {
          padding: 10px;
          border-bottom: 1px solid #e0e0e0;
          position: relative;
        }
        
        .myprofile-dropdown-search i {
          position: absolute;
          left: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
        }
        
        .myprofile-dropdown-search input {
          width: 100%;
          padding: 8px 12px 8px 35px;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          font-size: 14px;
        }
        
        .myprofile-dropdown-search input:focus {
          outline: none;
          border-color: #667eea;
        }
        
        .myprofile-dropdown-list {
          max-height: 250px;
          overflow-y: auto;
        }
        
        .myprofile-dropdown-option {
          padding: 12px 15px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          border-bottom: 1px solid #f0f0f0;
        }
        
        .myprofile-dropdown-option:last-child {
          border-bottom: none;
        }
        
        .myprofile-dropdown-option:hover {
          background: #f5f5f5;
        }
        
        .myprofile-dropdown-option.selected {
          background: rgba(102, 126, 234, 0.1);
        }
        
        .myprofile-checkbox-input {
          width: 16px;
          height: 16px;
          margin-top: 2px;
          cursor: pointer;
        }
        
        .myprofile-hint {
          display: block;
          margin-top: 5px;
          font-size: 12px;
          color: #999;
        }
        
        .myprofile-form-group {
          position: relative;
        }

        .image-preview-container {
          margin-top: 15px;
          text-align: center;
        }

        .image-preview {
          max-width: 200px;
          max-height: 200px;
          border-radius: 10px;
          border: 2px solid #e0e0e0;
          object-fit: cover;
        }

        .remove-image-btn {
          margin-top: 10px;
          padding: 8px 16px;
          background: #ff4444;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          transition: background 0.3s;
        }

        .remove-image-btn:hover {
          background: #cc0000;
        }

        .remove-image-btn i {
          margin-right: 5px;
        }

        .image-info {
          margin-top: 10px;
          color: #666;
        }

        .myprofile-form-row {
          display: flex;
          gap: 20px;
          margin-bottom: 15px;
        }

        .myprofile-form-group-half {
          flex: 1;
        }
      `}</style>
    </div>
  );
};

export default CustomerProfile;