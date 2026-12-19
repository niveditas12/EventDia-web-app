import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../assets/css/style.css";
import logo from '../assets/images/img/eventdiaLogo.png';
import { getAllCategories, getServicesByCategory, getAllSubcategories, getAllServices } from "../api/api";
import { isTokenValid, getUser, logout } from "../utils/auth";
import { FaSignInAlt, FaSignOutAlt, FaTachometerAlt, FaTimes, FaBars, FaHome, FaInfoCircle, FaQuestionCircle, FaPhoneAlt, FaTags, FaStar, FaStore, FaCalendarAlt, FaArrowRight, FaChevronRight, FaChevronDown, FaChevronUp, FaSpinner, FaInbox, FaCogs } from "react-icons/fa";

const Navbar = () => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [servicesByCategory, setServicesByCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(true);
  const navbarRef = useRef(null);
  const [subcategories, setSubcategories] = useState([]);
  const [subLoading, setSubLoading] = useState(true);
  const navigate = useNavigate();

  // Mobile specific states
  const [showCategories, setShowCategories] = useState(false);
  const [showPopular, setShowPopular] = useState(false);

  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  const [servicesList, setServicesList] = useState([]);
  const [servicesListLoading, setServicesListLoading] = useState(false);
  const [servicesListError, setServicesListError] = useState(null);

  // Check auth status
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const loggedIn = isTokenValid();
    setIsLoggedIn(loggedIn);
    if (loggedIn) {
      setUserData(getUser());
    }
  };

  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
    setUserData(null);
    closeMobileMenu();
    navigate('/');
  };

  const handleDashboardClick = () => {
    if (!userData) return;

    const userRole = userData?.role;

    switch (userRole) {
      case 'vendor':
        navigate('/vendor-dashboard');
        break;
      case 'event_manager':
        navigate('/event-manager-dashboard');
        break;
      case 'customer':
      case 'user':
      default:
        navigate('/customer-dashboard');
        break;
    }
    closeMobileMenu();
  };

  const handleLoginClick = () => {
    navigate('/login');
    closeMobileMenu();
  };

  const handleSignupClick = () => {
    navigate('/signup');
    closeMobileMenu();
  };

  const extractArrayFromResponse = (response) => {
    if (!response) return [];

    if (Array.isArray(response)) {
      return response;
    }

    if (response.success && response.data) {
      if (response.data.items && Array.isArray(response.data.items)) {
        return response.data.items;
      }
      if (Array.isArray(response.data)) {
        return response.data;
      }
    }

    const possibleKeys = ['items', 'categories', 'services', 'results', 'data'];
    for (const key of possibleKeys) {
      if (response[key] && Array.isArray(response[key])) {
        return response[key];
      }
    }

    return [];
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await getAllCategories();
        setCategories(extractArrayFromResponse(response));
      } catch (error) {
        console.error("Error fetching categories:", error);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchServicesByCategory = async () => {
      try {
        setServicesLoading(true);
        const response = await getServicesByCategory("");
        setServicesByCategory(extractArrayFromResponse(response));
      } catch (error) {
        console.error("Error fetching services:", error);
        setServicesByCategory([]);
      } finally {
        setServicesLoading(false);
      }
    };

    const fetchSubcategories = async () => {
      try {
        setSubLoading(true);
        const response = await getAllSubcategories();
        setSubcategories(extractArrayFromResponse(response));
      } catch (error) {
        console.error("Error fetching subcategories:", error);
        setSubcategories([]);
      } finally {
        setSubLoading(false);
      }
    };

    const fetchAllServices = async () => {
      try {
        setServicesListLoading(true);
        const response = await getAllServices();

        if (response.success && response.data && Array.isArray(response.data)) {
          const limitedServices = response.data.slice(0, 8).map(service => ({
            id: service.id || service._id || Math.random().toString(36).substr(2, 9),
            title: service.title || service.name || 'Unnamed Service',
            slug: service.slug || service.id || 'unknown',
            image: service.image || service.thumbnail || service.banner_image ||
              "https://via.placeholder.com/800x600?text=" + encodeURIComponent(service.title || 'Service')
          }));

          setServicesList(limitedServices);
        } else {
          setServicesListError("Failed to load services");
        }
      } catch (error) {
        console.error("Error fetching services for navbar:", error);
        setServicesListError(error.message);
      } finally {
        setServicesListLoading(false);
      }
    };

    fetchCategories();
    fetchServicesByCategory();
    fetchSubcategories();
    fetchAllServices();
  }, []);

  const getSafeArray = (array) => {
    return Array.isArray(array) ? array : [];
  };

  const safeSlice = (array, start, end) => {
    return Array.isArray(array) ? array.slice(start, end) : [];
  };

  const getCategoryTitle = (category) => {
    if (!category) return 'Unnamed Category';
    return category.title || category.name || category.categoryName || 'Unnamed Category';
  };

  const getCategorySlug = (category) => {
    if (!category) return 'unknown';
    return category.slug || category.id || category._id || 'unknown';
  };

  const getCategoryImage = (category) => {
    if (!category) return "https://via.placeholder.com/100/667eea/ffffff?text=Category";
    return category.image || category.thumbnail || category.banner_image || category.image_url ||
      "https://via.placeholder.com/100/667eea/ffffff?text=" + encodeURIComponent(getCategoryTitle(category).charAt(0));
  };

  const getCategoryId = (category) => {
    if (!category) return Math.random().toString(36).substr(2, 9);
    return category.id || category._id || Math.random().toString(36).substr(2, 9);
  };


  const closeDropdown = () => {
    setActiveDropdown(null);
  };

  const handleCategoryClick = (category) => {
    const slug = getCategorySlug(category);

    closeDropdown();   // ✅ ADD THIS
    navigate(`/vendor-marketplace/${slug}/`);
    window.location.reload();
    closeMobileMenu();
  };
  const handleSubcategoryClick = (subcategory) => {
    const slug = subcategory.slug || subcategory.id;

    closeDropdown();   // ✅ ADD THIS
    navigate(`/vendor-marketplace/${slug}/`);
    window.location.reload();
    closeMobileMenu();
  };

  const handleServiceClick = (service) => {
    const slug = service.slug || service.id;

    closeDropdown();   // ✅ ADD THIS
    navigate(`/services/${slug}`);
    window.location.reload();
    closeMobileMenu();
  };
  const handleDropdownEnter = (dropdown) => {
    setActiveDropdown(dropdown);
  };

  const handleDropdownLeave = () => {
    setActiveDropdown(null);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
    setShowCategories(false);
    setShowPopular(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .mobile-toggle-btn {
        display: none !important;
      }
      
      .mobile-menu-backdrop {
        display: none !important;
      }
      
      /* Mobile Menu */
      .mobile-nav-menu {
        display: none !important;
      }
      
      @media (max-width: 992px) {
        .mobile-toggle-btn {
          display: flex !important;
          align-items: center;
          justify-content: center;
          position: fixed !important;
          right: 20px !important;
          top: 8px !important;
          width: 40px !important;
          height: 40px !important;
          background: #341a50 !important;
          border: none !important;
          border-radius: 50% !important;
          color: white !important;
          cursor: pointer !important;
          z-index: 2000 !important;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2) !important;
          transition: all 0.3s ease !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        
        /* When menu is closed, show hamburger with different style */
        .mobile-toggle-btn:not(.open-menu) {
          background: white !important;
          color: #341a50 !important;
        }
        
        /* When menu is open, show cross with primary color */
        .mobile-toggle-btn.open-menu {
          background: #341a50 !important;
          color: white !important;
          right: calc(20px + 32% - 40px) !important;
          top:20px;
          
        }
        
        .mobile-toggle-btn svg {
          font-size: 24px !important;
        }
        
        /* Mobile Menu Backdrop */
        .mobile-menu-backdrop {
          display: block !important;
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          background: rgba(0, 0, 0, 0.5) !important;
          backdrop-filter: blur(4px) !important;
          z-index: 1998 !important;
        }
        
        /* Mobile Menu Sidebar */
        .mobile-nav-menu {
          display: flex !important;
          flex-direction: column !important;
          position: fixed !important;
          top: 0 !important;
          left: -100% !important;
          width: 75% !important;
          max-width: 320px !important;
          height: 100vh !important;
          background: white !important;
          z-index: 1999 !important;
          transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          box-shadow: -5px 0 30px rgba(0, 0, 0, 0.15) !important;
          overflow: hidden !important;
        }
        
        .mobile-nav-menu.active {
          left: 0 !important;
        }
        
        /* Mobile Menu Header */
        .mobile-menu-header {
          display: flex !important;
          align-items: center !important;
          padding: 20px 16px !important;
          border-bottom: 1px solid #e9ecef !important;
          background: white !important;
        }
        
        .mobile-menu-logo img {
          height: 32px !important;
        }
        .mobile-menu-content {
          flex: 1 !important;
          overflow-y: auto !important;
          padding: 16px !important;
        }
        .mobile-nav-item {
          display: flex !important;
          align-items: center !important;
          width: 100% !important;
          padding: 12px !important;
          background: #f8f9fa !important;
          border: none !important;
          border-radius: 8px !important;
          color: #333 !important;
          font-size: 14px !important;
          font-weight: 500 !important;
          margin-bottom: 8px !important;
          cursor: pointer !important;
          text-decoration: none !important;
          transition: all 0.2s ease !important;
          gap:6px;
        }
        
        .mobile-nav-item:hover {
          background: #e9ecef !important;
        }
                .mobile-menu-footer {
          padding: 16px !important;
          border-top: 1px solid #e9ecef !important;
          background: white !important;
        }
        
        .mobile-footer-links {
          display: flex !important;
          justify-content: center !important;
          gap: 16px !important;
          margin-bottom: 8px !important;
        }
        
        .mobile-footer-links a {
          color: #666 !important;
          font-size: 12px !important;
          text-decoration: none !important;
        }
        
        .mobile-copyright {
          text-align: center !important;
          color: #999 !important;
          font-size: 11px !important;
          margin: 0 !important;
        }
                .desktop-nav {
          display: none !important;
        }
        
        .nav-container {
          position: relative !important;
          z-index: 1 !important;
        }
        
        .navbar .logo {
          position: relative !important;
          z-index: 1 !important;
        }
      }
      
      /* Desktop styles */
      @media (min-width: 993px) {
        .mobile-toggle-btn,
        .mobile-menu-backdrop,
        .mobile-nav-menu {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <>
      {/* Mobile Toggle Button - Positioned outside navbar for better control */}
      <button
        className={`mobile-toggle-btn ${isMobileMenuOpen ? 'open-menu' : ''}`}
        onClick={toggleMobileMenu}
        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        style={{
          position: 'fixed',
          right: '20px',
          top: '20px',
          width: '50px',
          height: '50px',
          background: isMobileMenuOpen ? '#667eea' : 'white',
          border: isMobileMenuOpen ? 'none' : '2px solid #667eea',
          borderRadius: '50%',
          color: isMobileMenuOpen ? 'white' : '#667eea',
          cursor: 'pointer',
          zIndex: 2000,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          margin: 0
        }}
      >
        {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
      </button>

      <nav className="navbar" ref={navbarRef}>
        <div className="nav-container">
          <Link
            to="/"
            className="logo text-2xl font-bold tracking-widest playfair"
            style={{ color: "var(--primary-color)" }}
            onClick={closeMobileMenu}
          >
            <img src={logo} alt="eventdia Logo" className="h-10 inline-block mr-2" loading="lazy"
              decoding="async" />
          </Link>

          {/* Desktop Menu */}
          <ul className="nav-menu desktop-nav">
            {/* Desktop menu items */}
            <li>
              <Link
                to="/"
                className="nav-link"
                onClick={closeMobileMenu}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/about-us"
                className="nav-link"
                onClick={closeMobileMenu}
              >
                About
              </Link>
            </li>

            <li
              className="eventdia-nav-item"
              onMouseEnter={() => handleDropdownEnter('vendors')}
              onClick={() =>
                setActiveDropdown(activeDropdown === 'vendors' ? null : 'vendors')
              }            >
              <button
                className="eventdia-nav-link"
                onClick={() => window.innerWidth > 992 ? null : handleDropdownEnter('vendors')}
              >
                Vendors <i className="fas fa-chevron-down"></i>
              </button>
              <div className={`eventdia-mega-menu eventdia-vendors-dropdown ${activeDropdown === 'vendors' ? 'active' : ''}`}>
                <div className="eventdia-mega-menu-content">
                  <div className="eventdia-menu-column">
                    <h4>By Category</h4>
                    {loading ? (
                      <div className="eventdia-menu-item"></div>
                    ) : getSafeArray(categories).length === 0 ? (
                      <div className="eventdia-menu-item">No categories found</div>
                    ) : (
                      safeSlice(categories, 0, 8).map((category) => (
                        <button
                          key={getCategoryId(category)}
                          className="eventdia-menu-item category-link"
                          onClick={() => handleCategoryClick(category)}
                          style={{
                            background: 'none',
                            border: 'none',
                            textAlign: 'left',
                            width: '100%',
                            cursor: 'pointer',
                            padding: '8px 0',
                            color: 'inherit',
                            textDecoration: 'none',
                            display: 'block'
                          }}
                        >
                          {getCategoryTitle(category)}
                        </button>
                      ))
                    )}
                    <Link to="/vendor-marketplace/" className="eventdia-menu-item eventdia-menu-item-bold" onClick={closeMobileMenu}>
                      View all Vendors
                    </Link>
                  </div>

                  <div className="eventdia-menu-column" style={{ backgroundColor: "rgb(251, 251, 251)", padding: "1rem", borderRadius: "8px" }}>
                    <h4>Popular Subcategories</h4>
                    {subLoading ? (
                      <div className="eventdia-menu-item">Loading subcategories...</div>
                    ) : subcategories.length === 0 ? (
                      <div className="eventdia-menu-item">No subcategories found</div>
                    ) : (
                      safeSlice(subcategories, 0, 8).map((sub) => (
                        <button
                          key={sub._id || sub.id}
                          className="eventdia-menu-item category-link"
                          onClick={() => handleSubcategoryClick(sub)}
                          style={{
                            background: 'none',
                            border: 'none',
                            textAlign: 'left',
                            width: '100%',
                            cursor: 'pointer',
                            padding: '8px 0',
                            color: 'inherit',
                            textDecoration: 'none',
                            display: 'block'
                          }}
                        >
                          {sub.title || sub.name}
                        </button>
                      ))
                    )}
                  </div>

                  <div className="eventdia-menu-column">
                    <h4>Featured Vendors in Delhi NCR</h4>
                    <div className="eventdia-category-cards">
                      {loading ? (
                        <div className="eventdia-category-card">Loading...</div>
                      ) : getSafeArray(categories).filter(cat => cat.is_popular === 1).length === 0 ? (
                        <div className="eventdia-category-card">No popular categories available</div>
                      ) : (
                        safeSlice(
                          getSafeArray(categories).filter(cat => cat.is_popular === 1),
                          0,
                          6
                        ).map((category) => (
                          <div key={getCategoryId(category)} className="eventdia-category-card">
                            <button
                              onClick={() => handleCategoryClick(category)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                width: '100%',
                                textAlign: 'left',
                                padding: 0
                              }}
                            >
                              <div className="eventdia-category-image">
                                <img
                                  src={getCategoryImage(category)}
                                  alt={getCategoryTitle(category)}
                                  onError={(e) => {
                                    e.target.src =
                                      "https://via.placeholder.com/800x600?text=" +
                                      encodeURIComponent(getCategoryTitle(category));
                                  }}
                                />
                              </div>
                              <div className="eventdia-category-titles">{getCategoryTitle(category)}</div>
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="eventdia-menu-footer">
                      <Link to="/vendor-marketplace/" className="eventdia-menu-item eventdia-menu-item-bold" style={{ color: "#e91e63" }} onClick={closeMobileMenu}>
                        Browse All Delhi NCR Vendors
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </li>

            {/* <li
              className="eventdia-nav-item"
              onMouseEnter={() => handleDropdownEnter('services')}
              onMouseLeave={handleDropdownLeave}
            >
              <button
                className="eventdia-nav-link"
                onClick={() => window.innerWidth > 992 ? null : handleDropdownEnter('services')}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    Services
                    <span className="comingsoon_nv" style={{
                      fontSize: "0.7rem",
                      color: "#e91e63",
                      fontStyle: 'italic',
                      marginTop: '4px',
                      display: 'block',
                    }}>
                      Coming Soon
                    </span>
                  </div>
                </div>
              </button>
              <div className={`eventdia-mega-menu eventdia-services-dropdown ${activeDropdown === 'services' ? 'active' : ''}`}>
                <div className="eventdia-mega-menu-content" style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  minHeight: "200px",
                  width: "50%"
                }}>
                  <div style={{
                    textAlign: "center",
                    padding: "20px 20px",
                    maxWidth: "500px",
                    width: "100%"
                  }}>
                    <div style={{
                      marginBottom: "24px"
                    }}>
                      <i className="fas fa-cogs" style={{
                        fontSize: "3.5rem",
                        color: "#9ca3af",
                        marginBottom: "16px",
                        display: "block"
                      }}></i>
                      <h3 style={{
                        fontSize: "1.5rem",
                        fontWeight: "600",
                        marginBottom: "8px",
                        color: "#e91e63 !",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "6px"
                      }}>
                        Services
                      </h3>

                      <p style={{
                        color: "#6b7280",
                        marginBottom: "24px",
                        lineHeight: "1.6"
                      }}>
                        We're currently building an amazing services section for you.
                        Stay tuned for exciting updates!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </li> */}

            <li>
              <Link
                to="/faq"
                className="nav-link"
                onClick={closeMobileMenu}
              >
                FAQ
              </Link>
            </li>
            <li>
              <Link
                to="/contact-us"
                className="nav-link"
                onClick={closeMobileMenu}
              >
                Contact
              </Link>
            </li>

            {/* Plan Event Button */}
            <li className="nav-floating-button">
              <button
                className="floating-nav-button"
                onClick={() => navigate('/planner')}
                aria-label="Plan Your Event"
                title="Plan Your Event"
              >
                <i className="fas fa-calendar-alt"></i>
                <span>Plan Event</span>
              </button>
            </li>

            {/* Desktop Auth Button (hidden on mobile) */}
            <li className="nav-auth-mobile">
              {isLoggedIn ? (
                <div className="mobile-auth-buttons">
                  <button
                    onClick={handleDashboardClick}
                    className="mobile-dashboard-btn"
                    aria-label="Dashboard"
                  >
                    <FaTachometerAlt className="me-2" />
                    <span>Dashboard</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="mobile-logout-btn"
                    aria-label="Logout"
                  >
                    <FaSignOutAlt className="me-2" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLoginClick}
                  className="mobile-login-btn"
                  aria-label="Login"
                >
                  <FaSignInAlt className="me-2" />
                  <span>Login / Sign Up</span>
                </button>
              )}
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="mobile-menu-backdrop"
          onClick={closeMobileMenu}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 1998
          }}
        />
      )}

      {/* Mobile Menu Content */}
      {isMobileMenuOpen && (
        <div
          className={`mobile-nav-menu ${isMobileMenuOpen ? 'active' : ''}`}
          style={{
            position: 'fixed',
            top: 0,
            right: isMobileMenuOpen ? 0 : '-100%',
            width: '85%',
            maxWidth: '320px',
            height: '100vh',
            background: 'white',
            zIndex: 1999,
            transition: 'right 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '-5px 0 30px rgba(0, 0, 0, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Mobile Menu Header with Logo */}
          <div className="mobile-menu-header">
            <div className="mobile-menu-logo">
              <img src={logo} alt="eventdia Logo" className="h-8" loading="lazy"
                decoding="async" />
            </div>
          </div>

          {/* Mobile Menu Content */}
          <div className="mobile-menu-content">
            {/* Regular Links */}
            <div className="mobile-nav-section">
              <Link to="/" className="mobile-nav-item" onClick={closeMobileMenu}>
                <span>Home</span>
              </Link>
              <Link to="/about-us" className="mobile-nav-item" onClick={closeMobileMenu}>
                <span>About Us</span>
              </Link>
              <Link to="/faq" className="mobile-nav-item" onClick={closeMobileMenu}>
                <span>FAQ</span>
              </Link>
              <Link to="/contact-us" className="mobile-nav-item" onClick={closeMobileMenu}>
                <span>Contact</span>
              </Link>
            </div>

            {/* Vendors Section */}
            <div className="mobile-nav-section">
              <Link to="/vendor-marketplace" className="mobile-nav-item" onClick={closeMobileMenu}>
                <span>Vendor Marketplace</span>
              </Link>
              <button
                className="mobile-nav-item"
                onClick={() => {
                  navigate('/planner');
                  closeMobileMenu();
                }}
              >
                <span>Plan Event</span>
              </button>
              {/* <div className="mobile-nav-item-with-subtext">
                <button
                  className="mobile-nav-item"
                >
                  <div className="nav-text-wrapper">
                    <span>Services</span>
                    <span className="coming-soon-badge">Coming Soon</span>
                  </div>
                </button>
              </div> */}
            </div>

            {/* Auth Section */}
            <div className="mobile-nav-section">
              {isLoggedIn ? (
                <>
                  <button className="mobile-nav-item" onClick={handleDashboardClick}>
                    <span>Dashboard</span>
                  </button>
                  <button className="mobile-nav-item" onClick={handleLogout}>
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button className="mobile-nav-item" onClick={handleLoginClick}>
                    <FaSignInAlt size={16} color="#667eea" />
                    <span>Login</span>
                  </button>
                  <button className="mobile-nav-item" onClick={handleSignupClick}>
                    <FaSignInAlt size={16} color="#667eea" />
                    <span>Sign Up</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile Menu Footer */}
          <div className="mobile-menu-footer">
            <div className="mobile-footer-links">
              <Link to="/privacy" onClick={closeMobileMenu}>Privacy</Link>
              <Link to="/terms" onClick={closeMobileMenu}>Terms</Link>
              <Link to="/blog" onClick={closeMobileMenu}>Blog</Link>
            </div>
            {/* <p className="mobile-copyright">© {new Date().getFullYear()} EventDia</p> */}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;