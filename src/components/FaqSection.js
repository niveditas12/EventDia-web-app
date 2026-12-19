import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import event2 from "../assets/images/img/faqfinal.webp";
import { getAllFaqs } from "../api/api";

const FAQSection = () => {
  const [activeAccordion, setActiveAccordion] = useState(null);
  const [faqData, setFaqData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const toggleAccordion = (id) => {
    setActiveAccordion(activeAccordion === id ? null : id);
  };

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        setLoading(true);
        const response = await getAllFaqs();

        if (response.success && response.data && response.data.items) {
          const transformedFaqs = response.data.items.map((faq, index) => ({
            id: `faq${faq.id}`,
            question: faq.title,
            answer: faq.description,
            isFirst: index === 0
          }));

          setFaqData(transformedFaqs);
          if (transformedFaqs.length > 0) {
            setActiveAccordion(transformedFaqs[0].id);
          }
        } else {
          throw new Error('Failed to fetch FAQs');
        }
      } catch (err) {
        console.error('Error fetching FAQs:', err);
        setError('Failed to load FAQs. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchFaqs();
  }, []);

  if (loading) {
    return (
      <section className="faq-section py-10">
        <div className="container">
          <div className="row row-gap-5">
            <div className="col-lg-6 text-left">
              <div className="section-title">
                <h6 className="text--base left-reveal">Faq's</h6>
                <h2 className="left-reveal">Frequently Asked Questions</h2>
                <p className="left-reveal">
                  Whether you are an event vendor looking to increase visibility and receive genuine enquiries, or a customer planning an event and seeking trusted services, Eventdia brings both together on one platform. If you have any questions, queries, or need clarification about how the platform works and the services it delivers, this FAQ section is here to guide you and help you get started with confidence.
                </p>
                <p className="left-reveal">Discover answers to common questions about our process, services, and the art of creating purposeful and beautifully crafted collaborations.
                </p>
              </div>
              <div className="pt-5 left-reveal">
                <div className="bg-gray-300 h-64 w-full rounded animate-pulse"></div>
              </div>
            </div>

            <div className="col-lg-6 align-self-top text-left">
              <div className="accordion custom--accordion">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="accordion-item bottom-reveal animate-pulse">
                    <div className="accordion-header">
                      <div className="h-6 bg-gray-300 rounded w-full mb-2"></div>
                    </div>
                    <div className="accordion-body">
                      <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="faq-section py-10">
        <div className="container">
          <div className="row row-gap-5">
            <div className="col-lg-6 text-left">
              <div className="section-title">
                <h6 className="text--base left-reveal">Faq's</h6>
                <h2 className="left-reveal">Frequently Asked Questions</h2>
              </div>
            </div>
          </div>
          <div className="text-center py-8">
            <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
            <p className="text-red-600">{error}</p>
            <Link
              to="/contact-us"
              className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm mt-4"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="faq-section py-10">
      <div className="container">
        <div className="row row-gap-5">
          <div className="col-lg-6 text-left">
            <div className="section-title">
              <h6 className="text--base left-reveal">Faq's</h6>
              <h2 className="left-reveal">Frequently Asked Questions</h2>
              <p className="left-reveal">
                Whether you are an event vendor looking to increase visibility and receive genuine enquiries, or a customer planning an event and seeking trusted services, Eventdia brings both together on one platform. If you have any questions, queries, or need clarification about how the platform works and the services it delivers, this FAQ section is here to guide you and help you get started with confidence.
              </p>
              <p className="left-reveal">Discover answers to common questions about our process, services, and the art of creating purposeful and beautifully crafted collaborations.
              </p>
            </div>
            <div className="left-reveal">
              <img src={event2} alt="faq" className="faq-img w-100" loading="lazy"
                decoding="async" />
            </div>
          </div>

          <div className="col-lg-6 align-self-top text-left">
            {faqData.length > 0 ? (
              <div className="accordion custom--accordion" id="faqExample">
                {faqData.map((faq) => (
                  <div key={faq.id} className="accordion-item bottom-reveal">
                    <h2 className="accordion-header">
                      <button
                        className={`accordion-button ${activeAccordion === faq.id ? '' : 'collapsed'}`}
                        type="button"
                        onClick={() => toggleAccordion(faq.id)}
                        aria-expanded={activeAccordion === faq.id}
                        aria-controls={faq.id}
                      >
                        {faq.question}
                      </button>
                    </h2>
                    <div
                      id={faq.id}
                      className={`accordion-collapse collapse ${activeAccordion === faq.id ? 'show' : ''}`}
                    >
                      <div className="accordion-body">
                        {faq.answer.startsWith('<') ? (
                          <div dangerouslySetInnerHTML={{ __html: faq.answer }} />
                        ) : (
                          <p>{faq.answer}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <i className="fas fa-question-circle text-gray-400 text-4xl mb-4"></i>
                <h3 className="text-gray-600">No FAQs Available</h3>
                <p className="text-gray-500">Check back later for frequently asked questions.</p>
                <Link
                  to="/contact-us"
                  className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm mt-4"
                >
                  Contact Us
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="mb-6">Still have questions? We're here to help!</p>
          <Link
            to="/contact-us"
            className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;