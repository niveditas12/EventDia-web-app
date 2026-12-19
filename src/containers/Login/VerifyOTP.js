import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import '../../containers/Login/Login.css';
import logo from '../../assets/images/img/eventdiaLogo_white.png';

const VerifyOtp = () => {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [canResend, setCanResend] = useState(false);
    const [timer, setTimer] = useState(60);
    const navigate = useNavigate();
    const location = useLocation();
    const inputRefs = useRef([]);

    // Get email from location state (passed from forgot password)
    const email = location.state?.email || 'your.email@example.com';

    useEffect(() => {
        // Start countdown timer for resend OTP
        if (timer > 0 && !canResend) {
            const countdown = setTimeout(() => setTimer(timer - 1), 1000);
            return () => clearTimeout(countdown);
        } else {
            setCanResend(true);
        }
    }, [timer, canResend]);

    const handleChange = (index, value) => {
        if (value.length <= 1 && /^\d*$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            // Auto-focus next input
            if (value && index < 5) {
                inputRefs.current[index + 1].focus();
            }

            // Clear error when user starts typing
            if (error) setError('');
        }
    };

    const handleKeyDown = (index, e) => {
        // Move to previous input on backspace if current input is empty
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
            
            // Focus the last input that got filled
            const lastFilledIndex = Math.min(pastedOtp.length - 1, 5);
            inputRefs.current[lastFilledIndex].focus();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Check if all OTP fields are filled
        if (otp.some(digit => digit === '')) {
            setError('Please enter the complete OTP');
            return;
        }

        setIsLoading(true);
        setError('');

        setTimeout(() => {
            const otpString = otp.join('');
            
            if (otpString.length === 6 && /^\d+$/.test(otpString)) {
                setSuccess(true);
                                setTimeout(() => {
                    navigate('/reset-password', { state: { email, otp: otpString } });
                }, 2000);
            } else {
                setError('Invalid OTP. Please try again.');
            }
            setIsLoading(false);
        }, 1500);
    };

    const handleResendOtp = async () => {
        setIsLoading(true);
        setError('');

        setTimeout(() => {
                        setTimer(60);
            setCanResend(false);
            setOtp(['', '', '', '', '', '']);
            setError('');
            
            if (inputRefs.current[0]) {
                inputRefs.current[0].focus();
            }
            
            setIsLoading(false);
        }, 1000);
    };

    const handleBackToLogin = () => {
        navigate('/login');
    };

    const handleBackToForgotPassword = () => {
        navigate('/forgot-password');
    };

    if (success) {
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
                                    <i className="fas fa-check-circle"></i>
                                </div>
                                <h2 className="form-title">OTP Verified Successfully!</h2>
                                <p className="form-subtitle">
                                    Your otp has been verified successfully. Redirecting to reset password...
                                </p>
                                
                                <div className="spinner" style={{
                                    display: 'block',
                                    width: '30px',
                                    height: '30px',
                                    border: '3px solid transparent',
                                    borderTop: '3px solid var(--primary)',
                                    borderRadius: '50%',
                                    animation: 'spin 1s linear infinite',
                                    margin: '20px auto'
                                }}></div>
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
                        <button className="form-tab active">Verify OTP</button>
                    </div>

                    <form className="auth-form active" onSubmit={handleSubmit}>
                        <h2 className="form-title">Verify OTP</h2>
                        <p className="form-subtitle">
                            Enter the 6-digit verification code sent to <strong>{email}</strong>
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
                                        onChange={(e) => handleChange(index, e.target.value)}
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
                                <Link to="/forgot-password" className="switch-to-signup">Change Email Address</Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default VerifyOtp;