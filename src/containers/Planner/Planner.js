import React, { useRef } from "react";
import '../../containers/Planner/Planner.css';
import EventPlanningForm from "../../components/EventPlanningForm";
import TestimonialsSection from "../../components/Testimonial";
import { useNavigate } from "react-router-dom";
import plannerImage from "../../assets/images/img/planner.webp";

const Planner = () => {
    const navigate = useNavigate();
    const eventPlanningFormRef = useRef(null);

    const handleNavigateToContact = () => {
        navigate('/contact-us');
    };

    const handleScrollToEventForm = () => {
        if (eventPlanningFormRef.current) {
            eventPlanningFormRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    };

    return (
        <div>
            <section className="event-planning-hero">
                <div className="container">
                    <div className="hero-content">
                        <h1 className="hero-title">Plan your Event with Ease</h1>
                        <p className="hero-subtitle">
                            Planning an event shouldn’t be a nerve-wracking task for you. This is where Eventdia steps in to make it effortless. All you need to do is enter your vendor requirement list and get access to verified vendors that will bring your dream event to life.
                        </p>
                        <div className="hero-actions">
                            <button
                                onClick={handleScrollToEventForm}
                                className="btn btn-accent"
                            >
                                <i className="fas fa-calendar-plus"></i> Plan Your Event
                            </button>

                            <button
                                onClick={handleNavigateToContact}
                                className="btn btn-outline"
                                style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'white' }}
                            >
                                <i className="fas fa-phone"></i> Get In Touch
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="introduction">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: "center" }}>
                        Trusted Partner in Event Planning
                    </h2>
                    <p className="section-intro">
                        Find the right vendors. Compare options. Book with confidence.<br />
                        Whether you are organising a wedding, a corporate party, a birthday celebration, or any special occasion, we ensure your event flows smoothly and joyfully from start to finish.

                    </p>

                    <div className="intro-content">
                        <div className="intro-text" data-aos="fade-right">
                            <h3>Get Verified Professionals</h3>
                            <p>Are you struggling to get the right team of professionals to execute your event planning? Of course, organising a flawless event requires an experienced team of caterers, venue owners, decorators, and other skilled professionals. However, identifying verified and reliable service providers is the biggest challenge. But, no longer now.
                            </p>
                            <p>Eventdia presents a curated list of verified professionals who meet your exact event requirements. From planning to execution, our platform ensures a better comparison, selection, and booking of trusted vendors with a few simple steps. So, get ready to craft your event seamlessly without hassles now.
                            </p>
                        </div>
                        <div className="intro-image" data-aos="fade-left">

                            <img
                                src={plannerImage}
                                alt="plannerimage"
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div ref={eventPlanningFormRef}>
                <EventPlanningForm />
            </div>

            <section className="why-choose-us">
                <div className="container">
                    <h2 className="section-title" style={{ textAlign: "center" }}>Why Choose Event Planning Services on Eventdia</h2>
                    <p className="section-intro">
                        Event planning services stand out for their attention to detail, creativity, and commitment to outstanding events.
                    </p>

                    <div className="features-grid">
                        {/* Feature 1 */}
                        <div className="feature-card" data-aos="fade-up">
                            <div className="feature-icon">
                                <i className="fas fa-users"></i>
                            </div>
                            <h3 className="feature-title">Experienced Vendors</h3>
                            <p className="feature-description">Experienced vendors manage every event detail with professionalism, ensuring smooth coordination and exceptional creativity throughout. </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="feature-card" data-aos="fade-up" data-aos-delay="100">
                            <div className="feature-icon">
                                <i className="fas fa-lightbulb"></i>
                            </div>
                            <h3 className="feature-title">Verified Vendors</h3>
                            <p className="feature-description">Verified vendors you can trust, offering dependable service quality and reliability to ensure your event runs smoothly every time.</p>
                        </div>

                        {/* Feature 3 */}
                        <div className="feature-card" data-aos="fade-up" data-aos-delay="200">
                            <div className="feature-icon">
                                <i className="fas fa-handshake"></i>
                            </div>
                            <h3 className="feature-title">Budget-Friendly</h3>
                            <p className="feature-description"> Budget-friendly options providing maximum value, transparent pricing, and quality services without compromising your overall event experience at all.
                            </p>
                        </div>

                        {/* Feature 4 */}
                        <div className="feature-card" data-aos="fade-up" data-aos-delay="300">
                            <div className="feature-icon">
                                <i className="fas fa-dollar-sign"></i>
                            </div>
                            <h3 className="feature-title">Clear Process</h3>
                            <p className="feature-description"> A seamless process where customers select preferred vendors, and vendors promptly connect to assist them with their event requirements.</p>
                        </div>
                    </div>
                </div>
            </section>
            <TestimonialsSection />
        </div>
    );
};

export default Planner;