import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import '../../containers/Services/Services.css';
import { getAllServices } from "../../api/api";
import TestimonialsSection from "../../components/Testimonial";

const Services = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoading(true);
                const response = await getAllServices();

                if (response.success && response.data) {
                    setServices(response.data);
                } else {
                    throw new Error('Failed to fetch services');
                }
            } catch (err) {
                console.error('Error fetching services:', err);
                setError('Failed to load services. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, []);

    const getServiceFeatures = (serviceIcons) => {
        if (!serviceIcons || serviceIcons.length === 0) {
            return [
                "Concept Development",
                "Budget Management",
                "Vendor Coordination",
                "Timeline Creation",
                "Professional Execution"
            ];
        }
        return serviceIcons.slice(0, 5).map(icon => icon.title);
    };

    const getStartingPrice = (servicePackages) => {
        if (!servicePackages || servicePackages.length === 0) {
            return "Custom Quote";
        }
        const minPrice = Math.min(...servicePackages.map(pkg => parseFloat(pkg.amount)));
        return `₹${minPrice.toLocaleString()}`;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading services...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <div className="container">
                    <div className="error-content">
                        <i className="fas fa-exclamation-triangle error-icon"></i>
                        <h2>Unable to Load Services</h2>
                        <p>{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="btn btn-primary"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <section className="marketplace-hero">
                <div className="container">
                    <div className="hero-content">
                        <h1 className="hero-title">Professional Event Management Services</h1>
                        <p className="hero-subtitle">From concept to execution, we provide comprehensive event planning and management services tailored to your unique needs.</p>
                        <div className="hero-actions">
                            <a href="#services" className="btn btn-accent">
                                <i className="fas fa-arrow-down"></i> Explore Our Services
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <section className="services" id="services" style={{ backgroundColor: "#fefefe", textAlign: "left" }}>
                <div className="container">
                    <h2 className="section-title text-center">Our Comprehensive Services</h2>
                    <p className="section-intro">
                        At Eventdia, we offer a full spectrum of event management services designed to bring your vision to life.
                        Our team of experienced professionals handles every aspect of your event with precision and creativity.
                    </p>

                    {services.length > 0 ? (
                        <div className="service-grid">
                            {services.map((service) => (
                                <div key={service.id} className="service-card">
                                    <div className="service-image">
                                        <img
                                            src={service.small_image || service.banner_image || "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"}
                                            alt={service.title}
                                            onError={(e) => {
                                                e.target.src = "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80";
                                            }}
                                        />
                                        <div className="service-overlay">
                                            <h3 className="service-title">{service.title}</h3>
                                            {/* <div className="service-price">
                                                Starting from {getStartingPrice(service.ServicePackages)}
                                            </div> */}
                                        </div>
                                    </div>
                                    <div className="service-content">
                                        <p className="service-description">{service.short_description}</p>
                                        <ul className="service-features">
                                            {getServiceFeatures(service.ServiceIcons).map((feature, index) => (
                                                <li key={index}>
                                                    <i className="fas fa-check"></i> {feature}
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="service-actions">
                                            <Link
                                                to={`/services/${service.slug}`}
                                                className="btn btn-primary"
                                            >
                                                Learn More
                                            </Link>
                                            <Link
                                                to="/vendors"
                                                className="btn btn-outline"
                                            >
                                                Explore Vendors
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="no-services text-center">
                            <i className="fas fa-concierge-bell text-gray-400 text-6xl mb-4"></i>
                            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Services Available</h3>
                            <p className="text-gray-500">We're currently updating our service offerings. Please check back soon.</p>
                        </div>
                    )}
                </div>
            </section>

            <section className="features">
                <div className="container">
                    <h2 className="section-title text-center">Why Choose Our Services</h2>
                    <p className="section-intro">
                        Our services are designed to provide you with a seamless event experience from start to finish.
                    </p>

                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-award"></i>
                            </div>
                            <h3 className="feature-title">Expert Team</h3>
                            <p className="feature-description">Our experienced professionals bring years of industry expertise to ensure your event's success.</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-palette"></i>
                            </div>
                            <h3 className="feature-title">Creative Solutions</h3>
                            <p className="feature-description">We bring innovative and creative ideas to make your event unique and memorable.</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-handshake"></i>
                            </div>
                            <h3 className="feature-title">Vendor Network</h3>
                            <p className="feature-description">Access to our extensive network of trusted vendors and service providers.</p>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fas fa-chart-line"></i>
                            </div>
                            <h3 className="feature-title">Budget Management</h3>
                            <p className="feature-description">We work within your budget to deliver maximum value without compromising on quality.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="process" style={{ backgroundColor: "#fefefe" }}>
                <div className="container">
                    <h2 className="section-title text-center">Our Service Process</h2>
                    <p className="section-intro">
                        Our streamlined process ensures your event is planned and executed flawlessly from start to finish.
                    </p>

                    <div className="process-grid">
                        {services.length > 0 && services[0].ServiceIcons && services[0].ServiceIcons.slice(0, 4).map((icon, index) => (
                            <div key={icon.id || index} className="process-card">
                                <div className="step-number">{index + 1}</div>
                                <div className="step-icon">
                                    {icon.icon ? (
                                        <i className={icon.icon}></i>
                                    ) : (
                                        <i className="fas fa-check-circle"></i>
                                    )}
                                </div>
                                <h3 className="step-title">{icon.title}</h3>
                                <p className="step-description">{icon.description}</p>
                            </div>
                        ))}

                        {/* Fallback if no service icons available */}
                        {(!services.length || !services[0].ServiceIcons) && (
                            <>
                                <div className="process-card">
                                    <div className="step-number">1</div>
                                    <div className="step-icon">
                                        <i className="fas fa-comments"></i>
                                    </div>
                                    <h3 className="step-title">Consultation</h3>
                                    <p className="step-description">We begin with a detailed consultation to understand your vision, requirements, and budget.</p>
                                </div>

                                <div className="process-card">
                                    <div className="step-number">2</div>
                                    <div className="step-icon">
                                        <i className="fas fa-lightbulb"></i>
                                    </div>
                                    <h3 className="step-title">Concept Development</h3>
                                    <p className="step-description">Our team creates a customized concept and proposal tailored to your specific needs.</p>
                                </div>

                                <div className="process-card">
                                    <div className="step-number">3</div>
                                    <div className="step-icon">
                                        <i className="fas fa-tasks"></i>
                                    </div>
                                    <h3 className="step-title">Planning & Coordination</h3>
                                    <p className="step-description">We handle all aspects of planning, including vendor selection, logistics, and timeline creation.</p>
                                </div>

                                <div className="process-card">
                                    <div className="step-number">4</div>
                                    <div className="step-icon">
                                        <i className="fas fa-magic"></i>
                                    </div>
                                    <h3 className="step-title">Execution</h3>
                                    <p className="step-description">Our team manages every detail on the event day to ensure a seamless and memorable experience.</p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </section>


            <TestimonialsSection />
            {/* <section className="testimonials">
                <div className="container" style={{ textAlign: "left" }}>
                    <h2 className="section-title text-center">Client Testimonials</h2>
                    <p className="section-intro">
                        Hear what our clients have to say about our exceptional event management services.
                    </p>

                    <div className="testimonials-grid">
                        <div className="testimonial-card">
                            <div className="testimonial-quote">
                                "Eventdia transformed our corporate conference into an unforgettable experience. Their attention to detail and professionalism exceeded our expectations."
                            </div>
                            <div className="testimonial-author">
                                <div className="author-avatar">
                                    <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="Rahul Sharma" />
                                </div>
                                <div className="author-info">
                                    <h4>Rahul Sharma</h4>
                                    <p>CEO, Tech Solutions</p>
                                </div>
                            </div>
                        </div>

                        <div className="testimonial-card">
                            <div className="testimonial-quote">
                                "The team at Eventdia made our wedding day absolutely perfect. Every aspect was handled with care and creativity. Highly recommended!"
                            </div>
                            <div className="testimonial-author">
                                <div className="author-avatar">
                                    <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="Priya Patel" />
                                </div>
                                <div className="author-info">
                                    <h4>Priya Patel</h4>
                                    <p>Wedding Client</p>
                                </div>
                            </div>
                        </div>

                        <div className="testimonial-card">
                            <div className="testimonial-quote">
                                "Working with Eventdia was a pleasure. They brought our product launch to life with innovative ideas and flawless execution."
                            </div>
                            <div className="testimonial-author">
                                <div className="author-avatar">
                                    <img src="https://randomuser.me/api/portraits/men/68.jpg" alt="Vikram Mehta" />
                                </div>
                                <div className="author-info">
                                    <h4>Vikram Mehta</h4>
                                    <p>Marketing Director, Innovate Inc</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section> */}

            <section className="cta-section">
                <div className="container">
                    <h2 className="cta-title">Ready to Experience Our Services?</h2>
                    <p className="cta-text">Let our team of professionals help you create an unforgettable event. Contact us today to discuss your requirements.</p>
                    <div style={{ marginTop: '20px' }}>
                        <Link to="/contact-us" className="btn btn-accent" style={{ marginRight: '10px' }}>
                            Get In Touch
                        </Link>
                        <Link to="/vendors" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'white' }}>
                            Browse Vendors
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Services;