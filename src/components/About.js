import React, { useEffect, useState } from "react";
import { getAboutPageData } from "../api/api";

const About = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAboutPageData = async () => {
      try {
        const response = await getAboutPageData();        
        if (response.success && response.data) {
          setAboutData(response.data);
        } else if (response.about_page_title) {
          setAboutData(response);
        } else if (response.data?.about_page_title) {
          setAboutData(response.data);
        } else {
          console.error("Unexpected API response structure in About page:", response);
        }
      } catch (error) {
        console.error("Error fetching about page data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAboutPageData();
  }, []);

  const handleExploreClick = () => {
    const ourStoryElement = document.getElementById('our-story');
    if (ourStoryElement) {
      ourStoryElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  if (loading) {
    return (
      <section className="about-hero">
        <div className="container mx-auto px-6">
          <div className="text-center relative z-10 py-20">
            <div className="animate-pulse">
              <div className="h-12 bg-gray-300 rounded w-48 mx-auto mb-6"></div>
              <div className="h-6 bg-gray-300 rounded w-3/4 mx-auto mb-4"></div>
              <div className="h-6 bg-gray-300 rounded w-2/3 mx-auto mb-4"></div>
              <div className="h-10 bg-gray-300 rounded w-40 mx-auto"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Format description with line breaks
  const formatDescription = (text) => {
    if (!text) return "";
    return text.split('\r\n\r\n').map((paragraph, index) => (
      <React.Fragment key={index}>
        <p className="mb-4">{paragraph}</p>
        {index < text.split('\r\n\r\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <section className="about-hero">
      <div className="container mx-auto px-6">
        <div className="text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-light mb-6 playfair">ABOUT US</h1>
      
          
          {/* Description from API */}
          {aboutData?.about_page_desc ? (
            <div className="text-lg md:text-xl max-w-4xl mx-auto opacity-90 mb-6 text-center">
            {formatDescription(aboutData.about_page_desc)}
            </div>
          ) : null}
          
          <div className="mt-8">
            <button
              onClick={handleExploreClick}
              className="inline-block px-8 py-3 bg-white text-purple-800 font-medium rounded-full hover:bg-gray-100 transition-all duration-300 cursor-pointer"
            >
              Explore Our Story
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;