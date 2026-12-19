import React, { useState, useEffect } from "react";
import '../../containers/ContactUs/ContactUs.css';
import { FaEnvelope } from "react-icons/fa";
import { Link } from "react-router-dom";
import { getSettings, createAllInquiry } from "../../api/api";
import { getUser } from "../../utils/auth";
import { toast, Toaster } from 'react-hot-toast';

const ContactUs = () => {
    const [settings, setSettings] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [subject, setSubject] = useState("");
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        message: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Phone number validation - only 10 digits
        if (name === 'phone') {
            // Remove non-digits and limit to 10 digits
            const digitsOnly = value.replace(/\D/g, '');
            if (digitsOnly.length <= 10) {
                setFormData(prev => ({
                    ...prev,
                    [name]: digitsOnly
                }));
            }
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        // Required fields check
        if (!formData.firstName || !formData.lastName || !formData.email || !subject || !formData.message) {
            toast.error("Please fill in all required fields.");
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        // Phone validation - exactly 10 digits (optional)
        if (formData.phone && formData.phone.length !== 10) {
            toast.error("Phone number must be exactly 10 digits.");
            return;
        }

        setIsSubmitting(true);

        try {
            const currentDateTime = new Date();
            const formattedDateTime = currentDateTime
                .toISOString()
                .slice(0, 16)
                .replace('T', ' ');

            const userData = getUser();
            const userId = userData?.id || 0;

            // COMBINE FIRST + LAST NAME
            const fullName = `${formData.firstName} ${formData.lastName}`.trim();

            // Subject mapping
            const subjectLabels = {
                'general': 'General Inquiry',
                'vendor': 'Vendor Registration',
                'technical': 'Technical Support',
                'billing': 'Billing Issue',
                'feedback': 'Feedback',
                'other': 'Other'
            };

            // ✅ FIXED: Define phoneToSend variable
            const phoneToSend = formData.phone && formData.phone.length === 10 ? formData.phone : "";

            const inquiryData = {
                user_id: userId,
                full_name: fullName,
                email: formData.email,
                phone: phoneToSend,  // ✅ Now defined
                page_type: "Contact-Page",
                datetime: formattedDateTime,
                subject: subjectLabels[subject] || subject,
                message: formData.message
            };

            const response = await createAllInquiry(inquiryData);

            if (response.success) {
                // ✅ FIXED: Using toast instead of alert
                toast.success("Thank you for contacting us! We will get back to you soon.");

                // Reset form
                setFormData({
                    firstName: "",
                    lastName: "",
                    email: "",
                    phone: "",
                    message: ""
                });
                setSubject("");
            } else {
                throw new Error(response.message || 'Failed to submit form');
            }
        } catch (error) {
            console.error('API Error:', error);
            // ✅ FIXED: Using toast instead of alert
            toast.error(error.response?.data?.message || 'Failed to submit form. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await getSettings();

                if (response.success && response.settings) {
                    setSettings(response.settings);
                }
            } catch (error) {
                console.error("Error fetching settings:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const getPhone = () => {
        if (isLoading) return "Loading...";
        return settings?.phone || "+91 85950 77577";
    };

    const getEmail = () => {
        if (isLoading) return "Loading...";
        return settings?.email;
    };

    const getAddress = () => {
        if (isLoading) return "Loading...";
        return settings?.address || "4th Floor Block-A, Amore Wave City Center, Sector-32, Noida - 201301";
    };

    const handleGetInTouchClick = () => {
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    };

    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    success: { duration: 4000, style: { background: '#10B981' } },
                    error: { duration: 4000, style: { background: '#EF4444' } }
                }}
            />
            <section className="contact-hero">
                <div className="container mx-auto px-6">
                    <div className="text-center relative z-10">
                        <h1 className="text-4xl md:text-5xl font-light mb-4 playfair">
                            We're Here to Help
                        </h1>
                        <p className="text-xl max-w-2xl mx-auto opacity-90 mb-8">
                            Have queries or seek support regarding event planning? Our support team is always ready to guide you through every aspect of the process.
                        </p>
                        <button
                            onClick={handleGetInTouchClick}
                            className="btn btn-accent cursor-pointer"
                        >
                            <FaEnvelope /> Get In Touch
                        </button>
                    </div>
                </div>
            </section>

            <section className="contact-section" id="contact">
                <div className="container mx-auto px-6">
                    <h2 className="section-title">Get In Touch</h2>

                    <div className="contact-grid">
                        {/* Contact Information */}
                        <div className="contact-info">
                            {/* General Contact */}
                            <div className="contact-card">
                                <div className="contact-header">
                                    <div className="contact-icon">
                                        <i className="fas fa-headset"></i>
                                    </div>
                                    <div>
                                        <h3 className="contact-title">General Enquiries</h3>
                                        <p className="contact-description">Have questions about our services? We're here to help.</p>
                                    </div>
                                </div>
                                <ul className="contact-details">
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-phone"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Phone</h4>
                                            <p><a href={`tel:${getPhone()}`}>{getPhone()}</a></p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-envelope"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Email</h4>
                                            <p><a href={`mailto:${getEmail()}`}>{getEmail()}</a></p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-clock"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Business Hours</h4>
                                            <p>Monday - Saturday: 10:00 AM - 6:00 PM</p>
                                            <p>Sunday (Closed)</p>
                                        </div>
                                    </li>
                                </ul>
                            </div>

                            {/* Vendor Support */}
                            <div className="contact-card">
                                <div className="contact-header">
                                    <div className="contact-icon">
                                        <i className="fas fa-handshake"></i>
                                    </div>
                                    <div>
                                        <h3 className="contact-title">Vendor Support</h3>
                                        <p className="contact-description">Are you a vendor looking to join our platform?</p>
                                    </div>
                                </div>
                                <ul className="contact-details">
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-phone"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Vendor Helpline</h4>
                                            <p><a href="tel:+919289981589">+91 9289981589</a></p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-envelope"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Vendor Email</h4>
                                            <p><a href="mailto:vendors@eventdia.in">vendors@eventdia.in</a></p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-user-plus"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Become a Vendor</h4>
                                            <p>
                                                <Link
                                                    to="/signup"
                                                    className="text-purple-200 hover:text-white transition-colors no-underline hover:no-underline"
                                                >
                                                    Register your business
                                                </Link>
                                            </p>
                                        </div>
                                    </li>
                                </ul>
                            </div>

                            {/* Technical Support */}
                            <div className="contact-card">
                                <div className="contact-header">
                                    <div className="contact-icon">
                                        <i className="fas fa-tools"></i>
                                    </div>
                                    <div>
                                        <h3 className="contact-title">Technical Support</h3>
                                        <p className="contact-description">Experiencing issues with our platform or tools?</p>
                                    </div>
                                </div>
                                <ul className="contact-details">
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-phone"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Support Line</h4>
                                            <p><a href="tel:+919289981585">+919289981585</a></p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-envelope"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Support Email</h4>
                                            <p><a href="mailto:support@eventdia.in">support@eventdia.in</a></p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className="detail-icon">
                                            <i className="fas fa-bug"></i>
                                        </div>
                                        <div className="detail-content">
                                            <h4>Report a Bug</h4>
                                            <p>
                                                <Link to="/bug-report" className="text-link">
                                                    Submit a bug report
                                                </Link>
                                            </p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Contact Form - ✅ FIXED */}
                        <div className="contact-form">
                            <h3 className="form-title">Send Us a Message</h3>
                            {/* ✅ FIXED: Removed duplicate form tags, only ONE form */}
                            <form onSubmit={handleFormSubmit}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">First Name *</label>
                                        <input
                                            type="text"
                                            name="firstName"
                                            value={formData.firstName}
                                            onChange={handleInputChange}
                                            className="form-control"
                                            placeholder="Your first name"
                                            required
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Last Name *</label>
                                        <input
                                            type="text"
                                            name="lastName"
                                            value={formData.lastName}
                                            onChange={handleInputChange}
                                            className="form-control"
                                            placeholder="Your last name"
                                            required
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                </div>
                                
                                {/* ✅ FIXED: Added name, value, onChange for email */}
                                <div className="form-group">
                                    <label className="form-label">Email Address *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        placeholder="your.email@example.com"
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                                
                                {/* ✅ FIXED: Added value and onChange for phone */}
                                <div className="form-group">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        maxLength="10"
                                        placeholder="9876543210"  
                                        disabled={isSubmitting}
                                    />
                                    <small style={{ color: '#666', display: 'block', marginTop: '4px' }}>
                                        Enter 10-digit number 
                                    </small>
                                </div>
                                
                                <div className="form-group">
                                    <label className="form-label">Subject *</label>
                                    <select
                                        className="form-control"
                                        required
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        disabled={isSubmitting}
                                    >
                                        <option value="" disabled>
                                            Select a subject
                                        </option>
                                        <option value="general">General Inquiry</option>
                                        <option value="vendor">Vendor Registration</option>
                                        <option value="technical">Technical Support</option>
                                        <option value="billing">Billing Issue</option>
                                        <option value="feedback">Feedback</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                
                                {/* ✅ FIXED: Added name, value, onChange for message */}
                                <div className="form-group">
                                    <label className="form-label">Message *</label>
                                    <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        placeholder="How can we help you?"
                                        required
                                        rows="4"
                                        disabled={isSubmitting}
                                    />
                                </div>
                                
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    style={{ width: '100%' }}
                                    disabled={isSubmitting}
                                >
                                    <i className="fas fa-paper-plane"></i>
                                    {isSubmitting ? ' Sending...' : ' Send Message'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            <section className="faq-section text-left">
                <div className="container mx-auto px-6">
                    <h2 className="section-title">FAQ’s</h2>
                    <div className="faq-grids">
                        <div className="faq-item">
                            <h3 className="faq-question"><i className="fas fa-question-circle"></i> What are the steps to book a vendor through Eventdia?</h3>
                            <p>First, fill in your event details and preferences. Then, we’ll connect you with trusted experts. Browse our vendor directory to explore their packages and policies, and use the ‘contact’ button to send your enquiry effortlessly.</p>
                        </div>

                        <div className="faq-item">
                            <h3 className="faq-question"><i className="fas fa-question-circle"></i> Can vendors register on Eventdia?</h3>
                            <p>Yes! We offer an easy vendor registration form where event professionals can register themselves through an easy process. After verification, their profiles become visible to clients seeking their services.</p>
                        </div>

                        <div className="faq-item">
                            <h3 className="faq-question"><i className="fas fa-question-circle"></i>How Many Types of Vendors Are Provided on Eventdia?</h3>
                            <p>Eventdia features a wide range of vendors, from photographers, videographers, wedding organisers, caterers, and decorators to entertainers, venues, and logistics providers. In short, we bring everything you need to make your event seamless and perfectly managed.</p>
                        </div>

                        <div className="faq-item">
                            <h3 className="faq-question"><i className="fas fa-question-circle"></i>What types of vendors can I find on Eventdia?</h3>
                            <p>Eventdia connects you with a wide range of verified vendors, including event planners, decorators, photographers, caterers, venues, entertainers, and more. Every detail of your event is managed with ease and excellence.</p>
                        </div>

                        <div className="faq-item">
                            <h3 className="faq-question"><i className="fas fa-question-circle"></i> How does Eventdia ensure reliable vendors?</h3>
                            <p>All the listed vendors first undergo a thorough verification process based on clients’ reviews, service quality, and experience. This way, you connect only with the highly skilled and trusted professionals.</p>
                        </div>

                        <div className="faq-item">
                            <h3 className="faq-question"><i className="fas fa-question-circle"></i> Can vendors customize their packages on Eventdia?</h3>
                            <p>Yes, they can personalise their package, considering their event type, spending range, and particular requirements. This flexibility helps to find tailored facilities that perfectly align with your expectations.</p>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '40px' }}>
                        <Link to="/faq" className="btn btn-outline">
                            View All FAQs
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
};

export default ContactUs;