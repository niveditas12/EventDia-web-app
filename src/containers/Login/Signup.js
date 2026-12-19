// import React, { useState, useEffect } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import logo from '../../assets/images/img/eventdiaLogo_white.png';
// import { registerUser, verifyEmailOtp } from '../../api/api';

// const Signup = () => {
//     const [currentStep, setCurrentStep] = useState(1);
//     const [selectedRole, setSelectedRole] = useState('customer');
//     const [showPassword, setShowPassword] = useState(false);
//     const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//     const [loading, setLoading] = useState(false);
//     const [otpLoading, setOtpLoading] = useState(false);
//     const [formData, setFormData] = useState({
//         fullName: '',
//         email: '',
//         phone: '',
//         password: '',
//         confirmPassword: '',
//         agreeTerms: false
//     });
//     const [otp, setOtp] = useState(['', '', '', '', '', '']);
//     const [passwordErrors, setPasswordErrors] = useState([]);
//     const [countdown, setCountdown] = useState(0);
//     const [registeredEmail, setRegisteredEmail] = useState('');
//     const navigate = useNavigate();

//     // Role-based content for left panel
//  const roleContent = {
//     customer: {
//         title: 'Join India’s Premier Event Network',
//         subtitle: 'A single platform for Customers, Event Vendors and Event Planners. Showcase your services to thousands of clients, get quality leads, and grow your business with our powerful vendor tools.',
//         features: [
//             'Discover verified vendors and planners',
//             'Smooth, reliable bookings from discovery to confirmation',
//             'Exclusive deals and dedicated support',

//         ],
//         icon: 'fa-user'
//     },
//     vendor: {
//         title: 'Join India’s Premier Event Network',
//         subtitle: 'A single platform for Customers, Event Vendors and Event Planners. Showcase your services to thousands of clients, get quality leads, and grow your business with our powerful vendor tools.',
//         features: [
//             'Reach the right customers and planners',
//             'Get quality leads and confirmed bookings',
//             'Simple booking and business management',

//         ],
//         icon: 'fa-store'
//     },
//     manager: {
//         title: 'Join India’s Premier Event Network',
//         subtitle: 'A single platform for Customers, Event Vendors and Event Planners. Collaborate with reliable vendors, manage projects seamlessly, and execute flawless events with our comprehensive planning tools.',
//         features: [
//             'Collaborate with reliable vendors',
//             'Manage projects and bookings seamlessly',
//             'Tools built for smooth execution',

//         ],
//         icon: 'fa-clipboard-list'
//     }
// };
//     // Password validation rules
//     const passwordRules = [
//         { test: (pwd) => pwd.length >= 8, message: "At least 8 characters" },
//         { test: (pwd) => /[A-Z]/.test(pwd), message: "One uppercase letter" },
//         { test: (pwd) => /[a-z]/.test(pwd), message: "One lowercase letter" },
//         { test: (pwd) => /[0-9]/.test(pwd), message: "One number" },
//         { test: (pwd) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd), message: "One special character" }
//     ];

//     // Get current role content
//     const currentRoleContent = roleContent[selectedRole];

//     // Countdown timer for OTP resend
//     useEffect(() => {
//         let timer;
//         if (countdown > 0) {
//             timer = setTimeout(() => setCountdown(countdown - 1), 1000);
//         }
//         return () => clearTimeout(timer);
//     }, [countdown]);

//     const validatePassword = (password) => {
//         const errors = passwordRules
//             .filter(rule => !rule.test(password))
//             .map(rule => rule.message);
//         setPasswordErrors(errors);
//         return errors.length === 0;
//     };

//     const handleChange = (e) => {
//         const { name, value, type, checked } = e.target;
//         setFormData(prev => ({
//             ...prev,
//             [name]: type === 'checkbox' ? checked : value
//         }));

//         if (name === 'password') {
//             validatePassword(value);
//         }
//     };

//     // OTP input handlers
//     const handleOtpChange = (index, value) => {
//         if (/^[0-9]?$/.test(value)) {
//             const newOtp = [...otp];
//             newOtp[index] = value;
//             setOtp(newOtp);

//             // Auto-focus next input
//             if (value && index < 5) {
//                 const nextInput = document.getElementById(`otp-${index + 1}`);
//                 if (nextInput) nextInput.focus();
//             }
//         }
//     };

//     const handleOtpKeyDown = (index, e) => {
//         if (e.key === 'Backspace' && !otp[index] && index > 0) {
//             const prevInput = document.getElementById(`otp-${index - 1}`);
//             if (prevInput) prevInput.focus();
//         }
//     };

//     const handleOtpPaste = (e) => {
//         e.preventDefault();
//         const pasteData = e.clipboardData.getData('text').slice(0, 6);
//         if (/^\d+$/.test(pasteData)) {
//             const newOtp = pasteData.split('').slice(0, 6);
//             setOtp(newOtp);

//             // Focus the last input
//             const lastInput = document.getElementById(`otp-${Math.min(newOtp.length - 1, 5)}`);
//             if (lastInput) lastInput.focus();
//         }
//     };

//     const handleRoleSelect = (role) => {
//         setSelectedRole(role);
//     };

//     const nextStep = () => {
//         if (!selectedRole) {
//             showError('Please select your role (Customer, Vendor, or Event Manager)');
//             return;
//         }
//         if (!formData.fullName.trim()) {
//             showError('Please enter your full name');
//             return;
//         }
//         if (!formData.email.trim()) {
//             showError('Please enter your email address');
//             return;
//         }
//         if (!/\S+@\S+\.\S+/.test(formData.email)) {
//             showError('Please enter a valid email address');
//             return;
//         }
//         if (!formData.phone.trim()) {
//             showError('Please enter your phone number');
//             return;
//         }

//         setCurrentStep(2);
//     };

//     const prevStep = () => {
//         setCurrentStep(1);
//     };

//     const showError = (message) => {
//         alert(message);
//     };

//     const showSuccess = (message) => {
//         alert(message);
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         if (!validatePassword(formData.password)) {
//             showError('Please fix all password requirements before submitting');
//             return;
//         }

//         if (formData.password !== formData.confirmPassword) {
//             showError('Password didn\'t match!');
//             return;
//         }

//         if (!formData.agreeTerms) {
//             showError('Please agree to the Terms of Service and Privacy Policy');
//             return;
//         }

//         let role = "user";
//         if (selectedRole === "vendor") role = "vendor";
//         else if (selectedRole === "manager") role = "event_manager";

//         const userData = {
//             name: formData.fullName,
//             email: formData.email,
//             phone: formData.phone,
//             password: formData.password,
//             role,
//         };

//         try {
//             setLoading(true);
//             const res = await registerUser(userData);
//             console.log("Signup successful:", res);

//             setRegisteredEmail(formData.email);

//             setCurrentStep(3);
//             setCountdown(59);
//             showSuccess("Account created! Please check your email for verification code.");
//         } catch (error) {
//             console.error("Signup failed:", error);
//             showError(error.response?.data?.message || "Signup failed. Please try again.");
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleOtpSubmit = async (e) => {
//         e.preventDefault();

//         const otpValue = otp.join('');
//         if (otpValue.length !== 6) {
//             showError('Please enter the complete 6-digit verification code');
//             return;
//         }

//         try {
//             setOtpLoading(true);

//             const response = await verifyEmailOtp(registeredEmail, otpValue);

//             if (response.success) {
//                 showSuccess("Account verified successfully!");
//                 navigate("/login");
//             } else {
//                 throw new Error(response.message || 'OTP verification failed');
//             }
//         } catch (error) {
//             console.error("OTP verification failed:", error);
//             showError(error.response?.data?.message || "Invalid verification code. Please try again.");

//             // Clear OTP fields on error
//             setOtp(['', '', '', '', '', '']);
//             const firstInput = document.getElementById('otp-0');
//             if (firstInput) firstInput.focus();
//         } finally {
//             setOtpLoading(false);
//         }
//     };

//     const handleResendOtp = async () => {
//         if (countdown > 0) return;

//         try {
//             setCountdown(59);
//             // Here you would call your resend OTP API
//             console.log('Resending OTP to:', registeredEmail);

//             // Simulate API call
//             await new Promise(resolve => setTimeout(resolve, 1000));

//             showSuccess("Verification code sent to your email!");
//         } catch (error) {
//             console.error("Resend OTP failed:", error);
//             showError("Failed to resend verification code. Please try again.");
//         }
//     };

//     const handleLoginClick = () => {
//         navigate('/login');
//     };

//     // Check if password meets all requirements
//     const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;

//     // Check if passwords match
//     const passwordsMatch = formData.password === formData.confirmPassword;

//     // Show password mismatch error when confirm password has value and doesn't match
//     const showPasswordMismatchError = formData.confirmPassword && !passwordsMatch;

//     return (
//         <div className="auth-container">
//             {/* Left Panel - Dynamic content based on selected role */}
//             <div className="auth-branding">
//                 <div className="brand-content">
//                     <div className="logo">
//                         <img src={logo} alt="eventdia Logo" style={{ maxWidth: '250px' }} />
//                     </div>

//                     <div className="role-icon-large">
//                         <i className={`fas ${currentRoleContent.icon}`}></i>
//                     </div>

//                     <h1 className="brand-title">{currentRoleContent.title}</h1>
//                     <p className="brand-subtitle">{currentRoleContent.subtitle}</p>

//                     <ul className="features-list">
//                         {currentRoleContent.features.map((feature, index) => (
//                             <li key={index}>
//                                 <i className="fas fa-check"></i> 
//                                 <span>{feature}</span>
//                             </li>
//                         ))}
//                     </ul>

//                     {/* Role selector for mobile view */}
//                     <div className="mobile-role-selector">
//                         <div className="role-buttons">
//                             <button 
//                                 className={`role-btn ${selectedRole === 'customer' ? 'active' : ''}`}
//                                 onClick={() => handleRoleSelect('customer')}
//                             >
//                                 <i className="fas fa-user"></i> Customer
//                             </button>
//                             <button 
//                                 className={`role-btn ${selectedRole === 'vendor' ? 'active' : ''}`}
//                                 onClick={() => handleRoleSelect('vendor')}
//                             >
//                                 <i className="fas fa-store"></i> Vendor
//                             </button>
//                             <button 
//                                 className={`role-btn ${selectedRole === 'manager' ? 'active' : ''}`}
//                                 onClick={() => handleRoleSelect('manager')}
//                             >
//                                 <i className="fas fa-clipboard-list"></i> Planner
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Right Panel */}
//             <div className="auth-forms">
//                 <div className="form-container">
//                     <div className="form-tabs">
//                         <button className="form-tab" onClick={handleLoginClick}>Login</button>
//                         <button className="form-tab active">Sign Up</button>
//                     </div>

//                     {/* Step 1 & 2: Registration Form */}
//                     <form className={`auth-form ${currentStep < 3 ? 'active' : ''}`} onSubmit={handleSubmit}>
//                         <h2 className="form-title">Create Account</h2>
//                         <p className="form-subtitle">Join thousands of event professionals and enthusiasts</p>

//                         {/* Step Indicator */}
//                         <div className="step-indicator">
//                             <div className={`step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>1</div>
//                             <div className={`step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>2</div>
//                             <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3</div>
//                         </div>

//                         {/* Step 1 */}
//                         <div className={`signup-step ${currentStep === 1 ? 'active' : ''}`}>
//                             <div className="form-group">
//                                 <label className="form-label">I am a</label>
//                                 <div className="role-selection">
//                                     {['customer', 'vendor', 'manager'].map(role => (
//                                         <div
//                                             key={role}
//                                             className={`role-option ${selectedRole === role ? 'selected' : ''}`}
//                                             onClick={() => handleRoleSelect(role)}
//                                         >
//                                             <div className="role-icon">
//                                                 <i className={`fas ${role === 'customer' ? 'fa-user' : role === 'vendor' ? 'fa-store' : 'fa-clipboard-list'}`}></i>
//                                             </div>
//                                             <div className="role-name">
//                                                 {role === 'manager' ? 'Event Manager' : role.charAt(0).toUpperCase() + role.slice(1)}
//                                             </div>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>

//                             <div className="form-group">
//                                 <label className="form-label">Full Name</label>
//                                 <input
//                                     type="text"
//                                     className="form-control"
//                                     placeholder="Enter your full name"
//                                     name="fullName"
//                                     value={formData.fullName}
//                                     onChange={handleChange}
//                                     required
//                                 />
//                             </div>

//                             <div className="form-group">
//                                 <label className="form-label">Email Address</label>
//                                 <input
//                                     type="email"
//                                     className="form-control"
//                                     placeholder="your.email@example.com"
//                                     name="email"
//                                     value={formData.email}
//                                     onChange={handleChange}
//                                     required
//                                 />
//                             </div>

//                             <div className="form-group">
//                                 <label className="form-label">Phone Number</label>
//                                 <input
//                                     type="tel"
//                                     className="form-control"
//                                     placeholder="+91 918595077577"
//                                     name="phone"
//                                     value={formData.phone}
//                                     onChange={handleChange}
//                                     required
//                                 />
//                             </div>

//                             <button type="button" className="btn btn-primary" onClick={nextStep}>
//                                 Continue
//                             </button>
//                         </div>

//                         {/* Step 2 */}
//                         <div className={`signup-step ${currentStep === 2 ? 'active' : ''}`}>
//                             <div className="form-group">
//                                 <label className="form-label">Password</label>
//                                 <div className="password-input">
//                                     <input
//                                         type={showPassword ? "text" : "password"}
//                                         className={`form-control ${formData.password && !isPasswordValid ? 'error' : ''} ${isPasswordValid ? 'success' : ''}`}
//                                         placeholder="Create a strong password"
//                                         name="password"
//                                         value={formData.password}
//                                         onChange={handleChange}
//                                         required
//                                     />
//                                     <button
//                                         type="button"
//                                         className="toggle-password"
//                                         onClick={() => setShowPassword(!showPassword)}
//                                     >
//                                         <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
//                                     </button>
//                                 </div>

//                                 {/* Password Requirements */}
//                                 {formData.password && (
//                                     <div className="password-requirements">
//                                         <p className="requirements-title">Password must contain:</p>
//                                         <ul className="requirements-list">
//                                             {passwordRules.map((rule, index) => {
//                                                 const isMet = rule.test(formData.password);
//                                                 return (
//                                                     <li
//                                                         key={index}
//                                                         className={isMet ? 'requirement-met' : 'requirement-not-met'}
//                                                     >
//                                                         <i className={`fas ${isMet ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
//                                                         {rule.message}
//                                                     </li>
//                                                 );
//                                             })}
//                                         </ul>
//                                     </div>
//                                 )}
//                             </div>

//                             <div className="form-group">
//                                 <label className="form-label">Confirm Password</label>
//                                 <div className="password-input">
//                                     <input
//                                         type={showConfirmPassword ? "text" : "password"}
//                                         className={`form-control ${showPasswordMismatchError ? 'error' : ''} ${passwordsMatch && formData.confirmPassword ? 'success' : ''}`}
//                                         placeholder="Confirm your password"
//                                         name="confirmPassword"
//                                         value={formData.confirmPassword}
//                                         onChange={handleChange}
//                                         required
//                                     />
//                                     <button
//                                         type="button"
//                                         className="toggle-password"
//                                         onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                                     >
//                                         <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
//                                     </button>
//                                 </div>

//                                 {/* Password Mismatch Error */}
//                                 {showPasswordMismatchError && (
//                                     <div className="error-message">
//                                         <i className="fas fa-exclamation-circle"></i>
//                                         Password didn't match
//                                     </div>
//                                 )}

//                                 {/* Password Match Success */}
//                                 {passwordsMatch && formData.confirmPassword && (
//                                     <div className="success-message">
//                                         <i className="fas fa-check-circle"></i>
//                                         Password matched
//                                     </div>
//                                 )}
//                             </div>

//                             <div className="form-group">
//                                 <label style={{ display: 'flex', alignItems: 'flex-start', fontSize: '14px' }}>
//                                     <input
//                                         type="checkbox"
//                                         style={{ marginRight: '8px', marginTop: '3px' }}
//                                         name="agreeTerms"
//                                         checked={formData.agreeTerms}
//                                         onChange={handleChange}
//                                         required
//                                     />
//                                     <span>
//                                         I agree to the <a href="/terms" style={{ color: 'var(--primary)' }}>Terms of Service</a> and{' '}
//                                         <a href="/privacy" style={{ color: 'var(--primary)' }}>Privacy Policy</a>
//                                     </span>
//                                 </label>
//                             </div>

//                             <div className="form-navigation">
//                                 <button type="button" className="btn btn-outline" onClick={prevStep}>
//                                     Back
//                                 </button>
//                                 <button
//                                     type="submit"
//                                     className="btn btn-primary"
//                                     disabled={loading || !isPasswordValid || !passwordsMatch || !formData.agreeTerms}
//                                 >
//                                     {loading ? 'Creating Account...' : 'Create Account'}
//                                 </button>
//                             </div>
//                         </div>

//                         <div className="form-footer">
//                             Already have an account? <Link to="/login" className="switch-to-login">Sign in</Link>
//                         </div>
//                     </form>

//                     {/* Step 3: OTP Verification */}
//                     <form className={`auth-form ${currentStep === 3 ? 'active' : ''}`} onSubmit={handleOtpSubmit}>
//                         <h2 className="form-title">Verify Your Account</h2>
//                         <p className="form-subtitle">We've sent a 6-digit code to your email</p>

//                         <div className="form-group">
//                             <label className="form-label">Enter Verification Code</label>
//                             <div className="otp-container">
//                                 {otp.map((digit, index) => (
//                                     <input
//                                         key={index}
//                                         id={`otp-${index}`}
//                                         type="text"
//                                         className="otp-input"
//                                         maxLength="1"
//                                         pattern="[0-9]"
//                                         value={digit}
//                                         onChange={(e) => handleOtpChange(index, e.target.value)}
//                                         onKeyDown={(e) => handleOtpKeyDown(index, e)}
//                                         onPaste={handleOtpPaste}
//                                         autoFocus={index === 0}
//                                     />
//                                 ))}
//                             </div>
//                         </div>

//                         <button
//                             type="submit"
//                             className="btn btn-primary"
//                             disabled={otpLoading || otp.join('').length !== 6}
//                         >
//                             {otpLoading ? 'Verifying...' : 'Verify & Continue'}
//                         </button>

//                         <div className="resend-otp">
//                             Didn't receive the code?{' '}
//                             <a
//                                 href="#"
//                                 onClick={handleResendOtp}
//                                 className={countdown > 0 ? 'disabled' : ''}
//                             >
//                                 {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
//                             </a>
//                         </div>
//                     </form>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default Signup;


import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/images/img/eventdiaLogo_white.png';
import { registerUser, verifyEmailOtp } from '../../api/api';
import CustomerSignup from '../../components/CustomerSignup';
import VendorSignup from '../../components/VendorSignup';
import PlannerSignup from '../../components/PlannerSignup';
import '../../containers/Login/Login.css';


const Signup = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedRole, setSelectedRole] = useState('customer');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        agreeTerms: false
    });
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [passwordErrors, setPasswordErrors] = useState([]);
    const [countdown, setCountdown] = useState(0);
    const [registeredEmail, setRegisteredEmail] = useState('');
    const navigate = useNavigate();

    // Role-based content for left panel
    const roleContent = {
        customer: {
            title: 'Join India\'s Premier Event Network',
            subtitle: 'A single platform for Customers, Event Vendors and Event Planners. Showcase your services to thousands of clients, get quality leads, and grow your business with our powerful vendor tools.',
            features: [
                'Discover verified vendors and planners',
                'Smooth, reliable bookings from discovery to confirmation',
                'Exclusive deals and dedicated support',
            ],
            icon: 'fa-user'
        },
        vendor: {
            title: 'Join India\'s Premier Event Network',
            subtitle: 'A single platform for Customers, Event Vendors and Event Planners. Showcase your services to thousands of clients, get quality leads, and grow your business with our powerful vendor tools.',
            features: [
                'Reach the right customers and planners',
                'Get quality leads and confirmed bookings',
                'Simple booking and business management',
            ],
            icon: 'fa-store'
        },
        manager: {
            title: 'Join India\'s Premier Event Network',
            subtitle: 'A single platform for Customers, Event Vendors and Event Planners. Collaborate with reliable vendors, manage projects seamlessly, and execute flawless events with our comprehensive planning tools.',
            features: [
                'Collaborate with reliable vendors',
                'Manage projects and bookings seamlessly',
                'Tools built for smooth execution',
            ],
            icon: 'fa-clipboard-list'
        }
    };

    // Password validation rules
    const passwordRules = [
        { test: (pwd) => pwd.length >= 8, message: "At least 8 characters" },
        { test: (pwd) => /[A-Z]/.test(pwd), message: "One uppercase letter" },
        { test: (pwd) => /[a-z]/.test(pwd), message: "One lowercase letter" },
        { test: (pwd) => /[0-9]/.test(pwd), message: "One number" },
        { test: (pwd) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd), message: "One special character" }
    ];

    // Get current role content
    const currentRoleContent = roleContent[selectedRole];

    // Countdown timer for OTP resend
    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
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
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (name === 'password') {
            validatePassword(value);
        }
    };

    // OTP input handlers
    const handleOtpChange = (index, value) => {
        if (/^[0-9]?$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            // Auto-focus next input
            if (value && index < 5) {
                const nextInput = document.getElementById(`otp-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').slice(0, 6);
        if (/^\d+$/.test(pasteData)) {
            const newOtp = pasteData.split('').slice(0, 6);
            setOtp(newOtp);

            // Focus the last input
            const lastInput = document.getElementById(`otp-${Math.min(newOtp.length - 1, 5)}`);
            if (lastInput) lastInput.focus();
        }
    };

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
    };
const nextStep = () => {
    if (currentStep === 1) {
        // For step 1, only validate role selection
        if (!selectedRole) {
            showError('Please select your role (Customer, Vendor, or Event Manager)');
            return;
        }
        setCurrentStep(2);
    } else if (currentStep === 2) {
        // For step 2, validate all the form fields
        if (!formData.fullName.trim()) {
            showError('Please enter your full name');
            return;
        }
        if (!formData.email.trim()) {
            showError('Please enter your email address');
            return;
        }
        if (!/\S+@\S+\.\S+/.test(formData.email)) {
            showError('Please enter a valid email address');
            return;
        }
        if (!formData.phone.trim()) {
            showError('Please enter your phone number');
            return;
        }
        // Add password validation if needed here
        setCurrentStep(3);
    }
};

    const prevStep = () => {
        setCurrentStep(1);
    };

    const showError = (message) => {
        alert(message);
    };

    const showSuccess = (message) => {
        alert(message);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validatePassword(formData.password)) {
            showError('Please fix all password requirements before submitting');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            showError('Password didn\'t match!');
            return;
        }

        if (!formData.agreeTerms) {
            showError('Please agree to the Terms of Service and Privacy Policy');
            return;
        }

        let role = "user";
        if (selectedRole === "vendor") role = "vendor";
        else if (selectedRole === "manager") role = "event_manager";

        const userData = {
            name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            role,
        };

        try {
            setLoading(true);
            const res = await registerUser(userData);

            setRegisteredEmail(formData.email);

            setCurrentStep(3);
            setCountdown(59);
            showSuccess("Account created! Please check your email for verification code.");
        } catch (error) {
            console.error("Signup failed:", error);
            showError(error.response?.data?.message || "Signup failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleOtpSubmit = async (e) => {
        e.preventDefault();

        const otpValue = otp.join('');
        if (otpValue.length !== 6) {
            showError('Please enter the complete 6-digit verification code');
            return;
        }

        try {
            setOtpLoading(true);

            const response = await verifyEmailOtp(registeredEmail, otpValue);

            if (response.success) {
                showSuccess("Account verified successfully!");
                navigate("/login");
            } else {
                throw new Error(response.message || 'OTP verification failed');
            }
        } catch (error) {
            console.error("OTP verification failed:", error);
            showError(error.response?.data?.message || "Invalid verification code. Please try again.");

            // Clear OTP fields on error
            setOtp(['', '', '', '', '', '']);
            const firstInput = document.getElementById('otp-0');
            if (firstInput) firstInput.focus();
        } finally {
            setOtpLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (countdown > 0) return;

        try {
            setCountdown(59);
            await new Promise(resolve => setTimeout(resolve, 1000));

            showSuccess("Verification code sent to your email!");
        } catch (error) {
            console.error("Resend OTP failed:", error);
            showError("Failed to resend verification code. Please try again.");
        }
    };

    const handleLoginClick = () => {
        navigate('/login');
    };

    const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;

    const passwordsMatch = formData.password === formData.confirmPassword;

    const showPasswordMismatchError = formData.confirmPassword && !passwordsMatch;

    const renderFormContent = () => {
        if (currentStep === 1) {
            return (
                <div className={`signup-step active`}>
                    <div className="form-group">
                        <label className="form-label">I am a</label>
                        <div className="role-selection">
                            {['customer', 'vendor', 'manager'].map(role => (
                                <div
                                    key={role}
                                    className={`role-option ${selectedRole === role ? 'selected' : ''}`}
      onClick={() => {
                                setSelectedRole(role); 
                            }}                                >
                                    <div className="role-icon">
                                        <i className={`fas ${role === 'customer' ? 'fa-user' : role === 'vendor' ? 'fa-store' : 'fa-clipboard-list'}`}></i>
                                    </div>
                                    <div className="role-name">
                                        {role === 'manager' ? 'Event Planner' : role.charAt(0).toUpperCase() + role.slice(1)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={nextStep}>
                        Continue
                    </button>
                </div>
            );
        } else if (currentStep === 2) {
            switch (selectedRole) {
                case 'customer':
                    return <CustomerSignup
                        formData={formData}
                        setFormData={setFormData}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                        showConfirmPassword={showConfirmPassword}
                        setShowConfirmPassword={setShowConfirmPassword}
                        passwordRules={passwordRules}
                        validatePassword={validatePassword}
                        isPasswordValid={isPasswordValid}
                        passwordsMatch={passwordsMatch}
                        showPasswordMismatchError={showPasswordMismatchError}
                        handleChange={handleChange}
                        handleSubmit={handleSubmit}
                        loading={loading}
                        prevStep={prevStep}
                    />;
                case 'vendor':
                    return <VendorSignup
                        formData={formData}
                        setFormData={setFormData}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                        showConfirmPassword={showConfirmPassword}
                        setShowConfirmPassword={setShowConfirmPassword}
                        passwordRules={passwordRules}
                        validatePassword={validatePassword}
                        isPasswordValid={isPasswordValid}
                        passwordsMatch={passwordsMatch}
                        showPasswordMismatchError={showPasswordMismatchError}
                        handleChange={handleChange}
                        handleSubmit={handleSubmit}
                        loading={loading}
                        prevStep={prevStep}
                    />;
                case 'manager':
                    return <PlannerSignup
                        formData={formData}
                        setFormData={setFormData}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                        showConfirmPassword={showConfirmPassword}
                        setShowConfirmPassword={setShowConfirmPassword}
                        passwordRules={passwordRules}
                        validatePassword={validatePassword}
                        isPasswordValid={isPasswordValid}
                        passwordsMatch={passwordsMatch}
                        showPasswordMismatchError={showPasswordMismatchError}
                        handleChange={handleChange}
                        handleSubmit={handleSubmit}
                        loading={loading}
                        prevStep={prevStep}
                    />;
                default:
                    return null;
            }
        } else if (currentStep === 3) {
            return (
                <form className={`auth-form active`} onSubmit={handleOtpSubmit}>
                    <h2 className="form-title">Verify Your Account</h2>
                    <p className="form-subtitle">We've sent a 6-digit code to your email</p>

                    <div className="form-group">
                        <label className="form-label">Enter Verification Code</label>
                        <div className="otp-container">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`otp-${index}`}
                                    type="text"
                                    className="otp-input"
                                    maxLength="1"
                                    pattern="[0-9]"
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    onPaste={handleOtpPaste}
                                    autoFocus={index === 0}
                                />
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={otpLoading || otp.join('').length !== 6}
                    >
                        {otpLoading ? 'Verifying...' : 'Verify & Continue'}
                    </button>

                    <div className="resend-otp">
                        Didn't receive the code?{' '}
                        <a
                            href="#"
                            onClick={handleResendOtp}
                            className={countdown > 0 ? 'disabled' : ''}
                        >
                            {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                        </a>
                    </div>
                </form>
            );
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-branding">
                <div className="brand-content">
                    <div className="logo">
                        <Link to="/">
                            <img src={logo} alt="eventdia Logo" style={{ maxWidth: '250px' }} />
                        </Link>
                    </div>

                    <div className="role-icon-large">
                        <i className={`fas ${currentRoleContent.icon}`}></i>
                    </div>

                    <h1 className="brand-title">{currentRoleContent.title}</h1>
                    <p className="brand-subtitle">{currentRoleContent.subtitle}</p>

                    <ul className="features-list">
                        {currentRoleContent.features.map((feature, index) => (
                            <li key={index}>
                                <i className="fas fa-check"></i>
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>

                <div className="mobile-role-selector">
    <div className="role-buttons">
        <button
            className={`role-btn ${selectedRole === 'customer' ? 'active' : ''}`}
            onClick={() => setSelectedRole('customer')} 
        >
            <i className="fas fa-user"></i> Customer
        </button>
        <button
            className={`role-btn ${selectedRole === 'vendor' ? 'active' : ''}`}
            onClick={() => setSelectedRole('vendor')} 
        >
            <i className="fas fa-store"></i> Vendor
        </button>
        <button
            className={`role-btn ${selectedRole === 'manager' ? 'active' : ''}`}
            onClick={() => setSelectedRole('manager')} 
        >
            <i className="fas fa-clipboard-list"></i> Planner
        </button>
    </div>
</div>
                </div>
            </div>

            <div className="auth-forms">
                <div className="form-container">
                    <div className="form-tabs">
                        <button className="form-tab" onClick={handleLoginClick}>Login</button>
                        <button className="form-tab active">Sign Up</button>
                    </div>

                    <div className={`auth-form ${currentStep < 4 ? 'active' : ''}`}>
                        <h2 className="form-title">Create Account</h2>
                        <p className="form-subtitle">Join thousands of event professionals and enthusiasts</p>

                        <div className="step-indicator">
                            <div className={`step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>1</div>
                            <div className={`step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>2</div>
                            <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3</div>
                        </div>

                        {renderFormContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;