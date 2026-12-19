import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../containers/Login/Login.css';
import logo from '../../assets/images/img/eventdiaLogo_white.png';
import { forgotPassword, verifyForgotOtp } from '../../api/api'; // Import both API functions

const ForgotPassword = () => {
    const [formData, setFormData] = useState({
        email: ''
    });
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [showOtp, setShowOtp] = useState(false);
    const [canResend, setCanResend] = useState(false);
    const [timer, setTimer] = useState(60);
    const navigate = useNavigate();
    const inputRefs = useRef([]);

    useEffect(() => {
        // Start countdown timer for resend OTP
        if (timer > 0 && !canResend && showOtp) {
            const countdown = setTimeout(() => setTimer(timer - 1), 1000);
            return () => clearTimeout(countdown);
        } else if (showOtp) {
            setCanResend(true);
        }
    }, [timer, canResend, showOtp]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (error) setError('');
    };

    const handleOtpChange = (index, value) => {
        if (value.length <= 1 && /^\d*$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            // Auto-focus next input
            if (value && index < 5) {
                inputRefs.current[index + 1].focus();
            }
            if (error) setError('');
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text');
        const pastedOtp = pastedData.slice(0, 6).split('');
        
        if (pastedOtp.every(char => /^\d*$/.test(char))) {
            const newOtp = [...otp];
            pastedOtp.forEach((char, index) => {
                if (index < 6) {
                    newOtp[index] = char;
                }
            });
            setOtp(newOtp);
            
            const lastFilledIndex = Math.min(pastedOtp.length - 1, 5);
            inputRefs.current[lastFilledIndex].focus();
        }
    };

 const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
        const response = await forgotPassword(formData.email);
                if (response.otp) {
        }

        setShowOtp(true);
        setSuccess(false);
        
    } catch (error) {
        console.error('❌ Failed to send OTP:', error.response?.data);
        setError(error.response?.data?.message || 'Failed to send OTP. Please check your email and try again.');
    } finally {
        setIsLoading(false);
    }
};

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        
        if (otp.some(digit => digit === '')) {
            setError('Please enter the complete OTP');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const otpString = otp.join('');
            
            const response = await verifyForgotOtp(formData.email, otpString);

            setSuccess(true);
            setShowOtp(false);
            
        } catch (error) {
            console.error('OTP verification failed:', error);
            setError(error.response?.data?.message || 'Invalid OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await forgotPassword(formData.email);

            setTimer(60);
            setCanResend(false);
            setOtp(['', '', '', '', '', '']);
            setError('');
            
            if (inputRefs.current[0]) {
                inputRefs.current[0].focus();
            }
        } catch (error) {
            console.error('Failed to resend OTP:', error);
            setError(error.response?.data?.message || 'Failed to resend OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBackToLogin = () => {
        navigate('/login');
    };

    const handleBackToEmail = () => {
        setShowOtp(false);
        setOtp(['', '', '', '', '', '']);
        setError('');
    };

    // Success Screen
    if (success) {
        return (
            <div className="auth-container">
                {/* Left Panel - Branding */}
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

                {/* Right Panel - Success Screen */}
                <div className="auth-forms">
                    <div className="form-container">
                        <div className="auth-form active">
                            <div className="verification-success">
                                <div className="success-icon">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                                <h2 className="form-title">OTP Verified Successfully!</h2>
                                <p className="form-subtitle">
                                    Your email has been verified successfully. You can now reset your password.
                                </p>
                                
                                <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                                    <button 
                                        className="btn btn-primary" 
                                        onClick={() => navigate('/reset-password')}
                                    >
                                        Reset Password
                                    </button>
                                    <button 
                                        className="btn btn-secondary" 
                                        onClick={handleBackToLogin}
                                    >
                                        Back to Login
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            {/* Left Panel - Branding */}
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

            {/* Right Panel - Dynamic Form */}
            <div className="auth-forms">
                <div className="form-container">
                    <div className="form-tabs">
                        <button className="form-tab" onClick={handleBackToLogin}>Login</button>
                        <button className="form-tab active">Reset Password</button>
                    </div>

                    {!showOtp ? (
                        // Email Input Form
                        <form className="auth-form active" onSubmit={handleSubmit}>
                            <h2 className="form-title">Forgot Password?</h2>
                            <p className="form-subtitle">
                                Enter your email address and we'll send you an OTP to reset your password.
                            </p>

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

                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={isLoading}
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
                                        Sending OTP...
                                    </>
                                ) : (
                                    'Send OTP'
                                )}
                            </button>

                            <div className="form-footer">
                                Remember your password? <Link to="/login" className="switch-to-signup">Back to Login</Link>
                            </div>
                        </form>
                    ) : (
                        // OTP Verification Form
                        <form className="auth-form active" onSubmit={handleVerifyOtp}>
                            <h2 className="form-title">Verify OTP</h2>
                            <p className="form-subtitle">
                                Enter the 6-digit verification code sent to <strong>{formData.email}</strong>
                            </p>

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
                                <label className="form-label">Enter OTP</label>
                                <div className="otp-container" style={{
                                    display: 'flex',
                                    gap: '10px',
                                    justifyContent: 'center',
                                    marginBottom: '20px'
                                }}>
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={el => inputRefs.current[index] = el}
                                            type="text"
                                            className="form-control"
                                            style={{
                                                width: '45px',
                                                height: '45px',
                                                textAlign: 'center',
                                                fontSize: '18px',
                                                fontWeight: 'bold',
                                                borderRadius: '8px'
                                            }}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            onPaste={index === 0 ? handlePaste : undefined}
                                            maxLength={1}
                                            required
                                            disabled={isLoading}
                                        />
                                    ))}
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={isLoading || otp.some(digit => digit === '')}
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
                                        Verifying...
                                    </>
                                ) : (
                                    'Verify OTP'
                                )}
                            </button>

                            <div className="form-footer" style={{ textAlign: 'center', marginTop: '20px' }}>
                                <p style={{ fontSize: '14px', color: 'var(--gray)' }}>
                                    Didn't receive the code?{' '}
                                    {canResend ? (
                                        <button 
                                            type="button"
                                            onClick={handleResendOtp}
                                            disabled={isLoading}
                                            style={{ 
                                                background: 'none', 
                                                border: 'none', 
                                                color: 'var(--primary)', 
                                                cursor: 'pointer',
                                                textDecoration: 'underline',
                                                fontSize: '14px'
                                            }}
                                        >
                                            {isLoading ? 'Sending...' : 'Resend OTP'}
                                        </button>
                                    ) : (
                                        <span style={{ color: 'var(--gray)' }}>
                                            Resend OTP in {timer}s
                                        </span>
                                    )}
                                </p>
                                <p style={{ fontSize: '14px', color: 'var(--gray)', marginTop: '10px' }}>
                                    <button 
                                        type="button"
                                        onClick={handleBackToEmail}
                                        style={{ 
                                            background: 'none', 
                                            border: 'none', 
                                            color: 'var(--primary)', 
                                            cursor: 'pointer',
                                            textDecoration: 'underline'
                                        }}
                                    >
                                        Change Email Address
                                    </button>
                                </p>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;