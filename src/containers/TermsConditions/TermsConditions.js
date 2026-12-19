import React, { useState, useEffect, useRef } from "react";
import '../../containers/TermsConditions/TermsConditions.css';
import { getSettings } from '../../api/api';

const TermsConditions = () => {
    const [activeSection, setActiveSection] = useState("intro");
    const [settings, setSettings] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const sectionRefs = useRef({});
    
    // Fetch settings from API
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

    const getNavItems = () => {
        if (!settings?.terms_conditions) return [];
        
        const items = [];
        settings.terms_conditions.forEach((section, index) => {
            if (section.type === 'section' || section.type === 'disclaimer') {
                items.push({
                    id: `section-${section.section}`,
                    label: `${section.section}. ${section.title}`
                });
            }
        });
        return items;
    };

    const scrollToSection = (sectionId, event) => {
        event.preventDefault();
        const element = sectionRefs.current[sectionId];
        if (element) {
            const offset = 100;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth"
            });
            
            setActiveSection(sectionId);
        }
    };

    // Handle scroll to update active section
    useEffect(() => {
        const handleScroll = () => {
            const navItems = getNavItems();
            const scrollPosition = window.scrollY + 150;

            for (let i = navItems.length - 1; i >= 0; i--) {
                const section = sectionRefs.current[navItems[i].id];
                if (section && section.offsetTop <= scrollPosition) {
                    setActiveSection(navItems[i].id);
                    break;
                }
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [settings]);

    const setSectionRef = (sectionId, element) => {
        if (element) {
            sectionRefs.current[sectionId] = element;
        }
    };

    // Add custom CSS for bullet styling
    const customBulletStyles = `
        .terms-section-content ul {
            margin: 15px 0;
            padding-left: 25px;
        }
        
        .terms-section-content ul li {
            margin-bottom: 10px;
            line-height: 1.6;
            position: relative;
        }
        
        .terms-section-content ul li:before {
            content: "•";
            color: var(--primary-color, #7c3aed);
            font-weight: bold;
            display: inline-block;
            width: 1em;
            margin-left: -1em;
            position: absolute;
            left: 0;
        }
        
        .terms-section-content h3 {
            margin-top: 25px;
            margin-bottom: 15px;
            color: #333;
            font-size: 1.3em;
        }
        
        .terms-section-content h2 {
            color: #222;
            margin-top: 40px;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .terms-section-content p {
            margin-bottom: 15px;
            line-height: 1.6;
        }
        
        .terms-section-content > div {
            margin-bottom: 40px;
        }
        
        .terms-section-content strong {
            color: #333;
        }
    `;

    // Render terms content from API
    const renderTermsContent = () => {
        if (isLoading) {
            return (
                <div className="terms-content">
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <p>Loading terms and conditions...</p>
                    </div>
                </div>
            );
        }

        if (!settings?.terms_conditions || settings.terms_conditions.length === 0) {
            return (
                <div className="terms-content">
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <p>Terms and conditions content will be available soon.</p>
                    </div>
                </div>
            );
        }

        return (
            <div className="terms-content">
                <div className="terms-last-updated">
                    <strong>Last Updated:</strong> {settings?.updatedAt ? 
                        new Date(settings.updatedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        }) : 'Recently'
                    }
                </div>

                {settings.terms_conditions.map((section, index) => {
                    if (section.type === 'intro') {
                        return (
                            <div 
                                key={index}
                                className="terms-intro"
                                dangerouslySetInnerHTML={{ __html: section.description }}
                            />
                        );
                    } else if (section.type === 'section' || section.type === 'disclaimer') {
                        return (
                            <div 
                                key={index}
                                id={`section-${section.section}`}
                                ref={(el) => setSectionRef(`section-${section.section}`, el)}
                                className="terms-section-content"
                            >
                                <h2>{section.section}. {section.title}</h2>
                                <div dangerouslySetInnerHTML={{ __html: section.description }} />
                            </div>
                        );
                    }
                    return null;
                })}

                {/* Contact Information */}
                <div className="terms-contact">
                    <h3>Contact Us</h3>
                    <p>If you have any questions about these Terms, please contact us at:</p>
                    <p><strong>Email:</strong> {settings?.email }</p>
                    <p><strong>Address:</strong> {settings?.address }</p>
                </div>
            </div>
        );
    };

    const navItems = getNavItems();

    return (
        <div>
            <style>{customBulletStyles}</style>
            <section className="terms-section" style={{ backgroundColor: "#f9fafb", textAlign: "left" }}>
                <div className="container">
                    <div className="terms-header">
                        <h2>Terms & Conditions</h2>
                        <p>Please read these terms carefully before using Eventdia services. Your access to and use of our services is conditioned on your acceptance of these terms.</p>
                    </div>

                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <p>Loading terms and conditions...</p>
                        </div>
                    ) : !settings?.terms_conditions || settings.terms_conditions.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <p>Terms and conditions content will be available soon.</p>
                        </div>
                    ) : (
                        <div className="terms-container">
                            {/* Terms Navigation */}
                            {navItems.length > 0 && (
                                <div className="terms-nav">
                                    <h3>Quick Navigation</h3>
                                    <ul>
                                        {navItems.map((item) => (
                                            <li key={item.id}>
                                                <button 
                                                    className={`terms-nav-link ${activeSection === item.id ? 'terms-active' : ''}`}
                                                    onClick={(e) => scrollToSection(item.id, e)}
                                                    aria-label={`Scroll to ${item.label}`}
                                                >
                                                    {item.label}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Terms Content */}
                            {renderTermsContent()}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default TermsConditions;