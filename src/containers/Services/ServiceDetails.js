import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import '../../containers/Services/ServiceDetails.css';
import { getServiceBySlug, savePackage } from '../../api/api';
import { useNavigate } from "react-router-dom";
import AppointmentModal from '../../components/AppoinmentModal';
import { getToken, isTokenValid } from '../../utils/auth';

const ServiceDetails = () => {
    const { slug } = useParams();
    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState({ type: '', text: '' });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchServiceDetails = async () => {
            try {
                setLoading(true);
                const response = await getServiceBySlug(slug);

                if (response.success && response.data) {
                    setService(response.data);
                } else {
                    setError('Service not found');
                }
            } catch (err) {
                console.error('Error fetching service details:', err);
                setError('Failed to load service details');
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchServiceDetails();
        }
    }, [slug]);

    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleNavigateToContact = () => {
        navigate('/contact-us');
    };

    const handleSelectPackage = async (pkg) => {

        const token = getToken();

        const isValidToken = isTokenValid();

        if (!token || !isValidToken) {
            setSaveMessage({
                type: 'error',
                text: 'Please login to select a package'
            });

            setTimeout(() => setSaveMessage({ type: '', text: '' }), 3000);
            return;
        }

        try {
            setIsSaving(true);
            setSaveMessage({ type: '', text: '' });

            const packageData = {
                package_id: pkg.id,
                package_name: pkg.title,
                package_amount: parseFloat(pkg.amount),
                service_slug: slug
            };

            const response = await savePackage(packageData);
            if (response.success) {
                setSaveMessage({
                    type: 'success',
                    text: 'Package saved successfully! You can book an appointment now.'
                });

           
                setTimeout(() => setSaveMessage({ type: '', text: '' }), 4000);
            } else {
                setSaveMessage({
                    type: 'error',
                    text: response.message || 'Failed to save package'
                });
                setTimeout(() => setSaveMessage({ type: '', text: '' }), 3000);
            }
        } catch (error) {
            console.error('Error saving package:', error);
            console.error('Error details:', {
                message: error.message,
                response: error.response,
                config: error.config
            });

            let errorMessage = 'Failed to save package. Please try again.';

            if (error.response?.status === 401) {
                errorMessage = 'Your session has expired. Please login again.';
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }

            setSaveMessage({
                type: 'error',
                text: errorMessage
            });
            setTimeout(() => setSaveMessage({ type: '', text: '' }), 3000);
        } finally {
            setIsSaving(false);
        }
    };

    // Show loading state
    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading service details...</p>
            </div>
        );
    }

    // Show error state
    if (error || !service) {
        return (
            <div className="error-container">
                <h2>Service Not Found</h2>
                <p>{error || 'The service you are looking for does not exist.'}</p>
                <Link to="/services" className="btn btn-primary">
                    Back to Services
                </Link>
            </div>
        );
    }

    return (
        <>
            {/* Success/Error Message Banner - Toast style */}
            {saveMessage.text && (
                <div className={`toast-message ${saveMessage.type}`}>
                    <div className="toast-content">
                        <div className="toast-icon">
                            {saveMessage.type === 'success' ? (
                                <i className="fas fa-check-circle"></i>
                            ) : (
                                <i className="fas fa-exclamation-circle"></i>
                            )}
                        </div>
                        <div className="toast-text">
                            <p>{saveMessage.text}</p>
                        </div>
                        <button
                            onClick={() => setSaveMessage({ type: '', text: '' })}
                            className="toast-close"
                        >
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            )}

            <section
                className="service-hero"
             
            >
                <div className="container">
                    <div className="service-hero-content">
                        <h1 className="service-hero-title">{service.title}</h1>
                        <p className="service-hero-subtitle">
                            {service.short_description}
                        </p>
                        <div className="service-hero-actions">
                            <a href="#packages" className="btn btn-accent">
                                <i className="fas fa-tags"></i> View Packages
                            </a>
                            <button
                                onClick={handleOpenModal}
                                className="btn btn-outline"
                                style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    color: 'white',
                                    borderColor: 'white',
                                    cursor: 'pointer'
                                }}
                            >
                                <i className="fas fa-calendar-check"></i> Book Consultation
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="service-detail">
                <div className="container">
                    <div className="service-overview">
                        <div className="service-image" data-aos="fade-right">
                            <img
                                src={service.small_image || service.banner_image || ""}
                                alt={service.title}
                            />
                        </div>
                        <div className="service-content" data-aos="fade-left">
                            <h2 className="section-title" style={{ textAlign: 'left' }}>
                                About Our {service.title}
                            </h2>
                            <div className="service-description">
                                {service.description ? (
                                    service.description.split('\r\n\r\n').map((paragraph, index) => (
                                        <p key={index}>{paragraph}</p>
                                    ))
                                ) : (
                                    <p>No description available for this service.</p>
                                )}
                            </div>

                            {service.ServiceIcons && service.ServiceIcons.length > 0 && (
                                <div className="service-features">
                                    <h3>What We Offer</h3>
                                    <div className="features-grids">
                                        {service.ServiceIcons.map((feature, index) => (
                                            <div key={feature.id || index} className="feature-item">
                                                <div className="feature-icons">
                                                    <i className="fas fa-check"></i>
                                                </div>
                                                <div className="feature-text">
                                                    <h4>{feature.title}</h4>
                                                    <p>{feature.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {service.ServicePackages && service.ServicePackages.length > 0 && (
                <section className="service-packages" id="packages">
                    <div className="container">
                        <h2 className="section-title">Our {service.title} Packages</h2>
                        <p className="section-intro">
                            Choose from our flexible packages designed to meet different needs and budgets.
                        </p>

                        {/* Save Package Status Message */}
                        {isSaving && (
                            <div className="saving-indicator">
                                <div className="spinner"></div>
                                <span>Saving package...</span>
                            </div>
                        )}

                        <div className="packages-grid">
                            {service.ServicePackages.map((pkg, index) => (
                                <div
                                    key={pkg.id}
                                    className="package-card"
                                    data-aos="fade-up"
                                    data-aos-delay={index * 100}
                                >
                                    {index === 1 && (
                                        <div className="package-badge">Most Popular</div>
                                    )}
                                    <div className="package-header">
                                        <h3 className="package-name">{pkg.title}</h3>
                                        <div className="packages-price">
                                            ₹{parseFloat(pkg.amount).toLocaleString('en-IN')}
                                        </div>
                                        <div className="package-duration">{pkg.description}</div>
                                    </div>
                                    <div className="package-features">
                                        <ul>
                                            {pkg.ServicePackageFeatures.map((feature, featureIndex) => (
                                                <li key={feature.id || featureIndex}>
                                                    <i className="fas fa-check"></i> {feature.feature_name}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="package-actions">
                                        <button
                                            onClick={() => handleSelectPackage(pkg)}
                                            className={index === 1 ? "btn btn-accent" : "btn btn-primary"}
                                            disabled={isSaving}
                                        >
                                            {isSaving ? 'Processing...' : 'Select Package'}
                                        </button>


                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className="cta-section">
                <div className="container">
                    <h2 className="cta-title">Ready to Book Our {service.title} Service?</h2>
                    <p className="cta-text">
                        Let our team help you create an unforgettable experience. Contact us today to discuss your requirements.
                    </p>
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                            onClick={handleOpenModal}
                            className="btn btn-accent"
                            style={{ cursor: 'pointer' }}
                        >
                            Get In Touch
                        </button>
                        <a href="tel:+919289981589" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'white' }}>
                            <i className="fas fa-phone"></i> Call Us Now
                        </a>
                    </div>
                </div>
            </section>

            {/* Appointment Modal */}
            <AppointmentModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                selectedService={service.title}
            />
        </>
    );
};

export default ServiceDetails;