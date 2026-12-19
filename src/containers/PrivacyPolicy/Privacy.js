import React, { useState, useEffect, useRef } from "react";
import '../../containers/PrivacyPolicy/Privacy.css';
import { getSettings } from '../../api/api';

const Privacy = () => {
    const [activeSection, setActiveSection] = useState("privacy-policy");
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

    // Smooth scroll function WITHOUT URL hash change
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
            const sections = [
                "privacy-policy",
                "terms-of-use",
                "vendor-agreement",
                "user-data-privacy"
            ];

            const scrollPosition = window.scrollY + 150;

            for (let i = sections.length - 1; i >= 0; i--) {
                const section = sectionRefs.current[sections[i]];
                if (section && section.offsetTop <= scrollPosition) {
                    setActiveSection(sections[i]);
                    break;
                }
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Function to set ref for each section
    const setSectionRef = (sectionId, element) => {
        if (element) {
            sectionRefs.current[sectionId] = element;
        }
    };

    // Parse user agreements JSON
    const getUserAgreements = () => {
        if (!settings?.user_agreements) return [];
        try {
            return JSON.parse(settings.user_agreements);
        } catch (error) {
            console.error("Error parsing user agreements:", error);
            return [];
        }
    };

    // Generate navigation items based on available data
    const getNavItems = () => {
        const items = [];

        if (settings?.privacy_policies?.length > 0) {
            items.push({ id: "privacy-policy", label: "Privacy Policy" });
        }

        if (settings?.terms_conditions?.length > 0) {
            items.push({ id: "terms-of-use", label: "Terms of Use" });
        }

        const userAgreements = getUserAgreements();
        if (userAgreements.length > 0) {
            items.push({ id: "vendor-agreement", label: "Vendor Agreement" });
        }
        if (settings?.userPolicy && settings.userPolicy.length > 0) {
            items.push({ id: "user-data-privacy", label: "User Data Privacy Policy" });
        }
        return items;
    };

    // Add custom CSS for bullet styling
    const customBulletStyles = `
        .policy-section ul {
            margin: 15px 0;
            padding-left: 25px;
        }
        
        .policy-section ul li {
            margin-bottom: 10px;
            line-height: 1.6;
            position: relative;
        }
        
        .policy-section ul li:before {
            content: "•";
            color: var(--primary-color, #7c3aed);
            font-weight: bold;
            display: inline-block;
            width: 1em;
            margin-left: -1em;
            position: absolute;
            left: 0;
        }
        
        .policy-section h4 {
            margin-top: 15px;
            margin-bottom: 10px;
            color: #333;
            font-size: 1.1em;
        }
        
        .policy-section h3 {
            color: #222;
            margin-top: 30px;
            margin-bottom: 15px;
            padding-bottom: 5px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .policy-section p {
            margin-bottom: 15px;
            line-height: 1.6;
        }
        
        .policy-section > div {
            margin-bottom: 40px;
        }
    `;

    // Render privacy policy sections from API
    const renderPrivacyPolicy = () => {
        if (isLoading) {
            return <p>Loading privacy policy...</p>;
        }

        if (!settings?.privacy_policies || settings.privacy_policies.length === 0) {
            return null;
        }

        return (
            <div className="policy-section">
                {settings.privacy_policies.map((section, index) => (
                    <div key={index}>
                        {section.type === 'intro' ? (
                            <div dangerouslySetInnerHTML={{ __html: section.description }} />
                        ) : section.type === 'section' ? (
                            <div>
                                <h3>{section.section}. {section.title}</h3>
                                <div dangerouslySetInnerHTML={{ __html: section.description }} />
                            </div>
                        ) : null}
                    </div>
                ))}
            </div>
        );
    };

    // Render terms of service sections from API
    const renderTermsOfUse = () => {
        if (isLoading) {
            return <p>Loading terms of use...</p>;
        }

        if (!settings?.terms_conditions || settings.terms_conditions.length === 0) {
            return null;
        }

        return (
            <div className="policy-section">
                {settings.terms_conditions.map((section, index) => (
                    <div key={index}>
                        {section.type === 'intro' ? (
                            <div dangerouslySetInnerHTML={{ __html: section.description }} />
                        ) : section.type === 'section' ? (
                            <div>
                                <h3>{section.section}. {section.title}</h3>
                                <div dangerouslySetInnerHTML={{ __html: section.description }} />
                            </div>
                        ) : section.type === 'disclaimer' ? (
                            <div>
                                <h3>{section.section}. {section.title}</h3>
                                <div dangerouslySetInnerHTML={{ __html: section.description }} />
                            </div>
                        ) : null}
                    </div>
                ))}
            </div>
        );
    };

    // Render vendor agreement sections from API
    const renderVendorAgreement = () => {
        if (isLoading) {
            return <p></p>;
        }

        const userAgreements = getUserAgreements();
        if (userAgreements.length === 0) {
            return null;
        }

        return (
            <div className="policy-section">
                {userAgreements.map((section, index) => (
                    <div key={index}>
                        {section.type === 'intro' ? (
                            <div dangerouslySetInnerHTML={{ __html: section.description }} />
                        ) : section.type === 'notice' ? (
                            <div>
                                <h3>{section.title}</h3>
                                <div dangerouslySetInnerHTML={{ __html: section.description }} />
                            </div>
                        ) : section.type === 'section' ? (
                            <div>
                                <h3>{section.section}. {section.title}</h3>
                                <div dangerouslySetInnerHTML={{ __html: section.description }} />
                            </div>
                        ) : null}
                    </div>
                ))}
            </div>
        );
    };

    // Render User Data Privacy Policy from userPolicy array
    const renderUserDataPrivacy = () => {
        if (isLoading) {
            return <p>Loading user data privacy policy...</p>;
        }

        if (!settings?.userPolicy || settings.userPolicy.length === 0) {
            return null;
        }

        return (
            <div className="policy-section">
                {settings.userPolicy.map((section, index) => (
                    <div key={index}>
                        <h3>{section.title}</h3>
                        <div dangerouslySetInnerHTML={{ __html: section.content }} />
                    </div>
                ))}
            </div>
        );
    };

    const navItems = getNavItems();

    return (
        <div>
            <style>{customBulletStyles}</style>
            <section className="section" style={{ backgroundColor: "#f9fafb", textAlign: "left" }}>
                <div className="container">
                    <div className="section-header">
                        <h2>Our Policies</h2>
                        <p>Please review our policies to understand how we protect your information and govern the use of our services.</p>
                    </div>

                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <p>Loading policies...</p>
                        </div>
                    ) : navItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <p>No policies available at the moment.</p>
                        </div>
                    ) : (
                        <div className="policies-container">
                            {/* Policies Navigation */}
                            <div className="policies-nav">
                                <h3>Quick Navigation</h3>
                                <ul>
                                    {navItems.map((item) => (
                                        <li key={item.id}>
                                            <button
                                                className={`privacy-nav-link ${activeSection === item.id ? 'active' : ''}`}
                                                onClick={(e) => scrollToSection(item.id, e)}
                                                aria-label={`Scroll to ${item.label}`}
                                            >
                                                {item.label}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Policies Content */}
                            <div className="policies-content">
                                <div className="last-updated">
                                    <strong>Last Updated:</strong> {settings?.updatedAt ?
                                        new Date(settings.updatedAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        }) : 'Recently'
                                    }
                                </div>

                                {/* Privacy Policy */}
                                {settings?.privacy_policies?.length > 0 && (
                                    <div
                                        id="privacy-policy"
                                        ref={(el) => setSectionRef("privacy-policy", el)}
                                    >
                                        {renderPrivacyPolicy()}
                                    </div>
                                )}

                                {/* Terms of Use */}
                                {settings?.terms_conditions?.length > 0 && (
                                    <div
                                        id="terms-of-use"
                                        ref={(el) => setSectionRef("terms-of-use", el)}
                                        className="policy-section"
                                    >
                                        {renderTermsOfUse()}
                                    </div>
                                )}



                                {/* Vendor Agreement */}
                                {getUserAgreements().length > 0 && (
                                    <div
                                        id="vendor-agreement"
                                        ref={(el) => setSectionRef("vendor-agreement", el)}
                                        className="policy-section"
                                    >
                                        {renderVendorAgreement()}
                                    </div>
                                )}
                                {/* User Data Privacy Policy */}
                                {settings?.userPolicy && settings.userPolicy.length > 0 && (
                                    <div
                                        id="user-data-privacy"
                                        ref={(el) => setSectionRef("user-data-privacy", el)}
                                        className="policy-section"
                                    >
                                        {renderUserDataPrivacy()}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Privacy;