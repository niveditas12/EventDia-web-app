import React, { useState, useEffect } from "react";
import { getAllTestimonials } from "../api/api";

const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const stripHtmlTags = (html) => {
    if (!html) return '';
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    const text = tempDiv.textContent || tempDiv.innerText || '';
    return text.trim();
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <i
        key={index}
        className={`fas fa-star ${index < rating ? 'text-yellow-400' : 'text-gray-300'}`}
      ></i>
    ));
  };

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        const response = await getAllTestimonials();

        if (response.success && response.data && response.data.items) {
          const transformedTestimonials = response.data.items.map(testimonial => ({
            id: testimonial.id,
            quote: stripHtmlTags(testimonial.description),
            name: testimonial.title,
            position: testimonial.designation,
            avatar: testimonial.image,
            rating: 5
          }));

          setTestimonials(transformedTestimonials);
        } else {
          throw new Error('Failed to fetch testimonials');
        }
      } catch (err) {
        console.error('Error fetching testimonials:', err);
        setError('Failed to load testimonials. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  if (loading) {
    return (
      <section className="bg-purple-100 testimonials-section py-10">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-xl-7 col-lg-8">
              <div className="section-title text-center">
                <h2 className="top-reveal">Client Testimonials </h2>
                <p className="top-reveal">
                  Here's what our users have to say about our exceptional event planning services.</p>
              </div>
            </div>
          </div>

          <div className="row mt-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="col-lg-4 col-md-6 mb-4 bottom-reveal">
                <div className="testimonial-card text-left animate-pulse">
                  <div className="h-6 bg-gray-300 rounded w-16 mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded w-24 mb-4"></div>
                  <div className="h-20 bg-gray-300 rounded mb-4"></div>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gray-300 rounded-full mr-3"></div>
                    <div>
                      <div className="h-4 bg-gray-300 rounded w-24 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-20"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-purple-100 testimonials-section py-10">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-xl-7 col-lg-8">
              <div className="section-title text-center">
                <h2 className="top-reveal">Client Testimonials</h2>
              </div>
            </div>
          </div>
          <div className="text-center py-8">
            <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-purple-100 testimonials-section py-10">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-7 col-lg-8">
            <div className="section-title text-center">
              <h2 className="top-reveal">Client Testimonials </h2>
              <p className="top-reveal">
                Here's what our users have to say about our exceptional event planning services.
              </p>
            </div>
          </div>
        </div>

        <div className="row mt-5">
          {testimonials.length > 0 ? (
            testimonials.map((testimonial, index) => (
              <div key={testimonial.id} className="col-lg-4 col-md-6 mb-4 bottom-reveal">
                <div className="testimonial-card text-left">
                  <i className="fas fa-quote-left quote-icon"></i>
                  <div className="testimonial-rating">
                    {renderStars(testimonial.rating)}
                  </div>
                  <p className="testimonial-text">
                    {testimonial.quote}
                  </p>
                  <div className="client-info">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="client-avatar"
                      onError={(e) => {
                        e.target.src = `https://randomuser.me/api/portraits/${testimonial.designation?.toLowerCase().includes('women') ? 'women' : 'men'}/${testimonial.id + 20}.jpg`;
                      }}
                    />
                    <div className="client-details">
                      <h4>{testimonial.name}</h4>
                      <p>{testimonial.position}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-8">
              <i className="fas fa-comments text-gray-400 text-4xl mb-4"></i>
              <p className="text-gray-500">No testimonials available yet.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;