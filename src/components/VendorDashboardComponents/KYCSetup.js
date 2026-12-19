import React, { useState, useRef, useEffect } from 'react';
import '../../components/VendorDashboardComponents/KYCSetup.css';
import { submitVendorKYC, getUserProfile } from '../../api/api';
import { FaEnvelope, FaSms } from "react-icons/fa";
import { FaCheckCircle } from "react-icons/fa";
import { FaCamera } from "react-icons/fa";

const KYCSetup = () => {
    const [formData, setFormData] = useState({
        company_type: '',
        tax_id: '',
        kyc_front_image: null,
        kyc_back_image: null
    });
    const [errors, setErrors] = useState({});
    const [frontPreview, setFrontPreview] = useState(null);
    const [backPreview, setBackPreview] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const [kycStatus, setKycStatus] = useState(null);
    const [kycRejectReason, setKycRejectReason] = useState(null);
    const [existingKycImages, setExistingKycImages] = useState({
        front: null,
        back: null
    });
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);

    const frontFileInputRef = useRef(null);
    const backFileInputRef = useRef(null);

    const companyTypes = [
        { value: '', label: 'Select Company Type' },
        { value: 'IndividualFreelancer', label: 'Individual / Freelancer' },
        { value: 'Proprietorship', label: 'Proprietorship' },
        { value: 'PartnershipLLP', label: 'Partnership / LLP' },
        { value: 'PrivateLimitedCompany', label: 'Private Limited Company' },
        { value: 'CorporateEnterprise', label: 'Corporate / Enterprise' },
        { value: 'AgencyEvent Company', label: 'Agency / Event Company' }
    ];

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        setIsLoadingProfile(true);
        try {
            const response = await getUserProfile();
            console.log('User profile response:', response);

            if (response.success && response.user && response.user.vendorProfile) {
                const vendorProfile = response.user.vendorProfile;
                setKycStatus(vendorProfile.kyc_status);
                setKycRejectReason(vendorProfile.kyc_reject_reason);

                if (vendorProfile.kyc_front_image) {
                    setExistingKycImages(prev => ({
                        ...prev,
                        front: vendorProfile.kyc_front_image
                    }));
                }

                if (vendorProfile.kyc_back_image) {
                    setExistingKycImages(prev => ({
                        ...prev,
                        back: vendorProfile.kyc_back_image
                    }));
                }

                setFormData(prev => ({
                    ...prev,
                    company_type: vendorProfile.company_type || '',
                    tax_id: vendorProfile.tax_id || ''
                }));
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
        } finally {
            setIsLoadingProfile(false);
        }
    };

    const shouldShowKycForm = () => {
        if ((!existingKycImages.front && kycStatus === 'pending') ||
            kycStatus === 'rejected' ||
            kycStatus === null) {
            return true;
        }
        return false;
    };
    const handleInputChange = (e) => {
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

    // Handle file upload for front image
    const handleFrontImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                setErrors(prev => ({
                    ...prev,
                    kyc_front_image: 'Please upload JPG, PNG or WebP image only'
                }));
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                setErrors(prev => ({
                    ...prev,
                    kyc_front_image: 'Image size should be less than 5MB'
                }));
                return;
            }

            setFormData(prev => ({
                ...prev,
                kyc_front_image: file
            }));

            const reader = new FileReader();
            reader.onloadend = () => {
                setFrontPreview(reader.result);
            };
            reader.readAsDataURL(file);

            setErrors(prev => ({
                ...prev,
                kyc_front_image: ''
            }));
        }
    };

    // Handle file upload for back image
    const handleBackImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                setErrors(prev => ({
                    ...prev,
                    kyc_back_image: 'Please upload JPG, PNG or WebP image only'
                }));
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                setErrors(prev => ({
                    ...prev,
                    kyc_back_image: 'Image size should be less than 5MB'
                }));
                return;
            }

            setFormData(prev => ({
                ...prev,
                kyc_back_image: file
            }));

            const reader = new FileReader();
            reader.onloadend = () => {
                setBackPreview(reader.result);
            };
            reader.readAsDataURL(file);

            setErrors(prev => ({
                ...prev,
                kyc_back_image: ''
            }));
        }
    };

    // Remove front image
    const removeFrontImage = () => {
        setFormData(prev => ({
            ...prev,
            kyc_front_image: null
        }));
        setFrontPreview(null);
        if (frontFileInputRef.current) {
            frontFileInputRef.current.value = '';
        }
    };

    // Remove back image
    const removeBackImage = () => {
        setFormData(prev => ({
            ...prev,
            kyc_back_image: null
        }));
        setBackPreview(null);
        if (backFileInputRef.current) {
            backFileInputRef.current.value = '';
        }
    };

    // Drag and drop handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e, imageType) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            if (imageType === 'front') {
                handleFrontImageUpload({ target: { files: [file] } });
            } else {
                handleBackImageUpload({ target: { files: [file] } });
            }
        }
    };

    // Form validation - Tax ID is NOT required
    const validateForm = () => {
        const newErrors = {};

        if (!formData.company_type || !formData.company_type.trim()) {
            newErrors.company_type = 'Company type is required';
        }

        // Tax ID validation - ONLY validate if user entered something
        if (formData.tax_id && formData.tax_id.trim()) {
            if (formData.tax_id.trim().length < 5) {
                newErrors.tax_id = 'Tax ID must be at least 5 characters if provided';
            }
        }

        if (!formData.kyc_front_image) {
            newErrors.kyc_front_image = 'Front KYC image is required';
        }

        if (!formData.kyc_back_image) {
            newErrors.kyc_back_image = 'Back KYC image is required';
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');

        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsLoading(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('company_type', formData.company_type);
            if (formData.tax_id && formData.tax_id.trim()) {
                formDataToSend.append('tax_id', formData.tax_id);
            }

            formDataToSend.append('kyc_front_image', formData.kyc_front_image);
            formDataToSend.append('kyc_back_image', formData.kyc_back_image);

            const response = await submitVendorKYC(formDataToSend);

            // Update KYC status in localStorage after successful submission
            // Assuming the KYC status becomes 0 after submission (waiting for approval)
            localStorage.setItem('kycStatus', '0');

            setIsSubmitted(true);

            // Refresh profile after successful submission
            await fetchUserProfile();

            setTimeout(() => {
                setFormData({
                    company_type: '',
                    tax_id: '',
                    kyc_front_image: null,
                    kyc_back_image: null
                });
                setFrontPreview(null);
                setBackPreview(null);
                setIsSubmitted(false);

                // Force a page reload to reflect the new status
                window.location.reload();
            }, 3000);

        } catch (error) {
            console.error('KYC submission failed - Full error:', error);
            const errorMessage = error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                'Failed to submit KYC. Please try again.';
            setApiError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };
    // Handle cancel/reset
    const handleCancel = () => {
        setFormData({
            company_type: '',
            tax_id: '',
            kyc_front_image: null,
            kyc_back_image: null
        });
        setFrontPreview(null);
        setBackPreview(null);
        setErrors({});
        setApiError('');
        if (frontFileInputRef.current) {
            frontFileInputRef.current.value = '';
        }
        if (backFileInputRef.current) {
            backFileInputRef.current.value = '';
        }
    };

    // // Handle navigation
    // const goToProfile = () => {
    //     window.location.href = '/vendor/profile';
    // };

    // const goToListings = () => {
    //     window.location.href = '/vendor/listings';
    // };

    // const goToDashboard = () => {
    //     window.location.href = '/vendor/dashboard';
    // };

    // Render loading state
    if (isLoadingProfile) {
        return (
            <div className="kyc-container">
                <div className="kyc-loading">
                    <div className="kyc-spinner"></div>
                    <p>Loading KYC information...</p>
                </div>
            </div>
        );
    }

    // Render status-based messages
    const renderStatusMessage = () => {
        // Pending with images submitted
        if (kycStatus === 'pending' && existingKycImages.front) {
            return (
                <div className="kyc-status-card kyc-pending">
                    <div className="kyc-status-icon">⏳</div>
                    <h3>KYC Submitted Successfully</h3>
                    <p className="kyc-status-message">Your documents have been submitted for verification.</p>
                    <p className="kyc-info-message">Our team will review your KYC within 24–48 working hours.</p>

                    <div className="kyc-status-details">
                        <div className="kyc-status-badge">
                            <span className="kyc-badge-label">Current Status:</span>
                            <span className="kyc-badge-value kyc-pending-badge">Under Review</span>
                        </div>

                        <div className="kyc-notification-info">
                            <p className="kyc-notification-title">You will be notified via:</p>
                            <ul className="kyc-notification-list">
                                <li>
                                    <FaEnvelope className="kyc-icon" />
                                    <span>Email</span>
                                </li>
                                <li>
                                    <FaSms className="kyc-icon" />
                                    <span>SMS (if enabled)</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* <div className="kyc-status-actions">
                        <button 
                            className="kyc-dashboard-btn"
                            onClick={goToDashboard}
                        >
                            ← Back to Dashboard
                        </button>
                    </div> */}
                </div>
            );
        }

        // Verified
        if (kycStatus === 'verified' || kycStatus === 'approved') {
            return (
                <div className="kyc-status-card kyc-verified">
                    <div className="kyc-status-icon kyc-verified-icon">  <FaCheckCircle />
                    </div>
                    <h3>KYC Verified</h3>
                    <p className="kyc-status-message">Your account is now verified. You can start receiving bookings and enquiries.</p>

                    <div className="kyc-status-benefits">
                        <div className="kyc-benefit-item">
                            <span className="kyc-benefit-icon"><FaCheckCircle /></span>
                            <span>Verified Badge Activated</span>
                        </div>
                        <div className="kyc-benefit-item">
                            <span className="kyc-benefit-icon"><FaCheckCircle /></span>
                            <span>Listing Visibility Boosted</span>
                        </div>
                    </div>

                    {/* <div className="kyc-status-actions">
                        <button 
                            className="kyc-profile-btn"
                            onClick={goToProfile}
                        >
                            Go to Profile
                        </button>
                        <button 
                            className="kyc-listings-btn"
                            onClick={goToListings}
                        >
                            Add Listings
                        </button>
                    </div> */}
                </div>
            );
        }

        // Rejected - Show rejection message only (form will be shown separately)
        if (kycStatus === 'rejected') {
            return (
                <div className="kyc-status-card kyc-rejected">
                    <div className="kyc-status-icon kyc-rejected-icon">!</div>
                    <h3>KYC Rejected</h3>

                    <div className="kyc-rejection-details">
                        <p className="kyc-rejection-label">Reason:</p>
                        <p className="kyc-rejection-reason">
                            {kycRejectReason || 'Blurry document / Mismatch in business name / Expired ID'}
                        </p>
                    </div>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="kyc-container">
            <div className="kyc-header">
                <h2>KYC Setup</h2>
            </div>

            {/* Show status message if exists */}
            {renderStatusMessage()}

            {/* Show form if shouldShowKycForm returns true */}
            {shouldShowKycForm() && (
                <div className="kyc-form">
                    <form onSubmit={handleSubmit}>
                        {apiError && (
                            <div className="kyc-api-error-message">
                                <span className="kyc-error-icon">!</span>
                                {apiError}
                            </div>
                        )}

                        {/* Company Information Section */}
                        <div className="kyc-form-section">
                            <h3>Business Details</h3>
                            <div className="kyc-form-row">
                                <div className="kyc-form-group">
                                    <label htmlFor="company_type">Company Type <span className="kyc-required">*</span></label>
                                    <select
                                        id="company_type"
                                        name="company_type"
                                        value={formData.company_type}
                                        onChange={handleInputChange}
                                        className={errors.company_type ? 'kyc-error' : ''}
                                        disabled={isLoading}
                                    >
                                        {companyTypes.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.company_type && (
                                        <div className="kyc-error-message">{errors.company_type}</div>
                                    )}
                                </div>

                                <div className="kyc-form-group">
                                    <label htmlFor="tax_id">Tax ID / GST Number <span className="kyc-optional">(Optional)</span></label>
                                    <input
                                        type="text"
                                        id="tax_id"
                                        name="tax_id"
                                        value={formData.tax_id}
                                        onChange={handleInputChange}
                                        placeholder="Enter Tax ID or GST Number (optional)"
                                        className={errors.tax_id ? 'kyc-error' : ''}
                                        maxLength="15"
                                        disabled={isLoading}
                                    />
                                    {errors.tax_id && (
                                        <div className="kyc-error-message">{errors.tax_id}</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Document Upload Section */}
                        <div className="kyc-form-section">
                            <h3>KYC Document Upload</h3>
                            <p className="kyc-upload-info">
                                Supported formats: JPG, PNG, WebP (Max 5MB each)
                            </p>

                            <div className="kyc-upload-row">
                                {/* Front Image Upload */}
                                <div className="kyc-upload-group">
                                    <label>KYC Front Side <span className="kyc-required">*</span></label>
                                    <div
                                        className={`kyc-upload-area ${isDragging ? 'kyc-dragover' : ''} 
                                            ${frontPreview ? 'kyc-has-preview' : ''} 
                                            ${errors.kyc_front_image ? 'kyc-error' : ''}`}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={(e) => handleDrop(e, 'front')}
                                    >
                                        <input
                                            ref={frontFileInputRef}
                                            type="file"
                                            id="kyc-front"
                                            accept="image/jpeg,image/jpg,image/png,image/webp"
                                            onChange={handleFrontImageUpload}
                                            disabled={isLoading}
                                            hidden
                                        />

                                        {!frontPreview ? (
                                            <div
                                                className="kyc-upload-content"
                                                onClick={() => !isLoading && frontFileInputRef.current?.click()}
                                            >
                                                <div className="kyc-upload-icon">  <FaCamera />
                                                </div>
                                                <p>Click to upload or drag and drop</p>
                                                <span>Front side of your KYC document</span>
                                            </div>
                                        ) : (
                                            <div className="kyc-preview-container">
                                                <div className="kyc-preview-header">
                                                    <span>Preview</span>
                                                    <button
                                                        type="button"
                                                        className="kyc-change-btn"
                                                        onClick={() => frontFileInputRef.current?.click()}
                                                        disabled={isLoading}
                                                    >
                                                        Change
                                                    </button>
                                                </div>
                                                <div className="kyc-preview-image">
                                                    <img src={frontPreview} alt="Front KYC" />
                                                    <button
                                                        type="button"
                                                        className="kyc-remove-btn"
                                                        onClick={removeFrontImage}
                                                        disabled={isLoading}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {errors.kyc_front_image && (
                                        <div className="kyc-error-message">{errors.kyc_front_image}</div>
                                    )}
                                </div>

                                {/* Back Image Upload */}
                                <div className="kyc-upload-group">
                                    <label>KYC Back Side <span className="kyc-required">*</span></label>
                                    <div
                                        className={`kyc-upload-area ${isDragging ? 'kyc-dragover' : ''} 
                                            ${backPreview ? 'kyc-has-preview' : ''} 
                                            ${errors.kyc_back_image ? 'kyc-error' : ''}`}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={(e) => handleDrop(e, 'back')}
                                    >
                                        <input
                                            ref={backFileInputRef}
                                            type="file"
                                            id="kyc-back"
                                            accept="image/jpeg,image/jpg,image/png,image/webp"
                                            onChange={handleBackImageUpload}
                                            disabled={isLoading}
                                            hidden
                                        />

                                        {!backPreview ? (
                                            <div
                                                className="kyc-upload-content"
                                                onClick={() => !isLoading && backFileInputRef.current?.click()}
                                            >
                                                <div className="kyc-upload-icon">  <FaCamera /></div>
                                                <p>Click to upload or drag and drop</p>
                                                <span>Back side of your KYC document</span>
                                            </div>
                                        ) : (
                                            <div className="kyc-preview-container">
                                                <div className="kyc-preview-header">
                                                    <span>Preview</span>
                                                    <button
                                                        type="button"
                                                        className="kyc-change-btn"
                                                        onClick={() => backFileInputRef.current?.click()}
                                                        disabled={isLoading}
                                                    >
                                                        Change
                                                    </button>
                                                </div>
                                                <div className="kyc-preview-image">
                                                    <img src={backPreview} alt="Back KYC" />
                                                    <button
                                                        type="button"
                                                        className="kyc-remove-btn"
                                                        onClick={removeBackImage}
                                                        disabled={isLoading}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {errors.kyc_back_image && (
                                        <div className="kyc-error-message">{errors.kyc_back_image}</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="kyc-form-actions">
                            <button
                                type="button"
                                className="kyc-cancel-btn"
                                onClick={handleCancel}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="kyc-submit-btn"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Submitting...' : 'Submit KYC'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default KYCSetup;