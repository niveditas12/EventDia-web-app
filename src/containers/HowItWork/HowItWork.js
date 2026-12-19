import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../containers/HowItWork/HowItWork.css';
import eventdiaLogoWhite from "../../assets/images/img/eventdiaLogo.png";
import eventdiaLogoFooter from "../../assets/images/img/eventdiaLogo_white.png";
import { createAllInquiry, getSettings, subscribeNewsletter } from '../../api/api';
import { getUser } from '../../utils/auth';
import TestimonialsSection from '../../components/Testimonial';
import { Link } from 'react-router-dom';

const HowItWork = () => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [settings, setSettings] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        userType: '',
        message: ''
    });
    const [showBackToTop, setShowBackToTop] = useState(false); // Add this
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [email, setEmail] = useState("");
    const [subscriptionLoading, setSubscriptionLoading] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
            setShowBackToTop(window.scrollY > 300); // Add this line
        };


        window.addEventListener('scroll', handleScroll);

        // Fetch settings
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

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Get dynamic contact info
    const getPhone = () => {
        if (isLoading) return "91 9289981589";
        return settings?.phone || "+91 9289981589";
    };

    const getEmail = () => {
        if (isLoading) return "generalenquiries@eventdia.in";
        return settings?.email;
    };

    const getAddress = () => {
        if (isLoading) return "Suite No 6, A-110, Majestic Omnia, 3rd Floor, Sector 4, Noida, 201301";
        return settings?.address || "Suite No 6, A-110, Majestic Omnia, 3rd Floor, Sector 4, Noida, 201301";
    };

    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            const offsetTop = element.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    };


    const handleButtonClick = () => {
        navigate('/planner');
    };

    const navigateToSignup = (userType = '') => {
        navigate('/signup', { state: { userType } });
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.email || !formData.userType) {
            alert("Please fill in all required fields.");
            return;
        }

        setIsSubmitting(true);

        try {
            const currentDateTime = new Date();
            const formattedDateTime = currentDateTime
                .toISOString()
                .slice(0, 16)
                .replace('T', ' ');

            const userData = getUser(); // Get user data
            const userId = userData?.id || 0;

            const inquiryData = {
                user_id: userId,
                full_name: formData.name,
                email: formData.email,
                phone: formData.phone,
                page_type: "HowItWork-Page",
                datetime: formattedDateTime,
                subject: `User Type: ${formData.userType}`,
                message: formData.message || "Interested in joining the platform"
            };

            const response = await createAllInquiry(inquiryData);
            alert("Thank you for your interest! We will get back to you soon.");

            setFormData({
                name: "",
                email: "",
                phone: "",
                userType: "",
                message: ""
            });

        } catch (error) {
            console.error('API Error:', error);
            alert(error.response?.data?.message || 'Failed to submit form. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };
    const handleNewsletterSubmit = async (e) => {
        e.preventDefault();
        setSubscriptionLoading(true);

        try {
            const response = await subscribeNewsletter(email);
            if (response.success) {
                alert(response.message);
            } else {
                alert(response.message);
            }
            setEmail("");
        } catch (error) {
            console.error("Subscription error:", error);
            const errorMessage = error.response?.data?.message || "Failed to subscribe. Please try again later.";
            alert(errorMessage);
        } finally {
            setSubscriptionLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const problems = [
        {
            icon: "fas fa-search",
            title: "Lack of Transparency",
            description: "Customers struggle to find reliable vendors with transparent pricing and service quality.",
            color: "how-primary-color"
        },
        {
            icon: "fas fa-users",
            title: "Limited Vendor Exposure",
            description: "Quality vendors, especially smaller businesses, lack visibility and access to potential clients.",
            color: "how-secondary-color"
        },
        {
            icon: "fas fa-calendar-times",
            title: "Inefficient Planning",
            description: "Event planning is fragmented, time-consuming, and often results in suboptimal outcomes.",
            color: "how-accent-color"
        }
    ];

    const vendorFeatures = [
        {
            icon: "fas fa-globe",
            title: "Pan-India Exposure",
            description: "Showcase your services and portfolios to customers across India.",
            color: "how-primary-color"
        },
        {
            icon: "fas fa-balance-scale",
            title: "Level Playing Field",
            description: "Compete fairly regardless of company size based on value and customer satisfaction.",
            color: "how-secondary-color"
        },
        {
            icon: "fas fa-star",
            title: "Transparent Reviews",
            description: "Customer reviews are published and affect your listing prominence.",
            color: "how-accent-color"
        }
    ];

    const customerFeatures = [
        {
            icon: "fas fa-search-plus",
            title: "Easy Vendor Discovery",
            description: "Independently research and select vendors for any type of event.",
            color: "how-primary-color"
        },
        {
            icon: "fas fa-user-tie",
            title: "Professional Event Planners",
            description: "View, compare, and book from a wide range of event planners.",
            color: "how-secondary-color"
        },
        {
            icon: "fas fa-crown",
            title: "Premium Management",
            description: "Our in-house team provides dedicated premium event management solutions.",
            color: "how-accent-color"
        }
    ];

    const bookingOptions = [
        {
            icon: "fas fa-user",
            title: "Direct Booking",
            description: "View, compare, and book vendors directly without professional assistance.",
            option: "Option 1",
            color: "how-primary-color",
            delay: "0s"
        },
        {
            icon: "fas fa-handshake",
            title: "Book & Handover",
            description: "Book vendors yourself, then hand over to an event professional for management.",
            option: "Option 2",
            color: "how-secondary-color",
            delay: "0.2s"
        },
        {
            icon: "fas fa-tasks",
            title: "Full Management",
            description: "Hire an event professional to source vendors and manage all aspects of your event.",
            option: "Option 3",
            color: "how-accent-color",
            delay: "0.4s"
        },
        {
            icon: "fas fa-gem",
            title: "Premium Solution",
            description: "Consult with our in-house premium team for dedicated event management.",
            option: "Coming Soon",
            color: "#351450",
            delay: "0.6s",
            isComingSoon: true // Add this flag
        }
    ];

    const platformFeatures = [
        {
            icon: "fas fa-shield-alt",
            title: "Verified Vendors",
            description: "All vendors undergo a strict verification process to ensure quality and reliability.",
            color: "how-primary-color"
        },
        {
            icon: "fas fa-images",
            title: "Portfolio Showcase",
            description: "Vendors can showcase their unique services and portfolio with USP highlights.",
            color: "how-secondary-color"
        },
        {
            icon: "fas fa-star-half-alt",
            title: "Rating System",
            description: "Transparent customer reviews and ratings that affect vendor visibility.",
            color: "how-accent-color"
        },
        {
            icon: "fas fa-calendar-check",
            title: "Booking Management",
            description: "Seamless booking system with availability checks and instant confirmations.",
            color: "how-primary-color"
        },
        {
            icon: "fas fa-comments",
            title: "Direct Communication",
            description: "In-app messaging between customers and vendors for clear communication.",
            color: "how-secondary-color"
        },
        {
            icon: "fas fa-mobile-alt",
            title: "Mobile App",
            description: "Access all features on-the-go with our intuitive mobile application.",
            color: "how-accent-color"
        }
    ];

    const testimonials = [
        {
            name: "Priya Sharma",
            role: "Wedding Customer",
            image: "https://randomuser.me/api/portraits/women/44.jpg",
            rating: 5,
            text: "Eventdia made planning my wedding so much easier! I found amazing vendors and managed everything through the platform. Highly recommended!"
        },
        {
            name: "Rajiv Mehta",
            role: "Photography Vendor",
            image: "https://randomuser.me/api/portraits/men/32.jpg",
            rating: 5,
            text: "Joining Eventdia was the best decision for my business. I've connected with more clients in 6 months than in the previous 2 years!"
        },
        {
            name: "Anita Desai",
            role: "Corporate Event Planner",
            image: "https://randomuser.me/api/portraits/women/68.jpg",
            rating: 5,
            text: "The vendor network on Eventdia is outstanding. I've found reliable partners for every aspect of my corporate events."
        }
    ];

    return (
        <div className="bg-white text-gray-800">
            {/* Navigation */}
            <nav className={`how-navbar fixed w-full z-50 py-4 px-6 md:px-12 transition-all duration-300 ${scrolled ? 'scrolled shadow-lg' : ''}`}>
                <div className="container mx-auto flex justify-between items-center">
                    <a href="/" className="text-2xl font-bold tracking-widest playfair" style={{ color: 'var(--primary-color)' }}>
                        <img
                            src={eventdiaLogoWhite}
                            alt="eventdia Logo"
                            className="h-10 inline-block"
                        />
                    </a>
                    <div className="hidden md:flex space-x-8">
                        <button
                            onClick={() => scrollToSection('problem')}
                            className="font-medium hover:text-purple-700 transition-colors bg-transparent border-none cursor-pointer"
                        >
                            The Problem
                        </button>
                        <button
                            onClick={() => scrollToSection('solution')}
                            className="font-medium hover:text-purple-700 transition-colors bg-transparent border-none cursor-pointer"
                        >
                            Our Solution
                        </button>
                        <button
                            onClick={() => scrollToSection('how-it-works')}
                            className="font-medium hover:text-purple-700 transition-colors bg-transparent border-none cursor-pointer"
                        >
                            How It Works
                        </button>
                        <button
                            onClick={() => scrollToSection('testimonials')}
                            className="font-medium hover:text-purple-700 transition-colors bg-transparent border-none cursor-pointer"
                        >
                            Testimonials
                        </button>
                        <button
                            onClick={() => scrollToSection('contact')}
                            className="font-medium hover:text-purple-700 transition-colors bg-transparent border-none cursor-pointer"
                        >
                            Contact
                        </button>
                    </div>
                    <button className="md:hidden text-gray-700 focus:outline-none">
                        <i className="fas fa-bars text-xl"></i>
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative h-screen flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80"
                        alt="Event background"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 how-hero-gradient"></div>
                </div>

                <div className="relative z-10 text-center px-6 max-w-6xl mx-auto">
                    <h1 className="how-hero-title text-4xl md:text-6xl font-bold text-white mb-6 playfair how-animate-fade-in-up">Revolutionizing Event Management</h1>
                    <p className="text-xl md:text-2xl text-white mb-10 how-animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                        Connecting Vendors, Customers and Event Planners  in One Seamless Platform
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4 how-animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                        <button
                            onClick={() => scrollToSection('how-it-works')}
                            className="how-btn-primary px-8 py-3 rounded-full font-medium cursor-pointer"
                        >
                            Explore Platform
                        </button>
                        <button
                            onClick={() => scrollToSection('contact')}
                            className="how-btn-outline-white px-8 py-3 rounded-full font-medium cursor-pointer"
                        >
                            Get Started
                        </button>
                    </div>
                </div>

                <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
                    <button
                        onClick={() => scrollToSection('problem')}
                        className="bg-transparent border-none cursor-pointer"
                    >
                        <i className="fas fa-chevron-down text-white text-2xl"></i>
                    </button>
                </div>
            </section>

            {/* Problem Section */}
            <section id="problem" className="py-20 px-6 md:px-12">
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="how-section-title text-3xl md:text-4xl font-bold mb-4 playfair">The Problem in Event Management</h2>
                        <div className="w-24 h-1 mx-auto mb-6" style={{ backgroundColor: 'var(--secondary-color)' }}></div>
                        <p className="text-gray-600 max-w-2xl mx-auto">Eventdia bridges the gap between Vendors, Customers and Event Planners creating a smart, transparent ecosystem where discovery, collaboration, and execution of events come together seamlessly.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {problems.map((problem, index) => (
                            <div key={index} className="how-problem-solution-card bg-white p-8 rounded-xl shadow-md">
                                <div className="how-icon-box mb-6" style={{ backgroundColor: `var(${problem.color})` }}>
                                    <i className={problem.icon}></i>
                                </div>
                                <h3 className="text-xl font-semibold mb-4">{problem.title}</h3>
                                <p className="text-gray-600">{problem.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Solution Section */}
            <section id="solution" className="py-20 px-6 md:px-12" style={{ backgroundColor: 'var(--light-bg)' }}>
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="how-section-title text-3xl md:text-4xl font-bold mb-4 playfair">Our Solution</h2>
                        <div className="w-24 h-1 mx-auto mb-6" style={{ backgroundColor: 'var(--secondary-color)' }}></div>
                        <p className="text-gray-600 max-w-2xl mx-auto">Eventdia bridges the gap between event Vendors, Customers and Event Planners.</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <h3 className="text-2xl font-semibold mb-6 playfair">For Vendors</h3>
                            <div className="space-y-6">
                                {vendorFeatures.map((feature, index) => (
                                    <div key={index} className="how-vendor-customer-card p-6 rounded-lg">
                                        <div className="flex items-start">
                                            <div className="how-icon-box flex-shrink-0" style={{ backgroundColor: `var(${feature.color})` }}>
                                                <i className={feature.icon}></i>
                                            </div>
                                            <div className="ml-4">
                                                <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                                                <p className="text-gray-600">{feature.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-2xl font-semibold mb-6 playfair">For Customers</h3>
                            <div className="space-y-6">
                                {customerFeatures.map((feature, index) => (
                                    <div key={index} className="how-vendor-customer-card p-6 rounded-lg">
                                        <div className="flex items-start">
                                            <div className="how-icon-box flex-shrink-0" style={{ backgroundColor: `var(${feature.color})` }}>
                                                <i className={feature.icon}></i>
                                            </div>
                                            <div className="ml-4">
                                                <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                                                <p className="text-gray-600">{feature.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            {/* How It Works Section */}
            <section id="how-it-works" className="py-20 px-6 md:px-12">
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="how-section-title text-3xl md:text-4xl font-bold mb-4 playfair">How It Works</h2>
                        <div className="w-24 h-1 mx-auto mb-6" style={{ backgroundColor: 'var(--secondary-color)' }}></div>
                        <p className="text-gray-600 max-w-2xl mx-auto">Simple booking options for customers wishing to curate events via Eventdia.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {bookingOptions.map((option, index) => (
                            <div
                                key={index}
                                className={`how-booking-option bg-white p-8 rounded-xl shadow-md text-center relative ${option.isComingSoon ? '' : ''}`}
                            >
                                {/* Coming Soon Badge for the 4th option */}
                                {option.isComingSoon && (
                                    <div className="absolute top-0 right-0 bg-gradient-to-r from-purple-950 to-purple-800 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-xl shadow-lg z-10">
                                        COMING SOON
                                    </div>
                                )}

                                <div
                                    className="how-icon-box mx-auto mb-6 how-animate-float"

                                >
                                    <i className={option.icon}></i>
                                </div>

                                <h3 className={`text-xl font-semibold mb-4 ${option.isComingSoon ? 'text-gray-700' : ''}`}>
                                    {option.title}
                                </h3>

                                <p className={`mb-6 ${option.isComingSoon ? 'text-gray-600' : 'text-gray-600'}`}>
                                    {option.description}
                                </p>

                                <div className={`text-sm ${option.isComingSoon ? 'font-bold text-purple-950 animate-pulse' : 'text-gray-500'}`}>
                                    {option.option}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="text-center mt-12">
                        <button
                            onClick={handleButtonClick}
                            className="how-btn-primary px-8 py-3 rounded-full font-medium cursor-pointer"
                        >
                            Start Planning Your Event
                        </button>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-6 md:px-12" style={{ backgroundColor: 'var(--light-bg)' }}>
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="how-section-title text-3xl md:text-4xl font-bold mb-4 playfair">Platform Features</h2>
                        <div className="w-24 h-1 mx-auto mb-6" style={{ backgroundColor: 'var(--secondary-color)' }}></div>
                        <p className="text-gray-600 max-w-2xl mx-auto">Discover the powerful features that make Eventdia the ultimate event management platform.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {platformFeatures.map((feature, index) => (
                            <div key={index} className="how-feature-card bg-white p-8 rounded-xl shadow-md">
                                <div className="how-icon-box" style={{ backgroundColor: `var(${feature.color})` }}>
                                    <i className={feature.icon}></i>
                                </div>
                                <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            {/* <section id="testimonials" className="py-20 px-6 md:px-12">
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="how-section-title text-3xl md:text-4xl font-bold mb-4 playfair">Success Stories</h2>
                        <div className="w-24 h-1 mx-auto mb-6" style={{ backgroundColor: 'var(--secondary-color)' }}></div>
                        <p className="text-gray-600 max-w-2xl mx-auto">Hear from our satisfied customers and vendors who have transformed their event experience.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <div key={index} className="how-testimonial-card bg-white p-8 rounded-xl shadow-md">
                                <div className="flex items-center mb-6">
                                    <img src={testimonial.image} alt={testimonial.name} className="w-16 h-16 rounded-full object-cover mr-4" />
                                    <div>
                                        <h4 className="font-semibold">{testimonial.name}</h4>
                                        <p className="text-gray-600 text-sm">{testimonial.role}</p>
                                    </div>
                                </div>
                                <div className="flex mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <i key={i} className="fas fa-star text-yellow-400"></i>
                                    ))}
                                </div>
                                <p className="text-gray-600 italic">"{testimonial.text}"</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section> */}
            <div id="testimonials">
                <TestimonialsSection />
            </div>            {/* CTA Section */}
            <section className="py-20 px-6 md:px-12" style={{ background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%)' }}>
                <div className="container mx-auto max-w-4xl text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 playfair">Ready to Transform Your Event Experience?</h2>
                    <p className="text-xl text-white mb-10 max-w-2xl mx-auto">Join thousands of satisfied customers and vendors who have revolutionized their event planning with Eventdia.</p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <button
                            onClick={() => navigateToSignup('customer')}
                            className="bg-white text-purple-900 px-8 py-3 rounded-full font-medium cursor-pointer hover:bg-gray-100 transition-colors"
                        >
                            Sign Up as Customer
                        </button>
                        <button
                            onClick={() => navigateToSignup('vendor')}
                            className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-full font-medium cursor-pointer hover:bg-white hover:text-purple-900 transition-colors"
                        >
                            Register as Vendor
                        </button>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-20 px-6 md:px-12">
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="how-section-title text-3xl md:text-4xl font-bold mb-4 playfair">Get In Touch</h2>
                        <div className="w-24 h-1 mx-auto mb-6" style={{ backgroundColor: 'var(--secondary-color)' }}></div>
                        <p className="text-gray-600 max-w-2xl mx-auto">Have questions? We'd love to hear from you</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div>
                            <h3 className="text-2xl font-semibold mb-6 playfair">Contact Information</h3>
                            <div className="space-y-4">
                                <div className="flex items-start">
                                    <i className="fas fa-map-marker-alt mt-1 mr-4 text-purple-700"></i>
                                    <div>
                                        <h4 className="font-semibold">Our Office</h4>
                                        <p className="text-gray-600">{getAddress()}</p>                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <i className="fas fa-phone mt-1 mr-4 text-purple-700"></i>
                                    <div>
                                        <h4 className="font-semibold">Phone</h4>
                                        <p className="text-gray-600">{getPhone()}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <i className="fas fa-envelope mt-1 mr-4 text-purple-700"></i>
                                    <div>
                                        <h4 className="font-semibold">Email</h4>
                                        <p className="text-gray-600">{getEmail()}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8">
                                <h4 className="font-semibold mb-4">Follow Us</h4>
                                <div className="flex space-x-4">
                                    <a
                                        href="https://www.facebook.com/eventdiaofficial/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 hover:bg-purple-700 hover:text-white transition-colors"
                                        aria-label="Follow us on Facebook"
                                        title="Follow us on Facebook"
                                    >
                                        <i className="fab fa-facebook-f"></i>
                                    </a>
                                    <a
                                        href="https://www.instagram.com/eventdiaofficial/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 hover:bg-purple-700 hover:text-white transition-colors"
                                        aria-label="Follow us on Instagram"
                                        title="Follow us on Instagram"
                                    >
                                        <i className="fab fa-instagram"></i>
                                    </a>
                                    <a
                                        href="https://www.linkedin.com/company/eventdia/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 hover:bg-purple-700 hover:text-white transition-colors"
                                        aria-label="Follow us on LinkedIn"
                                        title="Follow us on LinkedIn"
                                    >
                                        <i className="fab fa-linkedin-in"></i>
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-2xl font-semibold mb-6 playfair">Send Us a Message</h3>
                            <form onSubmit={handleFormSubmit} className="space-y-4">
                                <div>
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Your Name *"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                                <div>
                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="Your Phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                        disabled={isSubmitting}
                                    />
                                </div>
                                <div>
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Your Email *"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                                <div>
                                    <select
                                        name="userType"
                                        value={formData.userType}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                        required
                                        disabled={isSubmitting}
                                    >
                                        <option value="" disabled>I am a...</option>
                                        <option value="customer">Customer</option>
                                        <option value="vendor">Vendor</option>
                                        <option value="event-planner">Event Planner</option>
                                    </select>
                                </div>
                                <div>
                                    <textarea
                                        name="message"
                                        placeholder="Your Message"
                                        rows="4"
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                        disabled={isSubmitting}
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    className="how-btn-primary w-full px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? 'Submitting...' : 'Send Message'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 md:px-12" style={{ backgroundColor: 'var(--primary-color)', color: 'white' }}>
                <div className="container mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <h3 className="text-2xl font-bold mb-4 playfair">
                                <Link to="/">
                                    <img
                                        src={eventdiaLogoFooter}
                                        alt="Eventdia Logo"
                                        className="h-10 inline-block mb-2"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </Link>
                            </h3>
                            <p className="text-purple-200">Revolutionizing event management in India</p>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
                            <ul className="space-y-2">
                                <li><button onClick={() => scrollToSection('problem')} className="text-purple-200 hover:text-white transition-colors bg-transparent border-none cursor-pointer">About Us</button></li>
                                <li><button onClick={() => scrollToSection('how-it-works')} className="text-purple-200 hover:text-white transition-colors bg-transparent border-none cursor-pointer">How It Works</button></li>
                                <li><button onClick={() => scrollToSection('solution')} className="text-purple-200 hover:text-white transition-colors bg-transparent border-none cursor-pointer">For Vendors</button></li>
                                <li><button onClick={() => scrollToSection('solution')} className="text-purple-200 hover:text-white transition-colors bg-transparent border-none cursor-pointer">For Customers</button></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Support</h4>
                            <ul className="space-y-2">
                                <li>
                                    <Link
                                        to="/faq"
                                        className="text-purple-200 hover:text-white transition-colors no-underline hover:no-underline"
                                    >
                                        FAQs
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/contact-us"
                                        className="text-purple-200 hover:text-white transition-colors no-underline hover:no-underline"
                                    >
                                        Contact Us
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Subscribe</h4>
                            <p className="text-purple-200 mb-4">Get the latest updates and offers</p>
                            <form onSubmit={handleNewsletterSubmit} className="flex">
                                <input
                                    type="email"
                                    placeholder="Your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={subscriptionLoading}
                                    required
                                    className="px-4 py-2 rounded-l-lg text-gray-800 w-full focus:outline-none disabled:opacity-50"
                                />
                                <button
                                    type="submit"
                                    disabled={subscriptionLoading}
                                    className="bg-purple-600 px-4 py-2 rounded-r-lg hover:bg-purple-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {subscriptionLoading ? (
                                        <i className="fas fa-spinner fa-spin"></i>
                                    ) : (
                                        <i className="fas fa-paper-plane"></i>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="border-t border-purple-700 pt-8 text-center text-purple-300">
                        <p>&copy; 2026 Eventdia. All rights reserved. | Developed by <a href="http://stimulusservices.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Stimulus Research Services</a></p>
                    </div>
                </div>
                <button
                    onClick={scrollToTop}
                    className={`bottom-top fixed bottom-8 right-8 w-12 h-12 rounded-full text-white flex items-center justify-center shadow-lg transition-all duration-300 ${showBackToTop ? "opacity-100 visible" : "opacity-0 invisible"
                        }`}
                    style={{
                        zIndex: 1000,
                        backgroundColor: 'var(--primary-color)'
                    }}
                    aria-label="Scroll to top"
                >
                    <i className="fas fa-arrow-up"></i>
                </button>
            </footer>
        </div>
    );
};

export default HowItWork;