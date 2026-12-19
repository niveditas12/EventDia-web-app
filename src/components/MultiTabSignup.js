import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/images/img/eventdiaLogo_white.png';
import CustomerSignup from './CustomerSignup';
import PlannerSignup from './PlannerSignup';
import VendorSignup from './VendorSignup';
import '../../containers/Login/Login.css';

const MultiTabSignup = () => {
    const [activeTab, setActiveTab] = useState('customer');
    const navigate = useNavigate();

    const tabs = [
        { id: 'customer', label: 'Customer', icon: 'fa-user' },
        { id: 'planner', label: 'Event Planner', icon: 'fa-clipboard-list' },
        { id: 'vendor', label: 'Vendor', icon: 'fa-store' }
    ];

    const content = {
        customer: {
            title: 'Join India\'s Premier Event Network',
            subtitle: 'Discover and book verified vendors and planners for your perfect event experience.',
            features: [
                'Discover verified vendors and planners',
                'Smooth, reliable bookings from discovery to confirmation',
                'Exclusive deals and dedicated support'
            ]
        },
        planner: {
            title: 'Streamline Your Event Planning Business',
            subtitle: 'Collaborate with reliable vendors, manage projects seamlessly, and execute flawless events.',
            features: [
                'Collaborate with reliable vendors',
                'Manage projects and bookings seamlessly',
                'Tools built for smooth execution'
            ]
        },
        vendor: {
            title: 'Grow Your Event Business',
            subtitle: 'Showcase your services to thousands of clients, get quality leads, and grow your business.',
            features: [
                'Reach the right customers and planners',
                'Get quality leads and confirmed bookings',
                'Simple booking and business management'
            ]
        }
    };

    const handleLoginClick = () => {
        navigate('/login');
    };

    return (
        <div className="auth-container">
            {/* Left Panel */}
            <div className="auth-branding">
                <div className="brand-content">
                    <div className="logo">
                        <img src={logo} alt="eventdia Logo" style={{ maxWidth: '250px' }} loading="lazy"
                            decoding="async" />
                    </div>

                    <div className="role-icon-large">
                        <i className={`fas ${tabs.find(t => t.id === activeTab).icon}`}></i>
                    </div>

                    <h1 className="brand-title">{content[activeTab].title}</h1>
                    <p className="brand-subtitle">{content[activeTab].subtitle}</p>

                    <ul className="features-list">
                        {content[activeTab].features.map((feature, index) => (
                            <li key={index}>
                                <i className="fas fa-check"></i>
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>

                    {/* Mobile Tab Selector */}
                    <div className="mobile-role-selector">
                        <div className="role-buttons">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    className={`role-btn ${activeTab === tab.id ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <i className={`fas ${tab.icon}`}></i> {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="auth-forms">
                <div className="form-container">
                    <div className="form-tabs">
                        <button className="form-tab" onClick={handleLoginClick}>Login</button>
                        <button className="form-tab active">Sign Up</button>
                    </div>

                    {/* Desktop Tab Selector */}
                    <div className="role-selection">
                        {tabs.map(tab => (
                            <div
                                key={tab.id}
                                className={`role-option ${activeTab === tab.id ? 'selected' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <div className="role-icon">
                                    <i className={`fas ${tab.icon}`}></i>
                                </div>
                                <div className="role-name">
                                    {tab.label}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Form Content */}
                    <div className="auth-form active">
                        <h2 className="form-title">Create {tabs.find(t => t.id === activeTab).label} Account</h2>
                        <p className="form-subtitle">Join thousands of event professionals and enthusiasts</p>

                        {activeTab === 'customer' && <CustomerSignup />}
                        {activeTab === 'planner' && <PlannerSignup />}
                        {activeTab === 'vendor' && <VendorSignup />}

                        {/* <div className="form-footer">
                            Already have an account? <Link to="/login" className="switch-to-login">Sign in</Link>
                        </div> */}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MultiTabSignup;