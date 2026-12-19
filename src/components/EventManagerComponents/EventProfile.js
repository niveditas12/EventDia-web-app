import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getUserProfile, updateEventPlannerProfile } from '../../api/api';
import '../../components/VendorDashboardComponents/MyProfile.css';

const EventProfile = () => {
  const COMPANY_TYPE_OPTIONS = [
    "Sole Proprietorship",
    "Partnership",
    "LLC",
    "Corporation",
    "Non-profit"
  ];

  const PAYOUT_METHOD_OPTIONS = [
    "Bank Transfer",
    "PayPal"
  ];

  const [formData, setFormData] = useState({
    // Personal Information
    full_name: '',
    job_title: '',
    work_email: '',

    // Company Information
    company_name: '',
    company_type: '',
    company_website: '',
    company_bio: '',

    // Address
    street_address: '',
    city: '',
    state: '',
    zip_code: '',
    country: '',

    // Tax Information
    tax_id: '',

    // Payout Information
    payout_method: '',
    account_holder_name: '',
    bank_name: '',
    account_number: '',
    routing_code: '',
    paypal_email: '',

    // Images
    image: null,
    kyc_front_image: null,
    kyc_back_image: null,

    // Terms
    authorized_representative: false,
    terms_agreed: false
  });

  // State for image previews
  const [imagePreview, setImagePreview] = useState({
    image: null,
    kyc_front: null,
    kyc_back: null
  });
  const [existingImages, setExistingImages] = useState({
    image: null,
    kyc_front: null,
    kyc_back: null
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [apiCalled, setApiCalled] = useState(false);

  // Dropdown states
  const [showCompanyTypeDropdown, setShowCompanyTypeDropdown] = useState(false);
  const [showPayoutMethodDropdown, setShowPayoutMethodDropdown] = useState(false);
  const [companyTypeSearch, setCompanyTypeSearch] = useState('');
  const [payoutMethodSearch, setPayoutMethodSearch] = useState('');
  const [filteredCompanyTypes, setFilteredCompanyTypes] = useState(COMPANY_TYPE_OPTIONS);
  const [filteredPayoutMethods, setFilteredPayoutMethods] = useState(PAYOUT_METHOD_OPTIONS);

  // Refs for dropdowns
  const companyTypeDropdownRef = useRef(null);
  const payoutMethodDropdownRef = useRef(null);

  // File input refs
  const imageInputRef = useRef(null);
  const kycFrontInputRef = useRef(null);
  const kycBackInputRef = useRef(null);

  // Fetch profile data on component mount
  useEffect(() => {
    fetchProfileData();
  }, []);

  // Handle click outside dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (companyTypeDropdownRef.current && !companyTypeDropdownRef.current.contains(event.target)) {
        setShowCompanyTypeDropdown(false);
      }
      if (payoutMethodDropdownRef.current && !payoutMethodDropdownRef.current.contains(event.target)) {
        setShowPayoutMethodDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Filter company types based on search
  useEffect(() => {
    if (companyTypeSearch.trim() === '') {
      setFilteredCompanyTypes(COMPANY_TYPE_OPTIONS);
    } else {
      const filtered = COMPANY_TYPE_OPTIONS.filter(type =>
        type.toLowerCase().includes(companyTypeSearch.toLowerCase())
      );
      setFilteredCompanyTypes(filtered);
    }
  }, [companyTypeSearch]);

  // Filter payout methods based on search
  useEffect(() => {
    if (payoutMethodSearch.trim() === '') {
      setFilteredPayoutMethods(PAYOUT_METHOD_OPTIONS);
    } else {
      const filtered = PAYOUT_METHOD_OPTIONS.filter(method =>
        method.toLowerCase().includes(payoutMethodSearch.toLowerCase())
      );
      setFilteredPayoutMethods(filtered);
    }
  }, [payoutMethodSearch]);

  // Clean up image preview URLs
  useEffect(() => {
    return () => {
      Object.values(imagePreview).forEach(url => {
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [imagePreview]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const response = await getUserProfile();

      if (response.success && response.data) {
        const data = response.data;

        if (data.image) {
          setExistingImages(prev => ({ ...prev, image: data.image }));
          setImagePreview(prev => ({ ...prev, image: data.image }));
        }
        if (data.kyc_front_image) {
          setExistingImages(prev => ({ ...prev, kyc_front: data.kyc_front_image }));
          setImagePreview(prev => ({ ...prev, kyc_front: data.kyc_front_image }));
        }
        if (data.kyc_back_image) {
          setExistingImages(prev => ({ ...prev, kyc_back: data.kyc_back_image }));
          setImagePreview(prev => ({ ...prev, kyc_back: data.kyc_back_image }));
        }

        setFormData(prev => ({
          ...prev,
          ...data
        }));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage({
        type: 'error',
        text: 'Failed to load profile data. Please refresh the page.'
      });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = useCallback(() => {
    const newErrors = {};

    // Required fields validation
    if (!formData.full_name?.trim()) {
      newErrors.full_name = 'Full name is required';
    }

    if (!formData.job_title?.trim()) {
      newErrors.job_title = 'Job title is required';
    }

    if (!formData.work_email?.trim()) {
      newErrors.work_email = 'Work email is required';
    } else if (!isValidEmail(formData.work_email)) {
      newErrors.work_email = 'Please enter a valid email address';
    }

    if (!formData.company_name?.trim()) {
      newErrors.company_name = 'Company name is required';
    }

    if (!formData.company_type) {
      newErrors.company_type = 'Company type is required';
    }

    if (!formData.street_address?.trim()) {
      newErrors.street_address = 'Street address is required';
    }

    if (!formData.city?.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state?.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.zip_code?.trim()) {
      newErrors.zip_code = 'ZIP code is required';
    }

    if (!formData.country?.trim()) {
      newErrors.country = 'Country is required';
    }

    if (!formData.payout_method) {
      newErrors.payout_method = 'Payout method is required';
    }

    // Conditional validation based on payout method
    if (formData.payout_method === 'Bank Transfer') {
      if (!formData.account_holder_name?.trim()) {
        newErrors.account_holder_name = 'Account holder name is required';
      }
      if (!formData.bank_name?.trim()) {
        newErrors.bank_name = 'Bank name is required';
      }
      if (!formData.account_number?.trim()) {
        newErrors.account_number = 'Account number is required';
      }
      if (!formData.routing_code?.trim()) {
        newErrors.routing_code = 'Routing code/IFSC is required';
      }
    } else if (formData.payout_method === 'PayPal') {
      if (!formData.paypal_email?.trim()) {
        newErrors.paypal_email = 'PayPal email is required';
      } else if (!isValidEmail(formData.paypal_email)) {
        newErrors.paypal_email = 'Please enter a valid email address';
      }
    }

    if (!formData.terms_agreed) {
      newErrors.terms_agreed = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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
          if (name === 'image' && imageInputRef.current) {
            imageInputRef.current.value = '';
          } else if (name === 'kyc_front_image' && kycFrontInputRef.current) {
            kycFrontInputRef.current.value = '';
          } else if (name === 'kyc_back_image' && kycBackInputRef.current) {
            kycBackInputRef.current.value = '';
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
          if (name === 'image' && imageInputRef.current) {
            imageInputRef.current.value = '';
          } else if (name === 'kyc_front_image' && kycFrontInputRef.current) {
            kycFrontInputRef.current.value = '';
          } else if (name === 'kyc_back_image' && kycBackInputRef.current) {
            kycBackInputRef.current.value = '';
          }
          return;
        }

        // Create preview URL
        if (imagePreview[name] && imagePreview[name].startsWith('blob:')) {
          URL.revokeObjectURL(imagePreview[name]);
        }
        const previewUrl = URL.createObjectURL(file);

        const previewKey = name === 'image' ? 'image' :
          name === 'kyc_front_image' ? 'kyc_front' : 'kyc_back';

        setImagePreview(prev => ({
          ...prev,
          [previewKey]: previewUrl
        }));

        setExistingImages(prev => ({
          ...prev,
          [previewKey]: null
        }));

        // Set the file to formData
        setFormData(prev => ({
          ...prev,
          [name]: file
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

  const handleCompanyTypeSelect = (type) => {
    setFormData(prev => ({
      ...prev,
      company_type: type
    }));
    setShowCompanyTypeDropdown(false);
    setCompanyTypeSearch('');

    if (errors.company_type) {
      setErrors(prev => ({ ...prev, company_type: '' }));
    }
  };

  const handlePayoutMethodSelect = (method) => {
    setFormData(prev => ({
      ...prev,
      payout_method: method,
      // Reset payout fields when method changes
      account_holder_name: '',
      bank_name: '',
      account_number: '',
      routing_code: '',
      paypal_email: ''
    }));
    setShowPayoutMethodDropdown(false);
    setPayoutMethodSearch('');

    if (errors.payout_method) {
      setErrors(prev => ({ ...prev, payout_method: '' }));
    }
  };

  const removeImage = (type) => {
    const fieldName = type === 'image' ? 'image' :
      type === 'kyc_front' ? 'kyc_front_image' : 'kyc_back_image';

    setFormData(prev => ({
      ...prev,
      [fieldName]: null
    }));

    setImagePreview(prev => ({
      ...prev,
      [type]: null
    }));

    setExistingImages(prev => ({
      ...prev,
      [type]: null
    }));

    // Clear the file input
    if (type === 'image' && imageInputRef.current) {
      imageInputRef.current.value = '';
    } else if (type === 'kyc_front' && kycFrontInputRef.current) {
      kycFrontInputRef.current.value = '';
    } else if (type === 'kyc_back' && kycBackInputRef.current) {
      kycBackInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving || apiCalled) {
      return;
    }

    if (!validateForm()) {
      setMessage({ type: 'error', text: 'Please fix the errors in the form' });
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });
    setApiCalled(true);

    try {
      // Create FormData for file uploads
      const submitData = new FormData();

      // Append all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'image' || key === 'kyc_front_image' || key === 'kyc_back_image') {
          if (formData[key] instanceof File) {
            submitData.append(key, formData[key]);
          }
        } else if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
          const value = typeof formData[key] === 'boolean'
            ? String(formData[key])
            : formData[key];
          submitData.append(key, value);
        }
      });

      const response = await updateEventPlannerProfile(submitData);

      if (response.success) {
        setMessage({
          type: 'success',
          text: response.message || 'Profile updated successfully!'
        });

        setIsEditing(false);

        // Refresh profile data after successful update
        await fetchProfileData();
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }

    } catch (error) {
      console.error('Error updating profile:', error);

      const errorMessage = error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Error updating profile. Please try again.';

      setMessage({
        type: 'error',
        text: errorMessage
      });

      setApiCalled(false);
    } finally {
      setSaving(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setApiCalled(false);
      // Reset image previews when entering edit mode
      if (existingImages.image) {
        setImagePreview(prev => ({ ...prev, image: existingImages.image }));
      }
      if (existingImages.kyc_front) {
        setImagePreview(prev => ({ ...prev, kyc_front: existingImages.kyc_front }));
      }
      if (existingImages.kyc_back) {
        setImagePreview(prev => ({ ...prev, kyc_back: existingImages.kyc_back }));
      }
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setApiCalled(false);
    setErrors({});
    setMessage({ type: '', text: '' });
    // Reset to original data
    fetchProfileData();
    // Reset image previews to existing images
    setImagePreview({
      image: existingImages.image,
      kyc_front: existingImages.kyc_front,
      kyc_back: existingImages.kyc_back
    });

    // Clear file inputs
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
    if (kycFrontInputRef.current) {
      kycFrontInputRef.current.value = '';
    }
    if (kycBackInputRef.current) {
      kycBackInputRef.current.value = '';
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

  if (loading) {
    return (
      <div className="myprofile-container">
        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="myprofile-container">
      <div className="myprofile-header">
        <h1 className="myprofile-title">Event Planner Profile</h1>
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
        onSubmit={handleSubmit}
        className="myprofile-form"
        noValidate
        encType="multipart/form-data"
      >
        {/* Profile Image Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Profile Image</h2>

          <div className="myprofile-form-group">
            <input
              type="file"
              name="image"
              ref={imageInputRef}
              onChange={handleChange}
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="myprofile-file-input"
              disabled={!isEditing}
            />
            <small className="myprofile-hint">Max file size: 5MB. Allowed formats: JPEG, PNG, GIF, WEBP</small>

            {/* Image Preview */}
            {imagePreview.image && (
              <div className="image-preview-container">
                <img
                  src={imagePreview.image}
                  alt="Profile Preview"
                  className="image-preview"
                  loading="lazy"
                  decoding="async"
                />
                {isEditing && (
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => removeImage('image')}
                  >
                    <i className="fas fa-times"></i> Remove
                  </button>
                )}
                {!isEditing && existingImages.image && (
                  <div className="image-info">
                    <small>Current profile picture</small>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Personal Information */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Personal Information</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Full Name</label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name || ''}
              onChange={handleChange}
              className={`myprofile-input ${errors.full_name ? 'myprofile-input-error' : ''}`}
              placeholder="John Doe"
              disabled={!isEditing}
            />
            {errors.full_name && <div className="myprofile-error-text">{errors.full_name}</div>}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Job Title</label>
            <input
              type="text"
              name="job_title"
              value={formData.job_title || ''}
              onChange={handleChange}
              className={`myprofile-input ${errors.job_title ? 'myprofile-input-error' : ''}`}
              placeholder="Event Manager"
              disabled={!isEditing}
            />
            {errors.job_title && <div className="myprofile-error-text">{errors.job_title}</div>}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Work Email</label>
            <input
              type="email"
              name="work_email"
              value={formData.work_email || ''}
              onChange={handleChange}
              className={`myprofile-input ${errors.work_email ? 'myprofile-input-error' : ''}`}
              placeholder="john@events.com"
              disabled={!isEditing}
            />
            {errors.work_email && <div className="myprofile-error-text">{errors.work_email}</div>}
          </div>
        </div>

        {/* Company Information */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Business Details</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Company Name</label>
            <input
              type="text"
              name="company_name"
              value={formData.company_name || ''}
              onChange={handleChange}
              className={`myprofile-input ${errors.company_name ? 'myprofile-input-error' : ''}`}
              placeholder="JD Events Pvt Ltd"
              disabled={!isEditing}
            />
            {errors.company_name && <div className="myprofile-error-text">{errors.company_name}</div>}
          </div>

          {/* Company Type Dropdown */}
          <div className="myprofile-form-group" ref={companyTypeDropdownRef}>
            <label className="myprofile-label myprofile-required">Company Type</label>
            <div
              className={`myprofile-dropdown-display ${showCompanyTypeDropdown ? 'active' : ''} ${!isEditing ? 'disabled' : ''}`}
              onClick={() => isEditing && setShowCompanyTypeDropdown(!showCompanyTypeDropdown)}
            >
              {formData.company_type || 'Select Company Type'}
              <i className={`fas ${showCompanyTypeDropdown ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
            </div>

            {showCompanyTypeDropdown && isEditing && (
              <div className="myprofile-dropdown-content">
                <div className="myprofile-dropdown-search">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    placeholder="Search company types..."
                    value={companyTypeSearch}
                    onChange={(e) => setCompanyTypeSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>

                <div className="myprofile-dropdown-list">
                  {filteredCompanyTypes.length === 0 ? (
                    <div className="myprofile-no-results">No company types found</div>
                  ) : (
                    filteredCompanyTypes.map((type, index) => (
                      <div
                        key={index}
                        className={`myprofile-dropdown-option ${formData.company_type === type ? 'selected' : ''}`}
                        onClick={() => handleCompanyTypeSelect(type)}
                      >
                        {type}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            {errors.company_type && <div className="myprofile-error-text">{errors.company_type}</div>}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Company Website</label>
            <input
              type="url"
              name="company_website"
              value={formData.company_website || ''}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="https://jdevents.com"
              disabled={!isEditing}
            />
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Company Bio</label>
            <textarea
              name="company_bio"
              value={formData.company_bio || ''}
              onChange={handleChange}
              className="myprofile-textarea"
              rows="4"
              placeholder="Tell us about your company..."
              disabled={!isEditing}
            />
          </div>
        </div>

        {/* Address Information */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Address</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label myprofile-required">Street Address</label>
            <input
              type="text"
              name="street_address"
              value={formData.street_address || ''}
              onChange={handleChange}
              className={`myprofile-input ${errors.street_address ? 'myprofile-input-error' : ''}`}
              placeholder="MG Road"
              disabled={!isEditing}
            />
            {errors.street_address && <div className="myprofile-error-text">{errors.street_address}</div>}
          </div>

          <div className="myprofile-form-row">
            <div className="myprofile-form-group myprofile-form-group-half">
              <label className="myprofile-label myprofile-required">City</label>
              <input
                type="text"
                name="city"
                value={formData.city || ''}
                onChange={handleChange}
                className={`myprofile-input ${errors.city ? 'myprofile-input-error' : ''}`}
                placeholder="Bangalore"
                disabled={!isEditing}
              />
              {errors.city && <div className="myprofile-error-text">{errors.city}</div>}
            </div>

            <div className="myprofile-form-group myprofile-form-group-half">
              <label className="myprofile-label myprofile-required">State</label>
              <input
                type="text"
                name="state"
                value={formData.state || ''}
                onChange={handleChange}
                className={`myprofile-input ${errors.state ? 'myprofile-input-error' : ''}`}
                placeholder="Karnataka"
                disabled={!isEditing}
              />
              {errors.state && <div className="myprofile-error-text">{errors.state}</div>}
            </div>
          </div>

          <div className="myprofile-form-row">
            <div className="myprofile-form-group myprofile-form-group-half">
              <label className="myprofile-label myprofile-required">ZIP Code</label>
              <input
                type="text"
                name="zip_code"
                value={formData.zip_code || ''}
                onChange={handleChange}
                className={`myprofile-input ${errors.zip_code ? 'myprofile-input-error' : ''}`}
                placeholder="560001"
                disabled={!isEditing}
              />
              {errors.zip_code && <div className="myprofile-error-text">{errors.zip_code}</div>}
            </div>

            <div className="myprofile-form-group myprofile-form-group-half">
              <label className="myprofile-label myprofile-required">Country</label>
              <input
                type="text"
                name="country"
                value={formData.country || ''}
                onChange={handleChange}
                className={`myprofile-input ${errors.country ? 'myprofile-input-error' : ''}`}
                placeholder="India"
                disabled={!isEditing}
              />
              {errors.country && <div className="myprofile-error-text">{errors.country}</div>}
            </div>
          </div>
        </div>

        {/* Tax Information */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Tax Information</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Tax ID / GSTIN</label>
            <input
              type="text"
              name="tax_id"
              value={formData.tax_id || ''}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="GSTIN123456"
              disabled={!isEditing}
            />
          </div>
        </div>

        {/* Payout Information */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Payout Information</h2>

          {/* Payout Method Dropdown */}
          <div className="myprofile-form-group" ref={payoutMethodDropdownRef}>
            <label className="myprofile-label myprofile-required">Payout Method</label>
            <div
              className={`myprofile-dropdown-display ${showPayoutMethodDropdown ? 'active' : ''} ${!isEditing ? 'disabled' : ''}`}
              onClick={() => isEditing && setShowPayoutMethodDropdown(!showPayoutMethodDropdown)}
            >
              {formData.payout_method || 'Select Payout Method'}
              <i className={`fas ${showPayoutMethodDropdown ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
            </div>

            {showPayoutMethodDropdown && isEditing && (
              <div className="myprofile-dropdown-content">
                <div className="myprofile-dropdown-search">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    placeholder="Search payout methods..."
                    value={payoutMethodSearch}
                    onChange={(e) => setPayoutMethodSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>

                <div className="myprofile-dropdown-list">
                  {filteredPayoutMethods.length === 0 ? (
                    <div className="myprofile-no-results">No payout methods found</div>
                  ) : (
                    filteredPayoutMethods.map((method, index) => (
                      <div
                        key={index}
                        className={`myprofile-dropdown-option ${formData.payout_method === method ? 'selected' : ''}`}
                        onClick={() => handlePayoutMethodSelect(method)}
                      >
                        {method}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            {errors.payout_method && <div className="myprofile-error-text">{errors.payout_method}</div>}
          </div>

          {/* Bank Transfer Fields */}
          {formData.payout_method === 'Bank Transfer' && (
            <>
              <div className="myprofile-form-group">
                <label className="myprofile-label myprofile-required">Account Holder Name</label>
                <input
                  type="text"
                  name="account_holder_name"
                  value={formData.account_holder_name || ''}
                  onChange={handleChange}
                  className={`myprofile-input ${errors.account_holder_name ? 'myprofile-input-error' : ''}`}
                  placeholder="John Doe"
                  disabled={!isEditing}
                />
                {errors.account_holder_name && <div className="myprofile-error-text">{errors.account_holder_name}</div>}
              </div>

              <div className="myprofile-form-group">
                <label className="myprofile-label myprofile-required">Bank Name</label>
                <input
                  type="text"
                  name="bank_name"
                  value={formData.bank_name || ''}
                  onChange={handleChange}
                  className={`myprofile-input ${errors.bank_name ? 'myprofile-input-error' : ''}`}
                  placeholder="State Bank of India"
                  disabled={!isEditing}
                />
                {errors.bank_name && <div className="myprofile-error-text">{errors.bank_name}</div>}
              </div>

              <div className="myprofile-form-group">
                <label className="myprofile-label myprofile-required">Account Number</label>
                <input
                  type="text"
                  name="account_number"
                  value={formData.account_number || ''}
                  onChange={handleChange}
                  className={`myprofile-input ${errors.account_number ? 'myprofile-input-error' : ''}`}
                  placeholder="1234567890"
                  disabled={!isEditing}
                />
                {errors.account_number && <div className="myprofile-error-text">{errors.account_number}</div>}
              </div>

              <div className="myprofile-form-group">
                <label className="myprofile-label myprofile-required">Routing Code / IFSC</label>
                <input
                  type="text"
                  name="routing_code"
                  value={formData.routing_code || ''}
                  onChange={handleChange}
                  className={`myprofile-input ${errors.routing_code ? 'myprofile-input-error' : ''}`}
                  placeholder="SBIN0001234"
                  disabled={!isEditing}
                />
                {errors.routing_code && <div className="myprofile-error-text">{errors.routing_code}</div>}
              </div>
            </>
          )}

          {/* PayPal Field */}
          {formData.payout_method === 'PayPal' && (
            <div className="myprofile-form-group">
              <label className="myprofile-label myprofile-required">PayPal Email</label>
              <input
                type="email"
                name="paypal_email"
                value={formData.paypal_email || ''}
                onChange={handleChange}
                className={`myprofile-input ${errors.paypal_email ? 'myprofile-input-error' : ''}`}
                placeholder="paypal@email.com"
                disabled={!isEditing}
              />
              {errors.paypal_email && <div className="myprofile-error-text">{errors.paypal_email}</div>}
            </div>
          )}
        </div>

        {/* KYC Documents */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">KYC Documents</h2>

          {/* KYC Front Image */}
          <div className="myprofile-form-group">
            <label className="myprofile-label">KYC Front Image</label>
            <input
              type="file"
              name="kyc_front_image"
              ref={kycFrontInputRef}
              onChange={handleChange}
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="myprofile-file-input"
              disabled={!isEditing}
            />

            {imagePreview.kyc_front && (
              <div className="image-preview-container">
                <img
                  src={imagePreview.kyc_front}
                  alt="KYC Front Preview"
                  className="image-preview"
                  loading="lazy"
                  decoding="async"
                />
                {isEditing && (
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => removeImage('kyc_front')}
                  >
                    <i className="fas fa-times"></i> Remove
                  </button>
                )}
              </div>
            )}
          </div>

          {/* KYC Back Image */}
          <div className="myprofile-form-group">
            <label className="myprofile-label">KYC Back Image</label>
            <input
              type="file"
              name="kyc_back_image"
              ref={kycBackInputRef}
              onChange={handleChange}
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="myprofile-file-input"
              disabled={!isEditing}
            />

            {imagePreview.kyc_back && (
              <div className="image-preview-container">
                <img
                  src={imagePreview.kyc_back}
                  alt="KYC Back Preview"
                  className="image-preview"
                />
                {isEditing && (
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => removeImage('kyc_back')}
                  >
                    <i className="fas fa-times"></i> Remove
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Terms and Authorization */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Terms and Authorization</h2>

          <div className="myprofile-checkbox-group">
            <label className="myprofile-checkbox-label">
              <input
                type="checkbox"
                name="authorized_representative"
                checked={formData.authorized_representative || false}
                onChange={handleChange}
                disabled={!isEditing}
              />
              <span>I confirm that I am an authorized representative of this company</span>
            </label>
          </div>

          <div className="myprofile-checkbox-group">
            <label className="myprofile-checkbox-label">
              <input
                type="checkbox"
                name="terms_agreed"
                checked={formData.terms_agreed || false}
                onChange={handleChange}
                disabled={!isEditing}
              />
              <span className="myprofile-required">I agree to the terms and conditions</span>
            </label>
          </div>
          {errors.terms_agreed && <div className="myprofile-error-text">{errors.terms_agreed}</div>}
        </div>

        {/* Form Actions */}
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
              disabled={saving || apiCalled}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </form>

      {/* Loading Spinner Styles */}
      <style jsx>{`
        .profile-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #667eea;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .myprofile-textarea {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid #e0e0e0;
          border-radius: 10px;
          font-size: 15px;
          transition: all 0.3s;
          resize: vertical;
          min-height: 100px;
          font-family: inherit;
        }

        .myprofile-textarea:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .myprofile-textarea:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
          opacity: 0.7;
        }

        .myprofile-file-input {
          width: 100%;
          padding: 10px;
          border: 2px dashed #e0e0e0;
          border-radius: 10px;
          background: #f9f9f9;
          cursor: pointer;
        }

        .myprofile-file-input:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
          opacity: 0.7;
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
          display: inline-block;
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
          color: #667eea;
          font-weight: 500;
        }

        .myprofile-no-results {
          padding: 20px;
          text-align: center;
          color: #999;
        }

        .myprofile-hint {
          display: block;
          margin-top: 5px;
          font-size: 12px;
          color: #999;
        }

        .myprofile-form-group {
          position: relative;
          margin-bottom: 20px;
        }

        .myprofile-error-text {
          color: #ff4444;
          font-size: 12px;
          margin-top: 5px;
        }

        .myprofile-input-error {
          border-color: #ff4444 !important;
        }

        .myprofile-input-error:focus {
          box-shadow: 0 0 0 3px rgba(255, 68, 68, 0.1) !important;
        }

        .myprofile-required:after {
          content: " *";
          color: #ff4444;
        }
      `}</style>
    </div>
  );
};

export default EventProfile;