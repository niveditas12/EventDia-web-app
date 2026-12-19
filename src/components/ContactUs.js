import React, { useState, useEffect } from "react";
import { createAllInquiry, getSettings } from "../api/api";
import { getUser } from "../utils/auth";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    userType: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contactInfo, setContactInfo] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState(null);

  // Fetch contact settings from API
  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        setIsLoading(true);
        const response = await getSettings();

        if (response.success && response.settings) {
          const settingsData = response.settings;
          setSettings(settingsData);

          const updatedContactInfo = [
            {
              icon: "fas fa-map-marker-alt",
              title: "Our Office",
              content: settingsData.address
            },
            {
              icon: "fas fa-phone",
              title: "Phone",
              content: settingsData.phone
            },
            {
              icon: "fas fa-envelope",
              title: "Email",
              content: settingsData.email
            },
            {
              icon: "fas fa-clock",
              title: "Business Hours",
              content: "Monday - Saturday: 10am - 6pm<br />Sunday: Closed"
            }
          ];

          setContactInfo(updatedContactInfo);
        }
      } catch (error) {
        console.error("Error fetching contact settings:", error);
        // Fallback to default contact info
        setContactInfo([
          {
            icon: "fas fa-map-marker-alt",
            title: "Our Office",
            content: "Suite No 6, A-110, Majestic Omnia, 3rd Floor, Sector 4, Noida, 201301"
          },
          {
            icon: "fas fa-phone",
            title: "Phone",
            content: "+919289981589"
          },
          {
            icon: "fas fa-envelope",
            title: "Email",
            content: "generalenquiries@eventdia.in"
          },
          {
            icon: "fas fa-clock",
            title: "Business Hours",
            content: "Monday - Saturday: 10am - 7pm<br />Sunday: Closed"
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContactInfo();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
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

      const userData = getUser();
      const userId = userData?.id || 0;

      const inquiryData = {
        user_id: userId,
        full_name: formData.name,
        email: formData.email,
        phone: formData.phone,
        page_type: "Contact-PopUp",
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

  const socialLinks = [
    {
      icon: "fab fa-facebook-f",
      url: "https://www.facebook.com/eventdiaofficial/",
      platform: "Facebook"
    },
    {
      icon: "fab fa-instagram",
      url: "https://www.instagram.com/eventdiaofficial/",
      platform: "Instagram"
    },
    {
      icon: "fab fa-linkedin-in",
      url: "https://www.linkedin.com/company/eventdia/",
      platform: "LinkedIn"
    }
  ];

  const userTypes = [
    { value: "", label: "I am a...", disabled: true },
    { value: "event-manager", label: "Event Manager" },
    { value: "vendor", label: "Vendor" },
    { value: "customer", label: "Customer" }
  ];

  return (
    <section id="contact" className="py-20 bg-white contact-us-section">
      <style>{`
        .contact-us-section a {
          text-decoration: none !important;
        }
        
        .form-input:disabled {
          background-color: #f9fafb;
          cursor: not-allowed;
          opacity: 0.7;
        }

        .skeleton-loader {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
        }

        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
      <div className="container mx-auto px-6">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-light mb-4 playfair">
            GET IN TOUCH
          </h2>
          <div
            className="w-24 h-1 mx-auto mb-6"
            style={{ backgroundColor: "var(--accent-color-1)" }}
          ></div>
        </div>

        <div className="max-w-5xl mx-auto text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-2xl font-light mb-6 playfair">
                CONTACT INFORMATION
              </h3>

              {isLoading ? (
                // Skeleton loader while loading
                <div className="space-y-6">
                  {[1, 2, 3, 4].map((index) => (
                    <div key={index} className="flex items-start">
                      <div className="mt-1 mr-4">
                        <div className="w-4 h-4 skeleton-loader rounded-full"></div>
                      </div>
                      <div className="flex-1">
                        <div className="h-5 w-24 skeleton-loader mb-2"></div>
                        <div className="h-4 w-full skeleton-loader"></div>
                        <div className="h-4 w-3/4 skeleton-loader mt-1"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {contactInfo.map((info, index) => (
                    <div key={index} className="flex items-start">
                      <i
                        className={`${info.icon} mt-1 mr-4`}
                        style={{ color: "var(--accent-color-1)", width: "16px" }}
                      ></i>
                      <div>
                        <h4 className="font-semibold mb-1">{info.title}</h4>
                        <p
                          className="text-gray-600"
                          dangerouslySetInnerHTML={{ __html: info.content }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-10">
                <h4 className="font-semibold mb-4">Follow Us</h4>
                <div className="flex space-x-4">
                  {socialLinks.map((social, index) => (
                    <a
                      key={index}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center transition-colors hover:bg-gray-200"
                      style={{ color: "var(--primary-color)" }}
                      aria-label={`Follow us on ${social.platform}`}
                      title={`Follow us on ${social.platform}`}
                    >
                      <i className={social.icon}></i>
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-light mb-6 playfair">
                JOIN OUR PLATFORM
              </h3>
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name *"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="form-input w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 transition-all"
                    required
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
                    className="form-input w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 transition-all"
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
                    className="form-input w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 transition-all"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <select
                    name="userType"
                    value={formData.userType}
                    onChange={handleInputChange}
                    className="form-input w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 transition-all"
                    required
                    disabled={isSubmitting}
                  >
                    {userTypes.map((type, index) => (
                      <option key={index} value={type.value} disabled={type.disabled}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <textarea
                    name="message"
                    placeholder="Your Message"
                    rows="4"
                    value={formData.message}
                    onChange={handleInputChange}
                    className="form-input w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 transition-all resize-vertical"
                    disabled={isSubmitting}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full px-6 py-3 text-white font-medium rounded transition-colors uppercase tracking-wider text-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: "var(--primary-color)" }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Join Platform'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactUs;