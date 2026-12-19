import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/images/img/eventdiaLogo_white.png';
import { resetPassword } from '../../api/api';

const ResetPassword = () => {
    const [formData, setFormData] = useState({
        email: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [passwordErrors, setPasswordErrors] = useState([]);
    const navigate = useNavigate();

    // Password validation rules (same as signup)
    const passwordRules = [
        { test: (pwd) => pwd.length >= 8, message: "At least 8 characters" },
        { test: (pwd) => /[A-Z]/.test(pwd), message: "One uppercase letter" },
        { test: (pwd) => /[a-z]/.test(pwd), message: "One lowercase letter" },
        { test: (pwd) => /[0-9]/.test(pwd), message: "One number" },
        { test: (pwd) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd), message: "One special character" }
    ];

    const validatePassword = (password) => {
        const errors = passwordRules
            .filter(rule => !rule.test(password))
            .map(rule => rule.message);
        setPasswordErrors(errors);
        return errors.length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user starts typing
        if (error) setError('');

        // Validate password in real-time when password field changes
        if (name === 'newPassword') {
            validatePassword(value);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        // Validate password strength
        if (!validatePassword(formData.newPassword)) {
            setError('Please fix all password requirements before submitting');
            setIsLoading(false);
            return;
        }

        // Validate passwords match
        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match. Please try again.');
            setIsLoading(false);
            return;
        }

        try {
            const resetData = {
                email: formData.email,
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword
            };
            const response = await resetPassword(resetData);

            setShowSuccess(true);
            
        } catch (error) {
            console.error('Password reset failed:', error);
            setError(error.response?.data?.message || 'Password reset failed. Please check your email and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBackToLogin = () => {
        navigate('/login');
    };

    const handleContinueToLogin = () => {
        navigate('/login');
    };

    const isPasswordValid = passwordErrors.length === 0 && formData.newPassword.length > 0;
    
    const passwordsMatch = formData.newPassword === formData.confirmPassword;
    
    const showPasswordMismatchError = formData.confirmPassword && !passwordsMatch;

    if (showSuccess) {
        return (
            <div className="auth-container">
                <div className="auth-branding">
                    <div className="brand-content">
                        <div className="logo">
                            <img
                                src={logo}
                                alt="eventdia Logo"
                                style={{ maxWidth: '250px' }} />
                        </div>
                        <h1 className="brand-title">Join India's Premier Event Community</h1>
                        <p className="brand-subtitle">Connect with the best vendors, plan unforgettable events, and create memories that last a lifetime.</p>

                        <ul className="features-list">
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Access to 5,000+ verified vendors</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Secure booking with payment protection</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Free planning tools and calculators</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Dedicated customer support</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Exclusive deals and discounts</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="auth-forms">
                    <div className="form-container">
                        <div className="auth-form active">
                            <div className="verification-success">
                                <div className="success-icon">
                                    <i className="fas fa-check"></i>
                                </div>
                                <h2 className="form-title">Password Reset Successful!</h2>
                                <p className="form-subtitle">
                                    Your password has been successfully reset. You can now log in with your new password.
                                </p>
                                
                                <button 
                                    className="btn btn-primary" 
                                    onClick={handleContinueToLogin}
                                >
                                    Continue to Login
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-branding">
                <div className="brand-content">
                    <div className="logo">
                        <img
                            src={logo}
                            alt="eventdia Logo"
                            style={{ maxWidth: '250px' }} />
                    </div>
                    <h1 className="brand-title">Join India's Premier Event Community</h1>
                    <p className="brand-subtitle">Connect with the best vendors, plan unforgettable events, and create memories that last a lifetime.</p>

                    <ul className="features-list">
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Access to 5,000+ verified vendors</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Secure booking with payment protection</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Free planning tools and calculators</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Dedicated customer support</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Exclusive deals and discounts</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="auth-forms">
                <div className="form-container">
                    <div className="form-tabs">
                        <button className="form-tab" onClick={handleBackToLogin}>Login</button>
                        <button className="form-tab active">Reset Password</button>
                    </div>

                    <form className="auth-form active" onSubmit={handleSubmit}>
                        <h2 className="form-title">Reset Your Password</h2>
                        <p className="form-subtitle">Enter your email and new password to reset your password</p>

                        {error && (
                            <div className="error-message" style={{
                                color: 'red', 
                                backgroundColor: '#ffe6e6',
                                padding: '10px',
                                borderRadius: '5px',
                                marginBottom: '15px',
                                border: '1px solid red'
                            }}>
                                <i className="fas fa-exclamation-circle" style={{marginRight: '8px'}}></i>
                                {error}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="your.email@example.com"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">New Password</label>
                            <div className="password-input">
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    className={`form-control ${formData.newPassword && !isPasswordValid ? 'error' : ''} ${isPasswordValid ? 'success' : ''}`}
                                    placeholder="Create a strong password"
                                    name="newPassword"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    disabled={isLoading}
                                >
                                    <i className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                            
                            {formData.newPassword && (
                                <div className="password-requirements">
                                    <p className="requirements-title">Password must contain:</p>
                                    <ul className="requirements-list">
                                        {passwordRules.map((rule, index) => {
                                            const isMet = rule.test(formData.newPassword);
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
                            <label className="form-label">Confirm New Password</label>
                            <div className="password-input">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    className={`form-control ${showPasswordMismatchError ? 'error' : ''} ${passwordsMatch && formData.confirmPassword ? 'success' : ''}`}
                                    placeholder="Confirm your new password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    disabled={isLoading}
                                >
                                    <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                            
                            {showPasswordMismatchError && (
                                <div className="error-message">
                                    <i className="fas fa-exclamation-circle"></i>
                                    Password didn't match
                                </div>
                            )}
                            
                            {passwordsMatch && formData.confirmPassword && (
                                <div className="success-message">
                                    <i className="fas fa-check-circle"></i>
                                    Password matched
                                </div>
                            )}
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary"
                            disabled={isLoading || !isPasswordValid || !passwordsMatch}
                        >
                            {isLoading ? (
                                <>
                                    <div className="spinner" style={{
                                        display: 'inline-block',
                                        width: '20px',
                                        height: '20px',
                                        border: '2px solid transparent',
                                        borderTop: '2px solid white',
                                        borderRadius: '50%',
                                        animation: 'spin 1s linear infinite',
                                        marginRight: '8px'
                                    }}></div>
                                    Resetting Password...
                                </>
                            ) : (
                                'Reset Password'
                            )}
                        </button>

                        <div className="form-footer">
                            Remember your password? <Link to="/login" className="switch-to-login">Back to Login</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;