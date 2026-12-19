import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../containers/Login/Login.css';
import logo from '../../assets/images/img/eventdiaLogo_white.png';
import { loginUser } from '../../api/api';
import { saveLoginData } from '../../utils/auth';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [socialProvider, setSocialProvider] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        if (error) setError('');
    };



    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const loginData = {
                email: formData.email,
                password: formData.password
            };

            const response = await loginUser(loginData);

            saveLoginData({
                token: response.data.token,
                user: response.data.user
            });

            localStorage.setItem('kycStatus', response.data.kyc_status_form);
            localStorage.setItem('token', response.data.token);

            if (formData.rememberMe) {
                localStorage.setItem('rememberMe', 'true');
            } else {
                localStorage.removeItem('rememberMe');
            }

            toast.success('Login successful!');
            setShowSuccess(true);

        } catch (error) {
            console.error('Login failed:', error);

            // Show API error in toast
            if (error.response && error.response.data) {
                const errorMessage = error.response.data.message ||
                    error.response.data.error ||
                    'Login failed';
                toast.error(errorMessage);
            }
        } finally {
            setIsLoading(false);
        }
    };
    const showSocialLoginSuccess = (provider) => {
        setSocialProvider(provider);
        setShowSuccess(true);
        setTimeout(() => {
            redirectToDashboard();
        }, 2000);
    };

    const handleSocialLogin = (provider) => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            showSocialLoginSuccess(provider);
        }, 1500);
    };

    const handleSignupClick = () => {
        navigate('/signup');
    };

    const redirectToDashboard = () => {
        const userData = JSON.parse(localStorage.getItem('userData'));
        const userRole = userData?.role;

        switch (userRole) {
            case 'vendor':
                navigate('/vendor-dashboard', { state: { showWelcomePopup: true } });
                break;
            case 'event_manager':
                navigate('/event-manager-dashboard', { state: { showWelcomePopup: true } });
                break;
            case 'customer':
            case 'user':
            default:
                navigate('/customer-dashboard', { state: { showWelcomePopup: true } });
                break;
        }
    };

    const handleContinueToDashboard = () => {
        redirectToDashboard();
    };

    if (showSuccess) {
        const userData = JSON.parse(localStorage.getItem('userData'));
        const userRole = userData?.role;

        let dashboardMessage = '';
        switch (userRole) {
            case 'vendor':
                dashboardMessage = 'Vendor Dashboard';
                break;
            case 'event_manager':
                dashboardMessage = 'Event Planner Dashboard';
                break;
            case 'user':
            default:
                dashboardMessage = 'Customer Dashboard';
                break;
        }

        return (
            <div className="auth-container">
                <div className="auth-branding">
                    <div className="brand-content">
                        <div className="logo">
                            <Link to="/">
                                <img
                                    src={logo}
                                    alt="eventdia Logo"
                                    style={{ maxWidth: '250px' }}
                                />
                            </Link>
                        </div>
                        <h1 className="brand-title">Join India’s Premier Event Community</h1>
                        <p style={{ marginTop: '0', textAlign: 'left' }}>Built for Customers, Event Vendors, and Event Planners to connect, collaborate, and create unforgettable events.</p>
                        <ul className="features-list">
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Access an extensive network of verified vendors and planners</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Plan and manage events with free tools and calculators</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Get quality leads and confirmed bookings</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Smooth, reliable bookings from discovery to confirmation</span>
                            </li>
                            <li>
                                <i className="fas fa-check"></i>
                                <span>Exclusive perks, cost-saving deals, and dedicated support</span>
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
                                <h2 className="form-title">Welcome to Eventdia!</h2>
                                <p className="form-subtitle">
                                    {socialProvider
                                        ? `You've successfully signed in with ${socialProvider}.`
                                        : 'You have successfully logged in!'
                                    }
                                </p>
                                <p className="form-subtitle">
                                    Redirecting to your {dashboardMessage}...
                                </p>

                                <button
                                    className="btn btn-primary"
                                    onClick={handleContinueToDashboard}
                                >
                                    Continue to {dashboardMessage}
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
                        <Link to="/">
                            <img
                                src={logo}
                                alt="eventdia Logo"
                                style={{ maxWidth: '250px' }}
                            />
                        </Link>
                    </div>
                    <h1 className="brand-title">Join India’s Premier Event Community</h1>
                    <p style={{ marginTop: '0', textAlign: 'left' }}>Built for Customers, Event Vendors, and Event Planners to connect, collaborate, and create unforgettable events.</p>

                    <ul className="features-list">
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Access an extensive network of verified vendors and planners</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Plan and manage events with free tools and calculators</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Smooth, reliable bookings from discovery to confirmation</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Dedicated customer support</span>
                        </li>
                        <li>
                            <i className="fas fa-check"></i>
                            <span>Exclusive perks, cost-saving deals, and dedicated support</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="auth-forms">
                <div className="form-container">
                    <div className="form-tabs">
                        <button className="form-tab active">Login</button>
                        <button className="form-tab" onClick={handleSignupClick}>Sign Up</button>
                    </div>

                    <form className="auth-form active" onSubmit={handleSubmit}>
                        <h2 className="form-title">Welcome Back</h2>
                        <p className="form-subtitle">Sign in to your Eventdia account</p>

                        {error && (
                            <div className="error-message" style={{
                                color: 'red',
                                backgroundColor: '#ffe6e6',
                                padding: '10px',
                                borderRadius: '5px',
                                marginBottom: '15px',
                                border: '1px solid red'
                            }}>
                                <i className="fas fa-exclamation-circle" style={{ marginRight: '8px' }}></i>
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
                            <label className="form-label">Password</label>
                            <div className="password-input">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control"
                                    placeholder="Enter your password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={isLoading}
                                >
                                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                        </div>

                        <div className="form-group" style={{ justifyContent: 'space-between' }}>
                            <label style={{ display: 'flex', alignItems: 'center', fontSize: '14px' }}>
                                <input
                                    type="checkbox"
                                    style={{ marginRight: '8px' }}
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                />
                                Remember me
                            </label>
                            <Link to="/forgot-password" style={{ fontSize: '14px', color: 'var(--primary)', textDecoration: 'none' }}>
                                Forgot Password?
                            </Link>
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
                                    Signing In...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>

                        {/* <div className="divider">
                            <span className="divider-text">Or continue with</span>
                        </div> */}

                        {/* <div className="social-login">
                            <button
                                type="button"
                                className="social-btn google"
                                onClick={() => window.open('https://www.google.com/', '_blank', 'noopener,noreferrer')}
                                disabled={isLoading}
                                title="Visit Google"
                            >
                                {isLoading ? (
                                    <div className="spinner"></div>
                                ) : (
                                    <i className="fab fa-google"></i>
                                )}
                            </button>
                            <button
                                type="button"
                                className="social-btn facebook"
                                onClick={() => window.open('https://www.facebook.com/eventdiaofficial/', '_blank', 'noopener,noreferrer')}
                                disabled={isLoading}
                                title="Follow us on Facebook"
                            >
                                {isLoading ? (
                                    <div className="spinner"></div>
                                ) : (
                                    <i className="fab fa-facebook-f"></i>
                                )}
                            </button>
                            <button
                                type="button"
                                className="social-btn linkedin"
                                onClick={() => window.open('https://www.linkedin.com/company/eventdia/', '_blank', 'noopener,noreferrer')}
                                disabled={isLoading}
                                title="Follow us on LinkedIn"
                            >
                                {isLoading ? (
                                    <div className="spinner"></div>
                                ) : (
                                    <i className="fab fa-linkedin-in"></i>
                                )}
                            </button>
                            <button
                                type="button"
                                className="social-btn instagram"
                                onClick={() => window.open('https://www.instagram.com/eventdiaofficial/', '_blank', 'noopener,noreferrer')}
                                disabled={isLoading}
                                title="Follow us on Instagram"
                            >
                                {isLoading ? (
                                    <div className="spinner"></div>
                                ) : (
                                    <i className="fab fa-instagram"></i>
                                )}
                            </button>
                        </div> */}

                        <div className="form-footer">
                            Don't have an account? <Link to="/signup" className="switch-to-signup">Sign up</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;