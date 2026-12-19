import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import eventdiaLogoWhite from "../assets/images/img/eventdiaLogo_white.png";
import { subscribeNewsletter, getMarketplaceListings } from "../api/api";
import AppStore from "../assets/images/img/appstore_icon.png";
import GooglePlay from "../assets/images/img/playstore_icon.png";

const Footer = () => {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [email, setEmail] = useState("");
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(false);
  const [listingsError, setListingsError] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);

    fetchMarketplaceListings();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchMarketplaceListings = async () => {
    try {
      setListingsLoading(true);

      const params = {
        sort_by: "highest_rated",
        per_page: 6
      };

      const response = await getMarketplaceListings(params);

      if (response.status && response.items && Array.isArray(response.items)) {
        const limitedListings = response.items
          .slice(0, 6)
          .map(listing => ({
            id: listing.id,
            name: listing.title,
            href: `/vendor-details/${listing.slug}`,
            category: listing.categories?.[0]?.title || "Uncategorized",
            image: listing.feature_image_url || listing.banner_image_url
          }));

        setListings(limitedListings);
      } else {
        setListingsError("Failed to load marketplace listings");
        setListings(getStaticListings().slice(0, 6));
      }
    } catch (error) {
      console.error("Error fetching marketplace listings:", error);
      setListingsError(error.message || "Failed to load listings");
      setListings(getStaticListings().slice(0, 6));
    } finally {
      setListingsLoading(false);
    }
  };

  const getStaticListings = () => {
    return [
      { id: 1, name: "Concerts & Live Shows", href: "#" },
      { id: 2, name: "Birthday Parties", href: "#" },
      { id: 3, name: "Capture Moments", href: "#" },
      { id: 4, name: "Royal Caterers", href: "#" },
      { id: 5, name: "Grand Palace Venues", href: "#" },
      { id: 6, name: "Event Decorators", href: "#" },
    ];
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quickLinks = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about-us" },
    { name: "Vendors", href: "/vendor-marketplace" },
    { name: "Blogs", href: "/blog" },
    { name: "Contact", href: "/contact-us" },
    { name: "How It Works", href: "/how-it-work" },
  ];

  const socialLinks = [
    {
      icon: "fab fa-facebook-f",
      href: "https://www.facebook.com/eventdiaofficial/",
      color: "hover:bg-blue-600",
      platform: "Facebook"
    },
    {
      icon: "fab fa-instagram",
      href: "https://www.instagram.com/eventdiaofficial/",
      color: "hover:bg-pink-600",
      platform: "Instagram"
    },
    {
      icon: "fab fa-linkedin-in",
      href: "https://www.linkedin.com/company/eventdia/",
      color: "hover:bg-blue-700",
      platform: "LinkedIn"
    },
  ];

  const bottomLinks = [
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms of Service", href: "/terms-and-conditions" },
    { name: "Cookie Policy", href: "/cookies-policies" },
  ];

  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="footer text-white pt-16 pb-8"
      style={{ backgroundColor: "var(--primary-color)", color: "white" }}
    >
      <style>{`
        .footer a {
          text-decoration: none !important;
        }
        .listings-loading {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .listing-error {
          color: #ff6b6b;
          font-size: 14px;
        }
        .social-icon {
          transition: all 0.3s ease;
        }
        .social-icon:hover {
          transform: translateY(-3px);
        }
        .app-store-icon {
          transition: all 0.3s ease;
        }
        .app-store-icon:hover {
          transform: translateY(-2px);
          filter: brightness(1.1);
        }
        .listings-list {
          max-height: 250px;
          overflow: hidden;
        }
        .arrow-icon {
          font-size: 10px;
          margin-right: 8px;
          color: var(--accent-color-1);
        }
        .listing-link {
          display: flex;
          align-items: center;
          transition: all 0.3s ease;
        }
        .listing-link:hover .arrow-icon {
          transform: translateX(3px);
        }
        .rating-badge {
          display: inline-flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 2px 8px;
          font-size: 11px;
          margin-left: 8px;
        }
        .star-icon {
          color: #ffd700;
          margin-right: 2px;
          font-size: 10px;
        }
      `}</style>

      <div className="container mx-auto px-6 text-left">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Logo, Description, Social Icons, App Store Icons */}
          <div className="mb-8 md:mb-0">
            <div className="flex items-center mb-6">
              <Link to="/" className="flex items-center">
                <img
                  src={eventdiaLogoWhite}
                  alt="eventdia Logo"
                  className="h-10 inline-block mr-2"
                />
              </Link>
            </div>
            <p className="text-gray-400 mb-6">
              Building a connected event ecosystem that brings vendors, clients and event professionals together to curate seamless celebrations.
            </p>

            {/* Social Media Icons */}
            <div className="flex space-x-4 mb-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 ${social.color} hover:text-white transition-all duration-300 social-icon`}
                  aria-label={`Follow us on ${social.platform}`}
                  title={`Follow us on ${social.platform}`}
                >
                  <i className={social.icon}></i>
                </a>
              ))}
            </div>

            {/* App Store and Play Store Icons */}
            <div>
              <div className="flex space-x-3">
                <a
                  href="https://apps.apple.com/in/app/eventdia-plan-your-event/id6758616507"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                  aria-label="Download on App Store"
                  title="Download on App Store"
                >
                  <img
                    src={AppStore}
                    alt="App Store"
                    className="h-10 w-auto rounded-lg app-store-icon"
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.ankur1234567890.EventDiaApp.customer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                  aria-label="Get it on Google Play"
                  title="Get it on Google Play"
                >
                  <img
                    src={GooglePlay}
                    alt="Google Play"
                    className="h-10 w-auto rounded-lg app-store-icon"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3
              className="text-lg font-semibold mb-6 relative pb-2"
            >
              Quick Links
              <span
                className="absolute bottom-0 left-0 w-8 h-0.5"
              ></span>
            </h3>
            <ul className="space-y-3 p-0">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.href}
                    className="text-gray-400 hover:text-white transition-colors duration-300 flex items-center listing-link"
                  >
                    <i className="fas fa-angle-right mr-2 text-sm arrow-icon"></i>
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Top Rated Vendors */}
          <div>
            <h3
              className="text-lg font-semibold mb-6 relative pb-2"
            >
              Top Rated Vendors
              <span
                className="absolute bottom-0 left-0 w-8 h-0.5"
              ></span>
            </h3>

            {listingsLoading ? (
              <div className="listings-loading">
                <div className="flex flex-col items-center">
                  <div className="loading-spinner w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mb-2"></div>
                  {/* <p className="text-gray-400 text-sm">Loading vendors...</p> */}
                </div>
              </div>
            ) : listingsError ? (
              <div className="listing-error mb-4">
                <i className="fas fa-exclamation-circle mr-2"></i>
                {listingsError}
                <p className="text-gray-400 text-sm mt-2">Showing default vendors</p>
              </div>
            ) : null}

            <div className="listings-list">
              <ul className="space-y-3 p-0">
                {listings.map((listing) => (
                  <li key={listing.id}>
                    <Link
                      to={listing.href}
                      className="text-gray-400 hover:text-white transition-colors duration-300 flex items-center listing-link"
                    >
                      <i className="fas fa-angle-right mr-2 text-sm arrow-icon"></i>
                      <span className="truncate">
                        {listing.name ? listing.name.charAt(0).toUpperCase() + listing.name.slice(1) : ""}
                      </span>                      {listing.rating > 0 && (
                        <span className="rating-badge">
                          <i className="fas fa-star star-icon"></i>
                          {listing.rating.toFixed(1)}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h3
              className="text-lg font-semibold mb-6 relative pb-2"
            >
              Newsletter
              <span
                className="absolute bottom-0 left-0 w-8 h-0.5"
              ></span>
            </h3>
            <p className="text-gray-400 mb-6">
              Subscribe to our newsletter for updates, tips, and exclusive offers.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="mb-4">
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={subscriptionLoading}
                  className="px-4 py-3 rounded-l-lg text-gray-800 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 email-input"
                />
                <button
                  type="submit"
                  disabled={subscriptionLoading}
                  className="bg-blue-600 text-white px-4 py-3 rounded-r-lg font-medium hover:bg-blue-700 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {subscriptionLoading ? (
                    <i className="fas fa-spinner fa-spin"></i>
                  ) : (
                    <i className="fas fa-paper-plane"></i>
                  )}
                </button>
              </div>
            </form>
            <div className="flex items-center text-sm text-gray-400">
              <i className="fas fa-lock mr-2"></i>
              <span>Your email is safe with us</span>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div>
              <p className="text-gray-400 text-sm">
                © {currentYear} Eventdia. All rights reserved.
              </p>
              <p className="text-gray-400 text-sm">
                Developed by{" "}
                <a
                  href="http://stimulusservices.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors duration-300"
                  aria-label="Visit Stimulus Research Services website"
                  title="Visit Stimulus Research Services website"
                >
                  Stimulus Research Services
                </a>
              </p>
            </div>
            <div className="flex flex-col items-center md:items-end">
              <div className="flex flex-wrap justify-center md:justify-end gap-4 text-sm">
                {bottomLinks.map((link, index) => (
                  <Link
                    key={index}
                    to={link.href}
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <button
        onClick={scrollToTop}
        className={`bottom-top fixed bottom-8 right-8 w-12 h-12 rounded-full text-white flex items-center justify-center shadow-lg transition-all duration-300 ${showBackToTop ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
        style={{ zIndex: 1000 }}
        aria-label="Scroll to top"
      >
        <i className="fas fa-arrow-up"></i>
      </button>
    </footer>
  );
};

export default Footer;