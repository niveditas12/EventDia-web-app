import React, { useState, useMemo } from "react";
import '../../containers/Faqs/Faqs.css';
import { IoCallSharp } from "react-icons/io5";
import { FaArrowDown } from "react-icons/fa6";

const Faqs = () => {
    const [activeCategory, setActiveCategory] = useState("all");
    const [openQuestions, setOpenQuestions] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    const categories = [
        { id: "all", name: "All Questions" },
        { id: "general", name: "General" },
        { id: "vendors", name: "Vendors" },
        { id: "bookings", name: "Bookings" },
        { id: "payments", name: "Payments" },
        { id: "technical", name: "Technical" }
    ];

    const faqData = [
        {
            id: "general",
            title: "General Questions:",
            icon: "fas fa-info-circle",
            questions: [
                {
                    question: "How does Eventdia work?",
                    answer: {
                        text: "Eventdia is a platform that seamlessly connects clients with trusted vendors, ensuring effortless coordination. Whether it's a corporate event, a birthday, or a grand destination wedding, anyone can easily plan and manage any occasion with complete convenience."
                    },
                    index: 0
                },
                {
                    question: "Which cities do you currently serve?",
                    answer: {
                        text: "Currently, our services are available across all regions within the NCR. The platform will steadily expand to reach more cities and broaden its service network."
                    },
                    index: 1
                },
                {
                    question: "Is there a cost to use Eventdia as a customer?",
                    answer: {
                        text: "It is completely free of cost. Explore and find the right vendors for your event with just a few clicks."
                    },
                    index: 2
                }
            ]
        },
        {
            id: "vendors",
            title: "Vendor Questions:",
            icon: "fas fa-handshake",
            questions: [
                {
                    question: "What is the process to join Eventdia as a vendor?",
                    answer: {
                        text: "Registering as a vendor is quick and simple.",
                        bullets: [
                            "Fill the Form: Submit the brand's details, including name, contact number, address, and GST number.",
                            "Confirmation: Our team verifies your information, and once everything is approved, you'll promptly receive your registration details.",
                            "Dashboard Ready to Use: We'll notify you once your vendor profile goes live and becomes visible on our website."
                        ]
                    },
                    index: 3
                },
                {
                    question: "What are the requirements to become a vendor?",
                    answer: {
                        text: "You need to provide:",
                        bullets: [
                            "Business Name",
                            "Preferred Work Location",
                            "Vendor Category",
                            "Email Address",
                            "Business Address",
                            "Website (Optional)",
                            "Instagram or other Social Media links (optional)",
                            "Some categories may have additional specific requirements. Our team will guide you through the process during application."
                        ]
                    },
                    index: 4
                },
                {
                    question: "How Are Vendors Verified on Your Platform?",
                    answer: {
                        text: "To ensure a trusted and reliable marketplace, we follow these verification steps:",
                        bullets: [
                            "Checking all required documents",
                            "Confirming accurate contact details",
                            "Reviewing clear service descriptions",
                            "Ensuring good-quality photos",
                            "Verifying acceptance of terms & conditions",
                            "Verified vendors receive a badge on their profile, giving customers confidence in their professionalism and reliability."
                        ]
                    },
                    index: 5
                }
            ]
        },
        {
            id: "bookings",
            title: "Booking & Reservations:",
            icon: "fas fa-calendar-check",
            questions: [
                {
                    question: "How do I book a vendor through Eventdia?",
                    answer: {
                        text: "Simply browse vendors, review their offerings as per your vision and budget, and send a booking request. Once he/she approves, you can finalise your reservation."
                    },
                    index: 6
                },
                {
                    question: "What is your cancellation policy?",
                    answer: {
                        text: "Cancellation rules vary from vendor to vendor. You can view their detailed cancellation and refund terms on their profile. So, don't forget to review them beforehand."
                    },
                    index: 7
                },
                {
                    question: "Can I modify my booking after confirmation?",
                    answer: {
                        text: "Modifying booking depends on the vendor's policy. Most vendors allow adjustments as long as the dates or services are available."
                    },
                    index: 8
                }
            ]
        },
        {
            id: "payments",
            title: "Payments & Pricing:",
            icon: "fas fa-credit-card",
            questions: [
                {
                    question: "Can I communicate with vendors before making a booking?",
                    answer: {
                        text: "Absolutely! This platform allows you to directly chat with vendors to discuss your requirements and clarify details before confirming your booking."
                    },
                    index: 9
                },
                {
                    question: "When is payment required for bookings?",
                    answer: {
                        text: "Payment details appear once the vendor confirms your booking. However, some vendors may request a partial advance for security purposes."
                    },
                    index: 10
                },
                {
                    question: "Are there any hidden fees or charges?",
                    answer: {
                        text: "No, Eventdia does not charge hidden fees. Every amount is transparently displayed upfront before you finalise the booking."
                    },
                    index: 11
                }
            ]
        },
        {
            id: "technical",
            title: "Technical Support:",
            icon: "fas fa-laptop",
            questions: [
                {
                    question: "I'm unable to access my account.",
                    answer: {
                        text: "Follow basic troubleshooting steps:",
                        bullets: [
                            "Reset your password.",
                            "Clear your browser's cache and cookies.",
                            "Try logging in using another browser or device.",
                            "If the issue persists, contact our support team for immediate assistance."
                        ]
                    },
                    index: 12
                },
                {
                    question: "The website isn't loading correctly. How can I resolve this?",
                    answer: {
                        text: "Steps to Fix Website Loading Problems:",
                        bullets: [
                            "Make sure your internet connection is stable.",
                            "Refresh your browser",
                            "Clear your browser cache and try loading again.",
                            "Switch to another browser or device",
                            "If the issue continues, feel free to contact our support team."
                        ]
                    },
                    index: 13
                },
                {
                    question: "How Can I Edit My Profile Details or Preferences?",
                    answer: {
                        text: "Yes, you can easily update your personal information or preferences. Simply log in, go to the Profile section, make the necessary changes, and remember to save your updates before exiting."
                    },
                    index: 14
                }
            ]
        }
    ];

    const handleCategoryClick = (categoryId) => {
        setActiveCategory(categoryId);
        // Scroll to FAQ section when category is clicked
        document.getElementById('faq').scrollIntoView({ behavior: 'smooth' });
    };

    const handleQuestionClick = (questionIndex) => {
        setOpenQuestions(prev =>
            prev.includes(questionIndex)
                ? prev.filter(item => item !== questionIndex)
                : [...prev, questionIndex]
        );
    };

    const isQuestionOpen = (questionIndex) => {
        return openQuestions.includes(questionIndex);
    };

    // Filter FAQ data based on search query
    const filteredFaqData = useMemo(() => {
        if (!searchQuery.trim()) {
            return faqData;
        }

        const query = searchQuery.toLowerCase().trim();
        return faqData.map(category => ({
            ...category,
            questions: category.questions.filter(item =>
                item.question.toLowerCase().includes(query) ||
                item.answer.text.toLowerCase().includes(query) ||
                (item.answer.bullets && item.answer.bullets.some(bullet =>
                    bullet.toLowerCase().includes(query)
                ))
            )
        })).filter(category => category.questions.length > 0);
    }, [searchQuery]);

    // Get all visible questions for indexing
    const getAllQuestions = () => {
        let allQuestions = [];
        let indexCounter = 0;
        filteredFaqData.forEach(category => {
            category.questions.forEach(q => {
                allQuestions.push({
                    ...q,
                    categoryId: category.id,
                    displayIndex: indexCounter++
                });
            });
        });
        return allQuestions;
    };

    const handleSearch = (e) => {
        setSearchQuery(e.target.value);
        if (e.target.value.trim() !== "") {
            setActiveCategory("all");
        }
    };

    const clearSearch = () => {
        setSearchQuery("");
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
    };

    return (
        <div>
            <section className="page-hero">
                <div className="container">
                    <div className="hero-content">
                        <h1 className="page-title">Frequently Asked Questions</h1>
                        <p className="page-subtitle">
                            Get clear, concise answers to common questions about Eventdia, payments, vendor bookings, and seamless event planning.
                        </p>
                        <a
                            href="#faq"
                            style={{
                                background: "var(--accent-color-1)",
                                color: "white",
                                borderRadius: "30px",
                                padding: "12px 30px",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 500,
                                textDecoration: "none",
                                transition: "all 0.3s ease",
                                padding: "12px 28px",
                                width: "300px",
                            }}
                        >
                            <FaArrowDown style={{ marginRight: "8px" }} /> Browse Questions
                        </a>
                    </div>
                </div>
            </section>

            {/* Search Section */}
            <section className="search-section">
                <div className="container">
                    {/* <div className="search-container">
                        <form className="search-box" onSubmit={handleSearchSubmit}>
                            <input
                                type="text"
                                className="search-inputs"
                                id="faqSearch"
                                placeholder="Search for answers..."
                                value={searchQuery}
                                onChange={handleSearch}
                            />
                            <button type="submit" className="search-btn">
                                <i className="fas fa-search"></i>
                            </button>
                            {searchQuery && (
                                <button
                                    type="button"
                                    className="clear-search-btn"
                                    onClick={clearSearch}
                                    style={{
                                        position: 'absolute',
                                        right: '60px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#999',
                                        cursor: 'pointer',
                                        fontSize: '18px'
                                    }}
                                >
                                </button>
                            )}
                        </form>
                        {searchQuery && (
                            <div className="search-results-info" style={{
                                textAlign: 'center',
                                marginTop: '10px',
                                color: '#666',
                                fontSize: '14px'
                            }}>
                            </div>
                        )}
                    </div> */}
                </div>
            </section>

            <section className="faq-section" id="faq">
                <div className="container">
                    <h2 className="section-title">Common Questions</h2>

                    <div className="faq-categories">
                        {categories.map(category => (
                            <button
                                key={category.id}
                                className={`category-btn ${activeCategory === category.id ? 'active' : ''}`}
                                onClick={() => handleCategoryClick(category.id)}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>

                    {/* Show all filtered categories when search is active */}
                    {searchQuery ? (
                        <>
                            {filteredFaqData.map(category => (
                                <div
                                    key={category.id}
                                    className="faq-category active"
                                    data-category={category.id}
                                >
                                    <div className="category-header">
                                        <div className="category-icon">
                                            <i className={category.icon}></i>
                                        </div>
                                        <h2 className="category-title">{category.title}</h2>
                                    </div>

                                    <div className="faq-grid">
                                        {category.questions.map(item => (
                                            <div className="faq-items" key={item.index}>
                                                <div
                                                    className={`faq-questions ${isQuestionOpen(item.index) ? 'active' : ''}`}
                                                    onClick={() => handleQuestionClick(item.index)}
                                                >
                                                    <div className="question-text">{item.question}</div>
                                                    <div className="faq-toggle">
                                                        <i className={`fas fa-chevron-${isQuestionOpen(item.index) ? 'up' : 'down'}`}></i>
                                                    </div>
                                                </div>
                                                <div className={`faq-answer ${isQuestionOpen(item.index) ? 'active' : ''}`}>
                                                    <div className="answer-content">
                                                        {/* Normal text */}
                                                        {item.answer.text && (
                                                            <div className="answer-text">
                                                                {item.answer.text}
                                                            </div>
                                                        )}

                                                        {/* Bullet points */}
                                                        {item.answer.bullets && (
                                                            <div className="answer-bullets">
                                                                {item.answer.bullets.map((point, i) => (
                                                                    <div key={i} className="bullet-point">
                                                                        {point}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                            {filteredFaqData.length === 0 && (
                                <div className="no-results" style={{
                                    textAlign: 'center',
                                    padding: '50px 20px',
                                    color: '#666'
                                }}>
                                    <i className="fas fa-search" style={{ fontSize: '48px', marginBottom: '20px', opacity: 0.5 }}></i>
                                    <h3>No results found</h3>
                                    <p>Try different keywords or browse the categories above</p>
                                </div>
                            )}
                        </>
                    ) : (
                        // Original category-based display when no search
                        <>
                            {/* General Questions */}
                            <div className={`faq-category ${activeCategory === 'all' || activeCategory === 'general' ? 'active' : 'hidden'}`} data-category="general">
                                <div className="category-header">
                                    <div className="category-icon">
                                        <i className="fas fa-info-circle"></i>
                                    </div>
                                    <h2 className="category-title">General Questions:</h2>
                                </div>
                                <div className="faq-grid">
                                    {faqData[0].questions.map((item, idx) => (
                                        <div className="faq-items" key={idx}>
                                            <div
                                                className={`faq-questions ${isQuestionOpen(item.index) ? 'active' : ''}`}
                                                onClick={() => handleQuestionClick(item.index)}
                                            >
                                                <div className="question-text">{item.question}</div>
                                                <div className="faq-toggle">
                                                    <i className={`fas fa-chevron-${isQuestionOpen(item.index) ? 'up' : 'down'}`}></i>
                                                </div>
                                            </div>
                                            <div className={`faq-answer ${isQuestionOpen(item.index) ? 'active' : ''}`}>
                                                <div className="answer-content">
                                                    {/* Normal text */}
                                                    {item.answer.text && (
                                                        <div className="answer-text">
                                                            {item.answer.text}
                                                        </div>
                                                    )}

                                                    {/* Bullet points */}
                                                    {item.answer.bullets && (
                                                        <div className="answer-bullets">
                                                            {item.answer.bullets.map((point, i) => (
                                                                <div key={i} className="bullet-point">
                                                                    {point}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Vendor Questions */}
                            <div className={`faq-category ${activeCategory === 'all' || activeCategory === 'vendors' ? 'active' : 'hidden'}`} data-category="vendors">
                                <div className="category-header">
                                    <div className="category-icon">
                                        <i className="fas fa-handshake"></i>
                                    </div>
                                    <h2 className="category-title">Vendor Questions:</h2>
                                </div>
                                <div className="faq-grid">
                                    {faqData[1].questions.map((item, idx) => (
                                        <div className="faq-items" key={idx}>
                                            <div
                                                className={`faq-questions ${isQuestionOpen(item.index) ? 'active' : ''}`}
                                                onClick={() => handleQuestionClick(item.index)}
                                            >
                                                <div className="question-text">{item.question}</div>
                                                <div className="faq-toggle">
                                                    <i className={`fas fa-chevron-${isQuestionOpen(item.index) ? 'up' : 'down'}`}></i>
                                                </div>
                                            </div>
                                            <div className={`faq-answer ${isQuestionOpen(item.index) ? 'active' : ''}`}>
                                                <div className="answer-content">
                                                    {/* Normal text */}
                                                    {item.answer.text && (
                                                        <div className="answer-text">
                                                            {item.answer.text}
                                                        </div>
                                                    )}

                                                    {/* Bullet points */}
                                                    {item.answer.bullets && (
                                                        <div className="answer-bullets">
                                                            {item.answer.bullets.map((point, i) => (
                                                                <div key={i} className="bullet-point">
                                                                    {point}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Bookings Questions */}
                            <div className={`faq-category ${activeCategory === 'all' || activeCategory === 'bookings' ? 'active' : 'hidden'}`} data-category="bookings">
                                <div className="category-header">
                                    <div className="category-icon">
                                        <i className="fas fa-calendar-check"></i>
                                    </div>
                                    <h2 className="category-title">Booking & Reservations:</h2>
                                </div>
                                <div className="faq-grid">
                                    {faqData[2].questions.map((item, idx) => (
                                        <div className="faq-items" key={idx}>
                                            <div
                                                className={`faq-questions ${isQuestionOpen(item.index) ? 'active' : ''}`}
                                                onClick={() => handleQuestionClick(item.index)}
                                            >
                                                <div className="question-text">{item.question}</div>
                                                <div className="faq-toggle">
                                                    <i className={`fas fa-chevron-${isQuestionOpen(item.index) ? 'up' : 'down'}`}></i>
                                                </div>
                                            </div>
                                            <div className={`faq-answer ${isQuestionOpen(item.index) ? 'active' : ''}`}>
                                                <div className="answer-content">
                                                    {/* Normal text */}
                                                    {item.answer.text && (
                                                        <div className="answer-text">
                                                            {item.answer.text}
                                                        </div>
                                                    )}

                                                    {/* Bullet points */}
                                                    {item.answer.bullets && (
                                                        <div className="answer-bullets">
                                                            {item.answer.bullets.map((point, i) => (
                                                                <div key={i} className="bullet-point">
                                                                    {point}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Payments Questions */}
                            <div className={`faq-category ${activeCategory === 'all' || activeCategory === 'payments' ? 'active' : 'hidden'}`} data-category="payments">
                                <div className="category-header">
                                    <div className="category-icon">
                                        <i className="fas fa-credit-card"></i>
                                    </div>
                                    <h2 className="category-title">Payments & Pricing:</h2>
                                </div>
                                <div className="faq-grid">
                                    {faqData[3].questions.map((item, idx) => (
                                        <div className="faq-items" key={idx}>
                                            <div
                                                className={`faq-questions ${isQuestionOpen(item.index) ? 'active' : ''}`}
                                                onClick={() => handleQuestionClick(item.index)}
                                            >
                                                <div className="question-text">{item.question}</div>
                                                <div className="faq-toggle">
                                                    <i className={`fas fa-chevron-${isQuestionOpen(item.index) ? 'up' : 'down'}`}></i>
                                                </div>
                                            </div>
                                            <div className={`faq-answer ${isQuestionOpen(item.index) ? 'active' : ''}`}>
                                                <div className="answer-content">
                                                    {/* Normal text */}
                                                    {item.answer.text && (
                                                        <div className="answer-text">
                                                            {item.answer.text}
                                                        </div>
                                                    )}

                                                    {/* Bullet points */}
                                                    {item.answer.bullets && (
                                                        <div className="answer-bullets">
                                                            {item.answer.bullets.map((point, i) => (
                                                                <div key={i} className="bullet-point">
                                                                    {point}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Technical Questions */}
                            <div className={`faq-category ${activeCategory === 'all' || activeCategory === 'technical' ? 'active' : 'hidden'}`} data-category="technical">
                                <div className="category-header">
                                    <div className="category-icon">
                                        <i className="fas fa-laptop"></i>
                                    </div>
                                    <h2 className="category-title">Technical Support:</h2>
                                </div>
                                <div className="faq-grid">
                                    {faqData[4].questions.map((item, idx) => (
                                        <div className="faq-items" key={idx}>
                                            <div
                                                className={`faq-questions ${isQuestionOpen(item.index) ? 'active' : ''}`}
                                                onClick={() => handleQuestionClick(item.index)}
                                            >
                                                <div className="question-text">{item.question}</div>
                                                <div className="faq-toggle">
                                                    <i className={`fas fa-chevron-${isQuestionOpen(item.index) ? 'up' : 'down'}`}></i>
                                                </div>
                                            </div>
                                            <div className={`faq-answer ${isQuestionOpen(item.index) ? 'active' : ''}`}>
                                                <div className="answer-content">
                                                    {/* Normal text */}
                                                    {item.answer.text && (
                                                        <div className="answer-text">
                                                            {item.answer.text}
                                                        </div>
                                                    )}

                                                    {/* Bullet points */}
                                                    {item.answer.bullets && (
                                                        <div className="answer-bullets">
                                                            {item.answer.bullets.map((point, i) => (
                                                                <div key={i} className="bullet-point">
                                                                    {point}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </section>

            <section className="contact-cta" style={{ textAlign: "center", padding: "40px 0" }}>
                <div className="container">
                    <h2 className="cta-title">Still Have Questions?</h2>
                    <p className="cta-text">
                        Our helpdesk team is always available to assist you with any future queries or concerns.
                    </p>
                    <div style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginTop: "20px",
                    }}>
                        <a
                            href="/contact-us"
                            className="btn-contact"
                            style={{
                                background: "white",
                                color: "var(--primary-color)",
                                borderRadius: "30px",
                                padding: "15px 28px",
                                width: "180px",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 500,
                                fontSize: "15px",
                                textDecoration: "none",
                                transition: "all 0.3s ease",
                                whiteSpace: "nowrap",
                                cursor: "pointer",
                            }}
                        >
                            Contact Support
                        </a>
                        <a
                            href="tel:+919289981589"
                            className="btn-call"
                            style={{
                                background: "rgba(255,255,255,0.1)",
                                color: "white",
                                border: "1px solid white",
                                borderRadius: "30px",
                                padding: "15px 28px",
                                width: "180px",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 500,
                                fontSize: "15px",
                                textDecoration: "none",
                                transition: "all 0.3s ease",
                                whiteSpace: "nowrap",
                            }}
                        >
                            <IoCallSharp style={{ marginRight: "6px" }} />
                            Call Now
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Faqs;