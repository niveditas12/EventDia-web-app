import React, { useState, useEffect } from 'react';
import '../containers/Login/Login.css';
import {
    eventManagerSignup,
    verifyVendorOTP,
    resendVendorOTP
} from '../api/api';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { Link } from "react-router-dom";

const PlannerSignup = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        job_title: '',
        email: '',
        company_name: '',
        phone: '',
        password: '',
        confirm_password: '',
        agreeTerms: false
    });

    const [otp, setOtp] = useState(['', '', '', '']);
    const [otpLoading, setOtpLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [verificationSuccess, setVerificationSuccess] = useState(false);
    const [registeredPlannerData, setRegisteredPlannerData] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const passwordRules = [
        { test: (pwd) => pwd.length >= 8, message: "At least 8 characters" },
        { test: (pwd) => /[A-Z]/.test(pwd), message: "One uppercase letter" },
        { test: (pwd) => /[a-z]/.test(pwd), message: "One lowercase letter" },
        { test: (pwd) => /[0-9]/.test(pwd), message: "One number" },
        { test: (pwd) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd), message: "One special character" }
    ];
    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [countdown]);

    const validatePassword = (password) => {
        const errors = passwordRules
            .filter(rule => !rule.test(password))
            .map(rule => rule.message);
        setPasswordErrors(errors);
        return errors.length === 0;
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        let processedValue = value;

        if (name === 'phone') {
            processedValue = value.replace(/\D/g, '');
            if (processedValue.length > 10) {
                processedValue = processedValue.slice(0, 10);
            }
        }


        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : processedValue
        }));
        if (apiError) setApiError('');
        if (successMessage) setSuccessMessage('');

        if (name === 'password') {
            validatePassword(value);
        }
    };
    const handleOtpChange = (index, value) => {
        if (/^[0-9]?$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
            if (value && index < 3) {
                const nextInput = document.getElementById(`planner-otp-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`planner-otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleOtpSubmit = async (e) => {
        e.preventDefault();

        const otpCode = otp.join('');
        if (otpCode.length !== 4) {
            toast.error('Please enter a valid 4-digit OTP', {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
            return;
        }

        try {
            setOtpLoading(true);
            setApiError('');

            const otpData = {
                user_id: registeredPlannerData.user_id,
                otp: otpCode
            };

            const response = await verifyVendorOTP(otpData);

            if (response.success || response.status === 'success') {
                setVerificationSuccess(true);

                toast.success('Account verified successfully! Redirecting to login...', {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });

                setSuccessMessage('Account verified successfully! Redirecting to login...');
                setTimeout(() => {
                    setOtp(['', '', '', '']);
                    setVerificationSuccess(false);
                    navigate('/login');
                }, 3000);
            } else {
                const errorMsg = response.message || response.error || 'Invalid OTP. Please try again.';
                setApiError(errorMsg);

                toast.error(errorMsg, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });
            }
        } catch (error) {
            console.error('OTP verification error for planner:', error);

            let errorMsg = 'OTP verification failed. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMsg = apiError.message || apiError.error || errorMsg;
            } else {
                errorMsg = error.message || errorMsg;
            }

            setApiError(errorMsg);
            toast.error(errorMsg, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
        } finally {
            setOtpLoading(false);
        }
    };
    const handleResendOtp = async (e) => {
        e.preventDefault();

        if (countdown > 0) return;

        try {
            setApiError('');

            const resendData = {
                user_id: registeredPlannerData.user_id,
                email: registeredPlannerData.email
            };
            const response = await resendVendorOTP(resendData);
            if (response.success || response.status === 'success') {
                toast.success('New OTP has been sent to your phone!', {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });

                setSuccessMessage('New OTP has been sent to your phone!');
                setCountdown(30);

                setTimeout(() => {
                    setSuccessMessage('');
                }, 3000);
            } else {
                const errorMsg = response.message || response.error || 'Failed to resend OTP. Please try again.';
                setApiError(errorMsg);

                toast.error(errorMsg, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });
            }
        } catch (error) {
            console.error('Resend OTP error for planner:', error);

            let errorMsg = 'Failed to resend OTP. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMsg = apiError.message || apiError.error || errorMsg;
            } else {
                errorMsg = error.message || errorMsg;
            }

            setApiError(errorMsg);

            toast.error(errorMsg, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setApiError('');
        setSuccessMessage('');

        if (!formData.name.trim()) {
            toast.error('Full name is required');
            return;
        }

        if (!formData.job_title.trim()) {
            toast.error('Job title is required');
            return;
        }

        if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        if (!formData.company_name.trim()) {
            toast.error('Company name is required');
            return;
        }

        if (!formData.phone || formData.phone.length !== 10 || !/^[6-9]\d{9}$/.test(formData.phone)) {
            toast.error('Please enter a valid 10-digit Indian mobile number');
            return;
        }

        if (!validatePassword(formData.password)) {
            toast.error('Please fix password requirements');
            return;
        }

        if (formData.password !== formData.confirm_password) {
            toast.error('Passwords do not match');
            return;
        }

        if (!formData.agreeTerms) {
            toast.error('You must agree to the Terms of Service and Privacy Policy');
            return;
        }

        try {
            setLoading(true);
            const plannerData = {
                name: formData.name,
                job_title: formData.job_title,
                email: formData.email,
                company_name: formData.company_name,
                phone: formData.phone,
                password: formData.password,
                confirm_password: formData.confirm_password
            };

            const response = await eventManagerSignup(plannerData);

            if (response.success || response.status === 'success') {
                const user_id = response.data?.user_id || response.data?.id || response.user_id;

                if (!user_id) {
                    throw new Error('User ID not received from server');
                }

                toast.success('Registration successful! Please check your phone for OTP verification.', {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });

                // Save planner data for OTP verification
                setRegisteredPlannerData({
                    user_id: user_id,
                    email: formData.email,
                    name: formData.name,
                    phone: formData.phone
                });

                // Set countdown for OTP resend
                setCountdown(30);

                // Move to OTP verification step
                setCurrentStep(3);

                // Reset registration form
                setFormData({
                    name: '',
                    job_title: '',
                    email: '',
                    company_name: '',
                    phone: '',
                    password: '',
                    confirm_password: '',
                    agreeTerms: false
                });
                setPasswordErrors([]);

            } else {
                const errorMessage = response.message || response.error || 'Registration failed. Please try again.';
                setApiError(errorMessage);

                toast.error(errorMessage, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });
            }

        } catch (error) {
            console.error('Registration error:', error);

            let errorMessage = 'Registration failed. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMessage = apiError.message || apiError.error || errorMessage;
            } else {
                errorMessage = error.message || errorMessage;
            }

            setApiError(errorMessage);

            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
        } finally {
            setLoading(false);
        }
    };

    const goBackToRegistration = () => {
        setCurrentStep(1);
        setOtp(['', '', '', '']);
        setApiError('');
        setSuccessMessage('');
        setCountdown(0);
    };

    const goToLogin = () => {
        window.location.href = '/login';
    };

    const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;
    const passwordsMatch = formData.password === formData.confirm_password;
    const showPasswordMismatchError = formData.confirm_password && !passwordsMatch;

    const isFormValid = formData.name &&
        formData.job_title &&
        formData.email &&
        formData.company_name &&
        formData.phone.length === 10 &&
        isPasswordValid &&
        passwordsMatch &&
        formData.agreeTerms;

    return (
        <div className="vendor-signup-container">
            {/* Step 1: Registration Form */}
            <div className={`step-container ${currentStep === 1 ? 'active' : ''}`}>
                <form className="signup-form" onSubmit={handleSubmit}>
                    <h2 className="form-title">Event Planner Registration</h2>
                    <p className="form-subtitle">Register as an Event Manager/Planner</p>

                    {/* Display API Success Message */}
                    {successMessage && (
                        <div className="alert alert-success">
                            <i className="fas fa-check-circle"></i> {successMessage}
                        </div>
                    )}

                    {/* Display API Error Message */}
                    {apiError && (
                        <div className="alert alert-danger">
                            <i className="fas fa-exclamation-circle"></i> {apiError}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Full Name *</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter your full name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Job Title/Role *</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g., Senior Event Planner, Project Manager"
                            name="job_title"
                            value={formData.job_title}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address *</label>
                        <input
                            type="email"
                            className="form-control"
                            placeholder="professional@company.com"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Company Name *</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter your company name"
                            name="company_name"
                            value={formData.company_name}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Phone Number *</label>
                        <div className="phone-input-container">
                            <div className="country-code-display"></div>
                            <input
                                type="tel"
                                className="form-control"
                                placeholder="Enter your mobile number"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                                disabled={loading}
                                maxLength="10"
                            />
                            {formData.phone && formData.phone.length === 10 && /^[6-9]\d{9}$/.test(formData.phone) && (
                                <span className="valid-indicator">✓ Valid</span>
                            )}
                        </div>
                        <small className="form-text text-muted">
                            Enter 10-digit Indian mobile number
                        </small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password *</label>
                        <div className="password-input">
                            <input
                                type={showPassword ? "text" : "password"}
                                className={`form-control ${formData.password && !isPasswordValid ? 'error' : ''} ${isPasswordValid ? 'success' : ''}`}
                                placeholder="Create a strong password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={loading}
                            >
                                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} password-toggle-icon`}></i>                            </button>
                        </div>

                        {formData.password && (
                            <div className="password-requirements">
                                <p className="requirements-title">Password must contain:</p>
                                <ul className="requirements-list">
                                    {passwordRules.map((rule, index) => {
                                        const isMet = rule.test(formData.password);
                                        return (
                                            <li
                                                key={index}
                                                className={isMet ? 'requirement-met' : 'requirement-not-met'}
                                            >
                                                <i className={`fas ${isMet ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
                                                {rule.message}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm Password *</label>
                        <div className="password-input">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                className={`form-control ${showPasswordMismatchError ? 'error' : ''} ${passwordsMatch && formData.confirm_password ? 'success' : ''}`}
                                placeholder="Confirm your password"
                                name="confirm_password"
                                value={formData.confirm_password}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                disabled={loading}
                            >
                                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} password-toggle-icon`}></i>                            </button>
                        </div>

                        {showPasswordMismatchError && (
                            <div className="error-message">
                                <i className="fas fa-exclamation-circle"></i>
                                Password didn't match
                            </div>
                        )}

                        {passwordsMatch && formData.confirm_password && (
                            <div className="success-message">
                                <i className="fas fa-check-circle"></i>
                                Password matched
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="agreeTerms"
                                checked={formData.agreeTerms}
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />
                            <span>
                                I agree to the{' '}
                                <Link to="/terms-and-conditions" className="terms-link" target="_blank" rel="noopener noreferrer" >
                                    Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link to="/privacy-policy" className="terms-link" target="_blank" rel="noopener noreferrer" >
                                    Privacy Policy
                                </Link>
                            </span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary submit-btn"
                        disabled={!isFormValid || loading}
                    >
                        {loading ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i> Processing...
                            </>
                        ) : (
                            'Create Planner Account'
                        )}
                    </button>

                    <div className="form-footer">
                        <p>
                            Already have an account?{' '}
                            <Link to="/login">Sign in here</Link>
                        </p>
                        <p className="assistance-text">
                            Need assistance?{' '}
                            <a href="tel:+919289981589">Call us at +91 9289981589</a> or <br />
                            Email us at{' '}
                            <a href="mailto:vendors@eventdia.in">vendors@eventdia.in</a>
                        </p>
                    </div>
                </form>
            </div>

            {/* Step 2: Success Message */}
            {currentStep === 2 && (
                <div className="success-step step-container">
                    <div className="success-message-box">
                        <div className="success-icon">
                            <i className="fas fa-check-circle"></i>
                        </div>
                        <h2 className="success-title">Account Verified Successfully!</h2>
                        <p className="success-text">
                            Your planner account has been created and verified. You can now login to your account.
                        </p>
                        <div className="success-actions">
                            <button className="btn btn-primary" onClick={goToLogin}>
                                Go to Login
                            </button>
                            <button className="btn btn-outline" onClick={goBackToRegistration}>
                                Register Another Account
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Step 3: OTP Verification - SAME STYLING AS VENDOR */}
            {currentStep === 3 && (
                <div>
                    <form onSubmit={handleOtpSubmit} style={{ maxWidth: '400px', margin: '0 auto' }}>
                        <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '10px' }}>
                            Verify Your Account
                        </h2>
                        <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
                            We've sent a 4-digit code to <strong>{registeredPlannerData?.phone}</strong>
                        </p>

                        {apiError && (
                            <div style={{
                                background: 'rgba(220, 53, 69, 0.1)',
                                border: '1px solid rgba(220, 53, 69, 0.2)',
                                color: '#721c24',
                                padding: '12px 16px',
                                borderRadius: '6px',
                                marginBottom: '20px',
                                fontSize: '14px'
                            }}>
                                <i className="fas fa-exclamation-circle"></i> {apiError}
                            </div>
                        )}

                        {successMessage && (
                            <div style={{
                                background: 'rgba(40, 167, 69, 0.1)',
                                border: '1px solid rgba(40, 167, 69, 0.2)',
                                color: '#155724',
                                padding: '12px 16px',
                                borderRadius: '6px',
                                marginBottom: '20px',
                                fontSize: '14px'
                            }}>
                                <i className="fas fa-check-circle"></i> {successMessage}
                            </div>
                        )}

                        <div style={{ marginBottom: '25px' }}>
                            <label style={{ display: 'block', marginBottom: '10px', color: '#333', fontWeight: '500' }}>
                                Enter Verification Code
                            </label>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: '15px',
                                margin: '20px 0'
                            }}>
                                {[0, 1, 2, 3].map((index) => (
                                    <input
                                        key={index}
                                        id={`planner-otp-${index}`}
                                        type="text"
                                        style={{
                                            width: '60px',
                                            height: '60px',
                                            textAlign: 'center',
                                            fontSize: '28px',
                                            fontWeight: '600',
                                            border: verificationSuccess ? '3px solid #28a745' : '3px solid #e0e0e0',
                                            borderRadius: '12px',
                                            background: verificationSuccess ? '#f8fff9' : '#ffffff',
                                            color: '#333',
                                            transition: 'all 0.3s ease',
                                            padding: '0',
                                            margin: '0',
                                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                                        }}
                                        maxLength="1"
                                        pattern="[0-9]"
                                        value={otp[index] || ''}
                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                        autoFocus={index === 0}
                                        disabled={otpLoading || verificationSuccess}
                                    />
                                ))}
                            </div>
                            <small style={{ fontSize: '14px', color: '#888', textAlign: 'center', display: 'block' }}>
                                Enter the 4-digit code sent to your phone
                            </small>
                        </div>

                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                padding: '16px',
                                fontSize: '18px',
                                fontWeight: '600',
                                borderRadius: '10px',
                                marginTop: '25px',
                                background: verificationSuccess
                                    ? 'linear-gradient(135deg, #28a745 0%, #20c997 100%)'
                                    : 'linear-gradient(135deg, #4a0a8a 0%, #6A0DAD 100%)',
                                border: 'none',
                                color: 'white',
                                transition: 'all 0.3s',
                                cursor: otpLoading || verificationSuccess || otp.join('').length !== 4 ? 'not-allowed' : 'pointer'
                            }}
                            onMouseOver={(e) => {
                                if (!otpLoading && !verificationSuccess && otp.join('').length === 4) {
                                    e.target.style.transform = 'translateY(-3px)';
                                    e.target.style.boxShadow = '0 8px 25px rgba(74, 10, 138, 0.4)';
                                }
                            }}
                            onMouseOut={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = 'none';
                            }}
                            disabled={otpLoading || verificationSuccess || otp.join('').length !== 4}
                        >
                            {otpLoading ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i> Verifying...
                                </>
                            ) : verificationSuccess ? (
                                <>
                                    <i className="fas fa-check"></i> Verified!
                                </>
                            ) : (
                                'Verify & Continue'
                            )}
                        </button>

                        <div style={{ textAlign: 'center', margin: '30px 0 20px 0', fontSize: '15px', color: '#555' }}>
                            Didn't receive the code?{' '}
                            <a
                                href="#"
                                onClick={handleResendOtp}
                                style={{
                                    color: countdown > 0 ? '#999' : '#4a0a8a',
                                    textDecoration: 'none',
                                    fontWeight: '600',
                                    cursor: countdown > 0 ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                            </a>
                        </div>

                        <div style={{ textAlign: 'center', marginTop: '25px', paddingTop: '20px', borderTop: '2px solid #f0f0f0' }}>
                            <button
                                type="button"
                                onClick={goBackToRegistration}
                                style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '15px',
                                    padding: '10px 20px',
                                    borderRadius: '8px',
                                    transition: 'all 0.3s',
                                    background: 'transparent',
                                    border: '2px solid #e0e0e0',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                }}
                            >
                                <i className="fas fa-arrow-left"></i> Back to Registration
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default PlannerSignup;