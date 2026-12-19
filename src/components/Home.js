import React, { useState, useEffect } from "react";
import { FaChevronDown } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import bannerVideo from "../assets/videos/eve-1.mp4";
import { getHomePageData } from "../api/api";

const Home = () => {
  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getHomePageData();
                if (response.success && response.data) {
          setHomeData(response.data);
        } else if (response.banner_title && response.banner_short_desc) {
          setHomeData(response);
        } else if (response.data?.banner_title && response.data?.banner_short_desc) {
          setHomeData(response.data);
        } else {
          console.error("Unexpected API response structure:", response);
        }
      } catch (error) {
        console.error("Error fetching home data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleScrollToSection = (sectionId) => {
    const section = document.querySelector(sectionId);
    if (section) section.scrollIntoView({ behavior: "smooth" });
  };

  const handleNavigateToAbout = () => navigate('/about-us');
  const handleNavigateToContact = () => navigate('/contact-us');

  const bannerTitle = homeData?.banner_title;
  const bannerDescription = homeData?.banner_short_desc;

  if (loading) {
    return (
      <section id="home" className="relative h-screen overflow-hidden bg-gray-900 flex items-center justify-center">
        <div className="text-white">
        </div>
      </section>
    );
  }

  if (!homeData && !loading) {
    return (
      <section id="home" className="relative h-screen overflow-hidden bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-red-400 mb-2">No data available</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-white text-gray-900 rounded hover:bg-gray-200"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="relative h-screen overflow-hidden">
      <div className="absolute inset-0">
        <video autoPlay muted loop playsInline className="w-full h-full object-cover">
          <source src={bannerVideo} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/70"></div>
      </div>

      <div className="relative h-full flex flex-col justify-center items-center text-center px-6">
        {bannerTitle ? (
          <h1 className="text-5xl md:text-7xl font-light text-white mb-6 font-playfair animate-fade-in">
            {bannerTitle}
          </h1>
        ) : (
          <h1 className="text-5xl md:text-7xl font-light text-white mb-6 font-playfair animate-fade-in">
          </h1>
        )}
        
        {bannerDescription ? (
          <p className="text-xl md:text-2xl text-white mb-10 max-w-2xl animate-slide-up">
            {bannerDescription}
          </p>
        ) : (
          <p className="text-xl md:text-2xl text-white mb-10 max-w-2xl animate-slide-up">
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-4 animate-slide-up">
          <button
            onClick={handleNavigateToAbout}
            className="px-8 py-3 bg-transparent border-2 border-white text-white hover:bg-white hover:text-gray-900 transition-all duration-300 uppercase tracking-wider text-sm font-medium"
          >
            Explore Platform
          </button>
          <button
            onClick={handleNavigateToContact}
            className="px-8 py-3 bg-white text-gray-900 hover:bg-transparent hover:text-black border-2 border-white transition-all duration-300 uppercase tracking-wider text-sm font-medium"
          >
            Get In Touch
          </button>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <button
          onClick={() => handleScrollToSection("#platform")}
          className="text-white text-2xl bg-transparent border-none cursor-pointer"
          aria-label="Scroll down"
        >
          <FaChevronDown />
        </button>
      </div>
    </section>
  );
};

export default Home;