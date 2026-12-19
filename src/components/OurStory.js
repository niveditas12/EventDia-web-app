import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAboutPageData } from "../api/api";
import { getToken } from '../utils/auth';

const OurStory = () => {
  const [storyData, setStoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);


  useEffect(() => {
    const token = getToken();
    setIsLoggedIn(!!token); // Set to true if token exists, false otherwise
  }, []);

  useEffect(() => {
    const fetchStoryData = async () => {
      try {
        const response = await getAboutPageData();

        if (response.success && response.data) {
          setStoryData(response.data);
        } else if (response.our_story_title) {
          setStoryData(response);
        } else if (response.data?.our_story_title) {
          setStoryData(response.data);
        } else {
          console.error("Unexpected API response structure in OurStory:", response);
        }
      } catch (error) {
        console.error("Error fetching story data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStoryData();
  }, []);

  if (loading) {
    return (
      <section id="our-story" className="story-section py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-48 mx-auto mb-4"></div>
            <div className="h-1 bg-gray-300 rounded w-20 mx-auto mb-4"></div>
            <div className="h-6 bg-gray-300 rounded w-64 mx-auto mb-12"></div>

            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="w-full lg:w-1/2">
                <div className="h-64 bg-gray-300 rounded-lg"></div>
              </div>
              <div className="w-full lg:w-1/2 space-y-4">
                <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded w-full"></div>
                <div className="h-4 bg-gray-300 rounded w-full"></div>
                <div className="h-4 bg-gray-300 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="our-story" className="story-section py-16 bg-gray-50">
      <div className="container mx-auto px-6">
        <div className="section-title text-center mb-12">
          {storyData?.our_story_title ? (
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              {storyData.our_story_title}
            </h2>
          ) : null}

          <div className="title-divider w-20 h-1 bg-purple-600 mx-auto mb-4"></div>

          {storyData?.our_story_sub_title ? (
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {storyData.our_story_sub_title}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="w-full lg:w-1/2">
            <div className="story-image rounded-lg overflow-hidden shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80"
                alt="Eventdia Team"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          <div className="w-full lg:w-1/2">
            <div className="story-content text-left">
              {storyData?.our_story_content_heading ? (
                <h3 className="text-3xl font-semibold text-gray-800 mb-6">
                  {storyData.our_story_content_heading}
                </h3>
              ) : null}

              {storyData?.our_story_content_desc ? (
                <div
                  className="text-gray-600 mb-4 leading-relaxed prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: storyData.our_story_content_desc }}
                />
              ) : null}

              {!isLoggedIn && (
                <div className="mt-8">
                  <Link
                    to="/signup"
                    className="join-btn inline-flex items-center font-medium hover:text-purple-800 transition-colors duration-300"
                  >
                    Join Our Journey
                    <svg
                      className="w-4 h-4 ml-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  </Link>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurStory;