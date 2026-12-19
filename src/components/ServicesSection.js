// import React, { useState, useEffect } from "react";
// import Slider from "react-slick";
// import "slick-carousel/slick/slick.css";
// import "slick-carousel/slick/slick-theme.css";
// // import "../../src/assets/css/style.css";
// import { useNavigate } from "react-router-dom";
// import birthday1 from "../assets/images/img/birthday-1.jpg";
// import catering1 from "../assets/images/img/catering-1.jpg";
// import concert1 from "../assets/images/img/concert_1.jpg";
// import decor1 from "../assets/images/img/decor-1.jpg";
// import dj2 from "../assets/images/img/dj-2.jpg";
// import event2 from "../assets/images/img/event-2.jpg";
// import { getAllServices } from "../api/api";

// const ServicesSection = () => {
//   const [services, setServices] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const navigate = useNavigate();
//   const fallbackImages = [birthday1, catering1, concert1, decor1, dj2, event2];

//   useEffect(() => {
//     const elements = document.querySelectorAll(".animate-slide-up");
//     if (!elements.length) return;

//     const isInViewport = (el) => {
//       const rect = el.getBoundingClientRect();
//       return rect.top < window.innerHeight * 0.85 && rect.bottom >= 0;
//     };

//     const handleScroll = () => {
//       elements.forEach((el) => {
//         if (!el.classList.contains("animate") && isInViewport(el)) {
//           el.classList.add("animate");
//         }
//       });
//     };

//     window.addEventListener("scroll", handleScroll, { passive: true });
//     handleScroll();

//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   const handleServiceClick = (slug) => {
//     navigate(`/services/${slug}`);
//   };

//   useEffect(() => {
//     const fetchServices = async () => {
//       try {
//         setLoading(true);
//         const response = await getAllServices();

//         if (response.success && response.data) {
//           const transformedServices = response.data.map((service, index) => ({
//             id: service.id,
//             title: service.title,
//             description: service.short_description,
//             image: service.small_image || service.banner_image || fallbackImages[index % fallbackImages.length],
//             slug: service.slug,
//             fullDescription: service.description,
//             serviceIcons: service.ServiceIcons || [],
//             servicePackages: service.ServicePackages || [],
//           }));

//           setServices(transformedServices);
//         } else {
//           throw new Error("Failed to fetch services");
//         }
//       } catch (err) {
//         console.error("Error fetching services:", err);
//         setError("Failed to load services. Please try again later.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchServices();
//   }, []);

//   const sliderSettings = {
//     dots: true,
//     infinite: true,
//     speed: 500,
//     slidesToShow: 3,
//     slidesToScroll: 1,
//     autoplay: true,
//     autoplaySpeed: 3000,
//     responsive: [
//       { breakpoint: 1024, settings: { slidesToShow: 2 } },
//       { breakpoint: 768, settings: { slidesToShow: 1 } },
//     ],
//   };

//   if (loading) {
//     return (
//       <section className="bg-purple-100 service-section animate-slide-up">
//         <div className="text-center mb-8">
//           <h2 className="line-title">Our Services</h2>
//           <p>
//             We are your one-stop destination for all your event needs, from intimate gatherings to grand
//             celebrations. We manage every detail with creativity, precision, and elegance.
//           </p>
//         </div>

//         <div className="custom-carousel container">
//           <Slider {...sliderSettings}>
//             {[1, 2, 3, 4, 5, 6].map((item) => (
//               <div key={item} className="px-3">
//                 <div className="service-item item animate-slide-up animate-pulse">
//                   <div className="bg-gray-300 w-full h-64 rounded-lg"></div>
//                   <div className="item-desc">
//                     <div className="h-6 bg-gray-400 rounded w-3/4 mb-2"></div>
//                     <div className="h-4 bg-gray-400 rounded w-full mb-1"></div>
//                     <div className="h-4 bg-gray-400 rounded w-2/3"></div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </Slider>
//         </div>
//       </section>
//     );
//   }

//   if (error) {
//     return (
//       <section className="bg-purple-100 service-section animate-slide-up">
//         <div className="text-center mb-8">
//           <h2 className="line-title">Our Services</h2>
//           <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-2xl mx-auto">
//             <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
//             <h3 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Services</h3>
//             <p className="text-red-600 mb-4">{error}</p>
//             <button
//               onClick={() => window.location.reload()}
//               className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
//             >
//               Try Again
//             </button>
//           </div>
//         </div>
//       </section>
//     );
//   }

//   return (
//     <section className="bg-purple-100 service-section animate-slide-up">
//       <div className="text-center mb-8">
//         <h2 className="line-title">Our Services</h2>
//         <p>
//           We are your one-stop destination for all your event needs, from intimate gatherings to grand
//           celebrations. We manage every detail with creativity, precision, and elegance.
//         </p>
//       </div>

//       {services.length > 0 ? (
//         <div className="custom-carousel container">
//           <Slider {...sliderSettings}>
//             {services.map((service, index) => (
//               <div key={service.id} className="px-3">
//                 <div
//                   onClick={() => handleServiceClick(service.slug)}
//                   className="service-item item animate-slide-up cursor-pointer hover:scale-105 transition-transform duration-300"
//                   style={{
//                     backgroundImage: `url(${service.image})`,
//                     backgroundSize: "cover",
//                     backgroundPosition: "center",
//                   }}
//                   onError={(e) => {
//                     // Fallback for broken images
//                     if (e.target.style.backgroundImage) {
//                       e.target.style.backgroundImage = `url(${fallbackImages[index % fallbackImages.length]})`;
//                     }
//                   }}
//                 >
//                   <div className="item-overlay"></div>
//                   <div className="item-desc">
//                     <h3>{service.title}</h3>
//                     <p>{service.description}</p>

//                     {/* Optional: Show quick preview of features if needed */}
//                     {service.serviceIcons.length > 0 && (
//                       <div className="service-features mt-2 text-sm opacity-80">
//                         <div className="flex flex-wrap gap-2">
//                           {service.serviceIcons.slice(0, 3).map((icon) => (
//                             <span key={icon.id} className="bg-white/20 px-2 py-1 rounded text-xs">
//                               {icon.title}
//                             </span>
//                           ))}
//                           {service.serviceIcons.length > 3 && (
//                             <span className="bg-white/20 px-2 py-1 rounded text-xs">
//                               +{service.serviceIcons.length - 3} more
//                             </span>
//                           )}
//                         </div>
//                       </div>
//                     )}

//                     {service.servicePackages.length > 0 && (
//                       <div className="service-packages mt-3">
//                         <div className="text-lg font-semibold text-white">
//                           Starting from ₹
//                           {Math.min(
//                             ...service.servicePackages.map((pkg) => parseFloat(pkg.amount))
//                           ).toLocaleString()}
//                         </div>
//                       </div>
//                     )}

//                     <div className="mt-4 text-center">
//                       <span className="inline-block px-4 py-2 bg-white text-gray-800 rounded hover:bg-gray-100 transition-colors">
//                         View Details
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </Slider>
//         </div>
//       ) : (
//         <div className="text-center py-12">
//           <i className="fas fa-concierge-bell text-gray-400 text-6xl mb-4"></i>
//           <h3 className="text-xl font-semibold text-gray-600 mb-2">No Services Available</h3>
//           <p className="text-gray-500">Check back later for our service offerings.</p>
//         </div>
//       )}

//       {services.length > 0 && (
//         <div className="text-center mt-8">
//           <a
//             href="/services"
//             className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm"
//           >
//             View All Services
//           </a>
//         </div>
//       )}
//     </section>
//   );
// };

// export default ServicesSection;

// import React, { useState, useEffect, useRef } from "react";
// import Slider from "react-slick";
// import "slick-carousel/slick/slick.css";
// import "slick-carousel/slick/slick-theme.css";
// import "../../src/assets/css/style.css";
// import { useNavigate } from "react-router-dom";
// import birthday1 from "../assets/images/img/birthday-1.jpg";
// import catering1 from "../assets/images/img/catering-1.jpg";
// import concert1 from "../assets/images/img/concert_1.jpg";
// import decor1 from "../assets/images/img/decor-1.jpg";
// import dj2 from "../assets/images/img/dj-2.jpg";
// import event2 from "../assets/images/img/event-2.jpg";
// import { getAllServices } from "../api/api";

// const ServicesSection = () => {
//   const [services, setServices] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const navigate = useNavigate();
//   const sliderRef = useRef(null);
//   const fallbackImages = [birthday1, catering1, concert1, decor1, dj2, event2];

//   useEffect(() => {
//     const elements = document.querySelectorAll(".animate-slide-up");
//     if (!elements.length) return;

//     const isInViewport = (el) => {
//       const rect = el.getBoundingClientRect();
//       return rect.top < window.innerHeight * 0.85 && rect.bottom >= 0;
//     };

//     const handleScroll = () => {
//       elements.forEach((el) => {
//         if (!el.classList.contains("animate") && isInViewport(el)) {
//           el.classList.add("animate");
//         }
//       });
//     };

//     window.addEventListener("scroll", handleScroll, { passive: true });
//     handleScroll();

//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   const handleServiceClick = (slug) => {
//     navigate(`/services/${slug}`);
//   };

//   useEffect(() => {
//     const fetchServices = async () => {
//       try {
//         setLoading(true);
//         const response = await getAllServices();

//         if (response.success && response.data) {
//           const transformedServices = response.data.map((service, index) => ({
//             id: service.id,
//             title: service.title,
//             description: service.short_description,
//             image: service.small_image || service.banner_image || fallbackImages[index % fallbackImages.length],
//             slug: service.slug,
//             fullDescription: service.description,
//             serviceIcons: service.ServiceIcons || [],
//             servicePackages: service.ServicePackages || [],
//           }));

//           setServices(transformedServices);
//         } else {
//           throw new Error("Failed to fetch services");
//         }
//       } catch (err) {
//         console.error("Error fetching services:", err);
//         setError("Failed to load services. Please try again later.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchServices();
//   }, []);

//   const sliderSettings = {
//     dots: true,
//     arrows: true,
//     infinite: true,
//     speed: 500,
//     slidesToShow: 1,
//     slidesToScroll: 1,
//     centerMode: true,
//     variableWidth: true,
//     centerPadding: '0',
//     adaptiveHeight: true,
//     swipe: true,
//     draggable: true,
//     autoplay: true,
//     autoplaySpeed: 2000,
//     pauseOnHover: true,
//     responsive: [
//       {
//         breakpoint: 1024,
//         settings: {
//           variableWidth: true,
//           centerMode: true
//         }
//       },
//       {
//         breakpoint: 768,
//         settings: {
//           arrows: false,
//           variableWidth: true,
//           centerMode: true
//         }
//       }
//     ]
//   };

//   if (loading) {
//     return (
//       <section className="bg-purple-100 service-section animate-slide-up">
//         <div className="text-center mb-8">
//           <h2 className="line-title">Our Services</h2>
//           <p>
//     We are your one-stop destination for all your event needs, from intimate gatherings to grand celebrations. We manage every detail with creativity, precision, and elegance.
//           </p>
//         </div>

//         <div className="custom-carousel slick-carousel">
//           <Slider {...sliderSettings} ref={sliderRef}>
//             {[1, 2, 3, 4, 5, 6].map((item) => (
//               <div key={item} className="item-container">
//                 <div className="item animate-slide-up animate-pulse">
//                   <div className="bg-gray-300 w-full h-400 rounded-lg"></div>
//                   <div className="item-desc">
//                     <div className="h-6 bg-gray-400 rounded w-3/4 mb-2"></div>
//                     <div className="h-4 bg-gray-400 rounded w-full mb-1"></div>
//                     <div className="h-4 bg-gray-400 rounded w-2/3"></div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </Slider>
//         </div>
//       </section>
//     );
//   }

//   if (error) {
//     return (
//       <section className="bg-purple-100 service-section animate-slide-up">
//         <div className="text-center mb-8">
//           <h2 className="line-title">Our Services</h2>
//           <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-2xl mx-auto">
//             <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
//             <h3 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Services</h3>
//             <p className="text-red-600 mb-4">{error}</p>
//             <button
//               onClick={() => window.location.reload()}
//               className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
//             >
//               Try Again
//             </button>
//           </div>
//         </div>
//       </section>
//     );
//   }

//   return (
//     <section className="bg-purple-100 service-section animate-slide-up">
//       <div className="text-center mb-8">
//         <h2 className="line-title">Our Services</h2>
//         <p>
//           We are your one-stop destination for all your event needs, from intimate gatherings to grand
//           celebrations. We manage every detail with creativity, precision, and elegance.
//         </p>
//       </div>

//       {services.length > 0 ? (
//         <div className="custom-carousel slick-carousel">
//           <Slider {...sliderSettings} ref={sliderRef}>
//             {services.map((service, index) => (
//               <div key={service.id} className="item-container">
//                 <div
//                   onClick={() => handleServiceClick(service.slug)}
//                   className="item animate-slide-up cursor-pointer"
//                   style={{
//                     backgroundImage: `url(${service.image})`,
//                     backgroundSize: 'cover',
//                     backgroundPosition: 'center',
//                     backgroundRepeat: 'no-repeat'
//                   }}
//                   onError={(e) => {
//                     if (e.target.style.backgroundImage) {
//                       e.target.style.backgroundImage = `url(${fallbackImages[index % fallbackImages.length]})`;
//                     }
//                   }}
//                 >
//                   <div className="item-desc">
//                     <h3>{service.title}</h3>
//                     <p>{service.description}</p>
//                                         {service.serviceIcons.length > 0 && (
//                       <div className="service-features mt-2 text-sm opacity-80">
//                         <div className="flex flex-wrap gap-2">
//                           {service.serviceIcons.slice(0, 3).map((icon) => (
//                             <span key={icon.id} className="bg-white/20 px-2 py-1 rounded text-xs">
//                               {icon.title}
//                             </span>
//                           ))}
//                           {service.serviceIcons.length > 3 && (
//                             <span className="bg-white/20 px-2 py-1 rounded text-xs">
//                               +{service.serviceIcons.length - 3} more
//                             </span>
//                           )}
//                         </div>
//                       </div>
//                     )}

//                     {service.servicePackages.length > 0 && (
//                       <div className="service-packages mt-3">
//                         <div className="text-lg font-semibold text-white">
//                           Starting from ₹
//                           {Math.min(
//                             ...service.servicePackages.map((pkg) => parseFloat(pkg.amount))
//                           ).toLocaleString()}
//                         </div>
//                       </div>
//                     )}

//                     <div className="mt-4 text-center">
//                       <span className="inline-block px-4 py-2 bg-white text-gray-800 rounded hover:bg-gray-100 transition-colors">
//                         View Details
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </Slider>
//         </div>
//       ) : (
//         <div className="text-center py-12">
//           <i className="fas fa-concierge-bell text-gray-400 text-6xl mb-4"></i>
//           <h3 className="text-xl font-semibold text-gray-600 mb-2">No Services Available</h3>
//           <p className="text-gray-500">Check back later for our service offerings.</p>
//         </div>
//       )}

//       {services.length > 0 && (
//         <div className="text-center mt-8">
//           <a
//             href="/services"
//             className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm"
//           >
//             View All Services
//           </a>
//         </div>
//       )}
//     </section>
//   );
// };

// export default ServicesSection;

import React, { useState, useEffect, useRef } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../../src/assets/css/style.css";
import { useNavigate } from "react-router-dom";
import birthday1 from "../assets/images/img/birthday-1.jpg";
import catering1 from "../assets/images/img/catering-1.jpg";
import concert1 from "../assets/images/img/concert_1.jpg";
import decor1 from "../assets/images/img/decor-1.jpg";
import dj2 from "../assets/images/img/dj-2.jpg";
import event2 from "../assets/images/img/event-2.jpg";
import { getAllServices } from "../api/api";

const ServicesSection = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const sliderRef = useRef(null);
  const fallbackImages = [birthday1, catering1, concert1, decor1, dj2, event2];

  useEffect(() => {
    const elements = document.querySelectorAll(".animate-slide-up");
    if (!elements.length) return;

    const isInViewport = (el) => {
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.85 && rect.bottom >= 0;
    };

    const handleScroll = () => {
      elements.forEach((el) => {
        if (!el.classList.contains("animate") && isInViewport(el)) {
          el.classList.add("animate");
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Remove click handler completely
  // const handleServiceClick = () => {};

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await getAllServices();

        if (response.success && response.data) {
          const transformedServices = response.data.map((service, index) => ({
            id: service.id,
            title: service.title,
            description: service.short_description,
            image: service.small_image || service.banner_image || fallbackImages[index % fallbackImages.length],
            slug: service.slug,
            fullDescription: service.description,
            serviceIcons: service.ServiceIcons || [],
            servicePackages: service.ServicePackages || [],
          }));

          setServices(transformedServices);
        } else {
          throw new Error("Failed to fetch services");
        }
      } catch (err) {
        console.error("Error fetching services:", err);
        setError("Failed to load services. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  // Updated slider settings to match Owl Carousel behavior
  const sliderSettings = {
    dots: true,
    arrows: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    centerMode: true,
    variableWidth: true,
    centerPadding: '0',
    adaptiveHeight: true,
    swipe: true,
    draggable: true,
    autoplay: true,
    autoplaySpeed: 2000,
    pauseOnHover: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          variableWidth: true,
          centerMode: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          arrows: false,
          variableWidth: true,
          centerMode: true
        }
      }
    ]
  };

  if (loading) {
    return (
      <section className="bg-purple-100 service-section animate-slide-up">
        <div className="text-center mb-8">
          <h2 className="line-title">Platform Services</h2>
          <p>
            Our platform service connects event vendors with genuine clientele through a smart, curated event planning ecosystem designed to increase visibility, simplify discovery, and drive meaningful bookings.
          </p>
        </div>

        <div className="custom-carousel slick-carousel">
          <Slider {...sliderSettings} ref={sliderRef}>
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="item-container">
                <div className="item animate-slide-up animate-pulse">
                  <div className="bg-gray-300 w-full h-400 rounded-lg"></div>
                  <div className="item-desc">
                    <div className="h-6 bg-gray-400 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-400 rounded w-full mb-1"></div>
                    <div className="h-4 bg-gray-400 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-purple-100 service-section animate-slide-up">
        <div className="text-center mb-8">
          <h2 className="line-title">Platform Services</h2>
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-2xl mx-auto">
            <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
            <h3 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Services</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-purple-100 service-section animate-slide-up">
      <div className="text-center mb-8">
        <h2 className="line-title">Platform Services</h2>
        <p>

          Our platform service connects event vendors with genuine clientele through a smart, curated event planning ecosystem designed to increase visibility, simplify discovery, and drive meaningful bookings.
        </p>
      </div>

      {services.length > 0 ? (
        <div className="custom-carousel slick-carousel">
          <Slider {...sliderSettings} ref={sliderRef}>
            {services.map((service, index) => (
              <div key={service.id} className="item-container">
                <div
                  // Remove onClick completely
                  className="item animate-slide-up" // Remove cursor-pointer class
                  style={{
                    backgroundImage: `url(${service.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }}
                  onError={(e) => {
                    // Fallback for broken images
                    if (e.target.style.backgroundImage) {
                      e.target.style.backgroundImage = `url(${fallbackImages[index % fallbackImages.length]})`;
                    }
                  }}
                >
                  <div className="item-desc">
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>

                    {/* Optional: Show quick preview of features if needed */}
                    {service.serviceIcons.length > 0 && (
                      <div className="service-features mt-2 text-sm opacity-80">
                        <div className="flex flex-wrap gap-2">
                          {service.serviceIcons.slice(0, 3).map((icon) => (
                            <span key={icon.id} className="bg-white/20 px-2 py-1 rounded text-xs">
                              {icon.title}
                            </span>
                          ))}
                          {service.serviceIcons.length > 3 && (
                            <span className="bg-white/20 px-2 py-1 rounded text-xs">
                              +{service.serviceIcons.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {service.servicePackages.length > 0 && (
                      <div className="service-packages mt-3">
                        <div className="text-lg font-semibold text-white">
                          Starting from ₹
                          {Math.min(
                            ...service.servicePackages.map((pkg) => parseFloat(pkg.amount))
                          ).toLocaleString()}
                        </div>
                      </div>
                    )}

                    <div className="mt-4 text-center">
                      <span className="inline-block px-4 py-2 bg-gray-100 text-gray-500 rounded">
                        Details Coming Soon
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      ) : (
        <div className="text-center py-12">
          <i className="fas fa-concierge-bell text-gray-400 text-6xl mb-4"></i>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Services Available</h3>
          <p className="text-gray-500">Check back later for our service offerings.</p>
        </div>
      )}

      {services.length > 0 && (
        <div className="text-center mt-8">
          <span className="inline-block px-8 py-3 border border-gray-300 text-gray-400 uppercase tracking-wider text-sm">
            {/* View All Services */}
            Coming Soon
          </span>
        </div>
      )}
    </section>
  );
};

export default ServicesSection;