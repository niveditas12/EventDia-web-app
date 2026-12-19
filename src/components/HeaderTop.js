// import React, { useState, useRef } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { 
//   FaClock, 
//   FaEnvelope, 
//   FaSignInAlt, 
//   FaSignOutAlt, 
//   FaFacebookF, 
//   FaLinkedinIn, 
//   FaInstagram,
//   FaUser,
//   FaStore,
//   FaTachometerAlt,
//   FaTimes,
//   FaUserCircle,
//   FaChevronDown
// } from 'react-icons/fa';
// import "../../src/assets/css/style.css";
// import { getUser, isTokenValid, logout } from '../utils/auth';

// const HeaderTop = () => {
//   const navigate = useNavigate();
//   const isLoggedIn = isTokenValid();
//   const userData = getUser();
//   const [showLoginOptions, setShowLoginOptions] = useState(false);
//   const timeoutRef = useRef(null);
  
//   const handleLogout = (e) => {
//     e.preventDefault();
//     logout();
//   };

//   const handleDashboardClick = () => {
//     const userData = getUser();
//     const userRole = userData?.role;
    
//     switch (userRole) {
//       case 'vendor':
//         navigate('/vendor-dashboard');
//         break;
//       case 'event_manager':
//         navigate('/event-manager-dashboard');
//         break;
//       case 'customer':
//       case 'user':
//       default:
//         navigate('/customer-dashboard');
//         break;
//     }
//   };

//   const handleLoginOptionClick = (type) => {
//     setShowLoginOptions(false);
//     navigate(`/login?type=${type}`);
//   };

//   const handleMouseEnter = () => {
//     clearTimeout(timeoutRef.current);
//     setShowLoginOptions(true);
//   };

//   const handleMouseLeave = () => {
//     timeoutRef.current = setTimeout(() => {
//       setShowLoginOptions(false);
//     }, 300); // Small delay for better UX
//   };

//   const loginOptions = [
//     {
//       id: 'customer',
//       title: 'Customer Login',
//       description: 'Book events and manage your bookings',
//       icon: <FaUser className="eventdia-login-icon-customer" size={18} />,
//       boxClass: 'eventdia-login-box-customer'
//     },
//     {
//       id: 'vendor',
//       title: 'Vendor Login / Event Manager Login',
//       description: 'Manage your services and bookings',
//       icon: <FaStore className="eventdia-login-icon-vendor" size={18} />,
//       boxClass: 'eventdia-login-box-vendor'
//     },
//   ];

//   return (
//     <div className="header-top">
//       <div className="container-fluid">
//         <div className="row justify-content-center justify-content-lg-between align-items-center gy-2">
//           <div className="col-auto d-none d-lg-block">
//             <div className="header-links">
//               <ul className="list-unstyled mb-0">
//                 <li className="">
//                   <FaClock className="me-2" />
//                   <span>Working: 10.00am - 6.00pm</span>
//                 </li>
//                 <li className="">
//                   <FaEnvelope className="me-2" />
//                   <a href="mailto:info@eventdia.in" className="text-decoration-none">
//                     info@eventdia.in
//                   </a>
//                 </li>
//               </ul>
//             </div>
//           </div>
          
//           <div className="col-auto">
//             <div className="header-links">
//               <ul className="list-unstyled mb-0">
//                 <li className="d-none d-sm-block">
//                   <div className="d-flex align-items-center">
//                     <div className="header-sub-links d-flex align-items-center">
//                       {/* Conditionally render Login/Logout/Dashboard button */}
//                       {isLoggedIn ? (
//                         // Dashboard and Logout for logged in users
//                         <div className="d-flex align-items-center">
//                           <div className="dashboard-btn me-3">
//                             <button
//                               onClick={handleDashboardClick}
//                               className="eventdia-dashboard-btn d-flex align-items-center border-2 border-green-600 text-green-600 font-medium rounded-full hover:bg-green-600 hover:text-white transition-all duration-300 px-3 py-1 bg-transparent cursor-pointer"
//                               aria-label="Dashboard"
//                               title={`Go to ${userData?.role === 'vendor' ? 'Vendor' : userData?.role === 'event_manager' ? 'Event Manager' : 'Customer'} Dashboard`}
//                             >
//                               <FaTachometerAlt className="me-2" />
//                               <span>Dashboard</span>
//                             </button>
//                           </div>
                          
//                           <div className="logout-btn">
//                             <button
//                               onClick={handleLogout}
//                               className="eventdia-logout-btn d-flex align-items-center border-2 border-pink-600 text-pink-600 font-medium rounded-full hover:bg-pink-600 hover:text-white transition-all duration-300 px-3 py-1 bg-transparent cursor-pointer"
//                               aria-label="Logout"
//                             >
//                               <FaSignOutAlt className="me-2" />
//                               <span>Logout</span>
//                             </button>
//                           </div>
//                         </div>
//                       ) : (
//                         // Login dropdown for logged out users
//                         <div 
//                           className="login-btn me-3 eventdia-login-container"
//                           onMouseEnter={handleMouseEnter}
//                           onMouseLeave={handleMouseLeave}
//                         >
//                           {/* Login Button */}
//                           <Link
//                             to="#"
//                             className="eventdia-login-toggle d-flex align-items-center border-2 border-pink-600 text-pink-600 font-medium rounded-full hover:bg-pink-600 hover:text-white transition-all duration-300 px-3 py-1 text-decoration-none"
//                             onClick={(e) => {
//                               e.preventDefault();
//                               setShowLoginOptions(!showLoginOptions);
//                             }}
//                           >
//                             <FaSignInAlt className="me-2" />
//                             <span>Login</span>
//                             <FaChevronDown className="ms-2" size={12} />
//                           </Link>
                          
//                           {/* Login Options Dropdown */}
//                           {showLoginOptions && (
//                             <div 
//                               className="eventdia-login-dropdown"
//                               onMouseEnter={handleMouseEnter}
//                               onMouseLeave={handleMouseLeave}
//                             >
//                               <div className="eventdia-login-dropdown-content">
//                                 <div className="eventdia-login-header">
//                                   <h3 className="eventdia-login-title">Login As</h3>
//                                   <button
//                                     onClick={() => setShowLoginOptions(false)}
//                                     className="eventdia-login-close"
//                                     aria-label="Close"
//                                   >
//                                     <FaTimes size={16} />
//                                   </button>
//                                 </div>
                                
//                                 <div className="eventdia-login-options">
//                                   {loginOptions.map((option) => (
//                                     <button
//                                       key={option.id}
//                                       onClick={() => handleLoginOptionClick(option.id)}
//                                       className={`eventdia-login-option ${option.boxClass}`}
//                                     >
//                                       <div className="eventdia-login-option-icon">{option.icon}</div>
//                                       <div className="eventdia-login-option-text">
//                                         <div className="eventdia-login-option-title">
//                                           {option.title}
//                                         </div>
//                                         <div className="eventdia-login-option-desc">
//                                           {option.description}
//                                         </div>
//                                       </div>
//                                     </button>
//                                   ))}
//                                 </div>
//                               </div>
//                             </div>
//                           )}
//                         </div>
//                       )}
                      
//                       <div className="ms-3">
//                         <Link to="/contact-us" className="text-decoration-none">
//                           Help & Support
//                         </Link>
//                       </div>
//                     </div>
//                   </div>
//                 </li>
                
//                 <li>
//                   <div className="social-links d-flex align-items-center">
//                     <span className="me-2">Visit Us:</span>
//                     <a href="https://www.facebook.com/eventdiaofficial/" target="_blank" rel="noopener noreferrer" className="text-decoration-none me-2" aria-label="Facebook">
//                       <FaFacebookF />
//                     </a>
//                     <a href="https://www.linkedin.com/company/eventdia/" target="_blank" rel="noopener noreferrer" className="text-decoration-none me-2" aria-label="LinkedIn">
//                       <FaLinkedinIn />
//                     </a>
//                     <a href="https://www.instagram.com/eventdiaofficial/" target="_blank" rel="noopener noreferrer" className="text-decoration-none" aria-label="Instagram">
//                       <FaInstagram />
//                     </a>
//                   </div>
//                 </li>
//               </ul>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default HeaderTop;

import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaClock, 
  FaEnvelope, 
  FaSignInAlt, 
  FaSignOutAlt, 
  FaFacebookF, 
  FaLinkedinIn, 
  FaInstagram,
  FaUser,
  FaStore,
  FaTachometerAlt,
  FaTimes,
  FaUserCircle,
  FaChevronDown
} from 'react-icons/fa';
import "../../src/assets/css/style.css";
import { getUser, isTokenValid, logout } from '../utils/auth';

const HeaderTop = () => {
  const navigate = useNavigate();
  const isLoggedIn = isTokenValid();
  const userData = getUser();
  const [showLoginOptions, setShowLoginOptions] = useState(false);
  const timeoutRef = useRef(null);
  
  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  const handleDashboardClick = () => {
    const userData = getUser();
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
  };

  // Modified: Simple login redirection without query params
  const handleLoginOptionClick = () => {
    setShowLoginOptions(false);
    navigate('/login'); // Simple navigation to login page
  };

  const handleMouseEnter = () => {
    clearTimeout(timeoutRef.current);
    setShowLoginOptions(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowLoginOptions(false);
    }, 300); // Small delay for better UX
  };

  // Optionally, you can still keep the options array for UI display
  const loginOptions = [
    {
      id: 'customer',
      title: 'Customer Login',
      description: 'Book events and manage your bookings',
      icon: <FaUser className="eventdia-login-icon-customer" size={18} />,
      boxClass: 'eventdia-login-box-customer'
    },
    {
      id: 'vendor',
      title: 'Vendor Login / Event Planner Login',
      description: 'Manage your services and bookings',
      icon: <FaStore className="eventdia-login-icon-vendor" size={18} />,
      boxClass: 'eventdia-login-box-vendor'
    },
  ];

  return (
    <div className="header-top">
      <div className="container-fluid">
        <div className="row justify-content-center justify-content-lg-between align-items-center gy-2">
          <div className="col-auto d-none d-lg-block">
            <div className="header-links">
              <ul className="list-unstyled mb-0">
                <li className="">
                  <FaClock className="me-2" />
                  <span>Working hours: 10.00am - 6.00pm</span>
                </li>
                <li className="">
                  <FaEnvelope className="me-2" />
                  <a href="mailto:generalenquiries@eventdia.in" className="text-decoration-none">
                    generalenquiries@eventdia.in
                  </a>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="col-auto">
            <div className="header-links">
              <ul className="list-unstyled mb-0">
                <li className="d-none d-sm-block">
                  <div className="d-flex align-items-center">
                    <div className="header-sub-links d-flex align-items-center">
                      {isLoggedIn ? (
                        <div className="d-flex align-items-center">
                          <div className="dashboard-btn me-3">
                            <button
                              onClick={handleDashboardClick}
                              className="eventdia-dashboard-btn d-flex align-items-center border-2 border-green-600 text-green-600 font-medium rounded-full hover:bg-green-600 hover:text-white transition-all duration-300 px-3 py-1 bg-transparent cursor-pointer"
                              aria-label="Dashboard"
                              title={`Go to ${userData?.role === 'vendor' ? 'Vendor' : userData?.role === 'event_manager' ? 'Event Manager' : 'Customer'} Dashboard`}
                            >
                              <FaTachometerAlt className="me-2" />
                              <span>Dashboard</span>
                            </button>
                          </div>
                          
                          <div className="logout-btn">
                            <button
                              onClick={handleLogout}
                              className="eventdia-logout-btn d-flex align-items-center border-2 border-pink-600 text-pink-600 font-medium rounded-full hover:bg-pink-600 hover:text-white transition-all duration-300 px-3 py-1 bg-transparent cursor-pointer"
                              aria-label="Logout"
                            >
                              <FaSignOutAlt className="me-2" />
                              <span>Logout</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div 
                          className="login-btn me-3 eventdia-login-container"
                          onMouseEnter={handleMouseEnter}
                          onMouseLeave={handleMouseLeave}
                        >
                          <Link
                            to="#"
                            className="eventdia-login-toggle d-flex align-items-center border-2 border-pink-600 text-pink-600 font-medium rounded-full hover:bg-pink-600 hover:text-white transition-all duration-300 px-3 py-1 text-decoration-none"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowLoginOptions(!showLoginOptions);
                            }}
                          >
                            <FaSignInAlt className="me-2" />
                            <span>Login</span>
                            <FaChevronDown className="ms-2" size={12} />
                          </Link>
                          
                          {showLoginOptions && (
                            <div 
                              className="eventdia-login-dropdown"
                              onMouseEnter={handleMouseEnter}
                              onMouseLeave={handleMouseLeave}
                            >
                              <div className="eventdia-login-dropdown-content">
                                <div className="eventdia-login-header">
                                  <h3 className="eventdia-login-title">Login As</h3>
                                  <button
                                    onClick={() => setShowLoginOptions(false)}
                                    className="eventdia-login-close"
                                    aria-label="Close"
                                  >
                                    <FaTimes size={16} />
                                  </button>
                                </div>
                                
                                <div className="eventdia-login-options">
                                  {loginOptions.map((option) => (
                                    <button
                                      key={option.id}
                                      onClick={handleLoginOptionClick} // Both options go to same login page
                                      className={`eventdia-login-option ${option.boxClass}`}
                                    >
                                      <div className="eventdia-login-option-icon">{option.icon}</div>
                                      <div className="eventdia-login-option-text">
                                        <div className="eventdia-login-option-title">
                                          {option.title}
                                        </div>
                                        <div className="eventdia-login-option-desc">
                                          {option.description}
                                        </div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                           <div className="ms-3">
                        <Link to="/how-it-work" className="text-decoration-none">
                          How It Works
                        </Link>
                      </div>
                      <div className="ms-3">
                        <Link to="/contact-us" className="text-decoration-none">
                          Help & Support
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
                
                <li>
                  <div className="social-links d-flex align-items-center">
                    <span className="me-2">Visit Us:</span>
                    <a href="https://www.facebook.com/eventdiaofficial/" target="_blank" rel="noopener noreferrer" className="text-decoration-none me-2" aria-label="Facebook">
                      <FaFacebookF />
                    </a>
                    <a href="https://www.linkedin.com/company/eventdia/" target="_blank" rel="noopener noreferrer" className="text-decoration-none me-2" aria-label="LinkedIn">
                      <FaLinkedinIn />
                    </a>
                    <a href="https://www.instagram.com/eventdiaofficial/" target="_blank" rel="noopener noreferrer" className="text-decoration-none" aria-label="Instagram">
                      <FaInstagram />
                    </a>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeaderTop;