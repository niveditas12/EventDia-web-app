import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllTeams, getAboutPageData } from '../api/api'; // Adjust import path as needed

const Teams = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [aboutPageData, setAboutPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [teamLoading, setTeamLoading] = useState(true);
  const [aboutLoading, setAboutLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const teamResponse = await getAllTeams();
        if (teamResponse.success && teamResponse.data && teamResponse.data.items) {
          setTeamMembers(teamResponse.data.items);
        } else {
          throw new Error('Failed to fetch teams data');
        }
        setTeamLoading(false);
        
        const aboutResponse = await getAboutPageData();
        
        if (aboutResponse.success && aboutResponse.data) {
          setAboutPageData(aboutResponse.data);
        } else if (aboutResponse.about_page_last_section_title) {
          setAboutPageData(aboutResponse);
        } else if (aboutResponse.data?.about_page_last_section_title) {
          setAboutPageData(aboutResponse.data);
        } else {
          console.warn("No about page data found for last section");
        }
        setAboutLoading(false);
        
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data. Please try again later.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!teamLoading && !aboutLoading) {
      setLoading(false);
    }
  }, [teamLoading, aboutLoading]);

  const createMarkup = (htmlContent) => {
    return { __html: htmlContent };
  };

  const getSocialIcon = (platform) => {
    switch (platform) {
      case 'facebookLink':
        return 'fab fa-facebook-f';
      case 'linkedinLink':
        return 'fab fa-linkedin-in';
      case 'instagramLink':
        return 'fab fa-instagram';
      default:
        return 'fas fa-link';
    }
  };

  // Function to get platform name for aria-label
  const getPlatformName = (platform) => {
    switch (platform) {
      case 'facebookLink':
        return 'Facebook';
      case 'linkedinLink':
        return 'LinkedIn';
      case 'instagramLink':
        return 'Instagram';
      default:
        return 'Social Media';
    }
  };

  // Filter social links - only include non-empty and non-twitter links
  const getFilteredSocialLinks = (member) => {
    return [
      { platform: 'linkedinLink', url: member.linkedinLink },
      { platform: 'facebookLink', url: member.facebookLink },
      { platform: 'instagramLink', url: member.instagramLink }
    ].filter(link => link.url && link.url.trim() !== '');
  };

  if (loading) {
    return (
      <section className="team-section py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="section-title text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Meet Our Team</h2>
            <div className="title-divider w-20 h-1 bg-purple-600 mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              The passionate individuals behind Eventdia's success
            </p>
          </div>
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading team members...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="team-section py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="section-title text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Meet Our Team</h2>
            <div className="title-divider w-20 h-1 bg-purple-600 mx-auto mb-4"></div>
          </div>
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <p className="text-red-600 text-lg mb-4">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="team-section py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="section-title text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Meet Our Team</h2>
            <div className="title-divider w-20 h-1 bg-purple-600 mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              The passionate individuals behind Eventdia's success
            </p>
          </div>

          {teamMembers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No team members found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teamMembers.map((member, index) => {
                const socialLinks = getFilteredSocialLinks(member);

                return (
                  <div
                    key={member.id}
                    className=""
                    data-aos-delay={(index * 100).toString()}
                  >
                    <div className="team-card bg-white rounded-lg shadow-lg overflow-hidden border border-gray-100">
                      <div className="team-image">
                        <img
                          src={member.image}
                          alt={member.name}
                          className="w-full h-64 object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80';
                          }}
                        />
                      </div>
                      <div className="team-info p-6">
                        <h4 className="text-xl font-semibold text-gray-800 mb-1">{member.name}</h4>
                        <p className="position-text font-medium mb-3">{member.designation}</p>
                        <div 
                          className="text-sm mb-4 leading-relaxed"
                          dangerouslySetInnerHTML={createMarkup(member.description)}
                        />
                        {socialLinks.length > 0 && (
                          <div className="team-social mt-3 flex space-x-3">
                            {socialLinks.map((social, socialIndex) => (
                              <a 
                                key={socialIndex}
                                href={social.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-500 hover:text-purple-600 transition-colors duration-300"
                                aria-label={`Visit ${member.name}'s ${getPlatformName(social.platform)} profile`}
                                title={`Visit ${member.name}'s ${getPlatformName(social.platform)} profile`}
                              >
                                <i className={getSocialIcon(social.platform)}></i>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-6 text-center">
          {aboutPageData?.about_page_last_section_title ? (
            <h2 className="text-3xl md:text-4xl font-light mb-6 playfair-display">
              {aboutPageData.about_page_last_section_title}
            </h2>
          ) : null}
          
          {aboutPageData?.about_page_last_section_desc ? (
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              {aboutPageData.about_page_last_section_desc}
            </p>
          ) : null}
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/contact-us"
              className="px-8 py-3 bg-purple-700 text-white rounded-full hover:bg-purple-800 transition-colors duration-300 no-underline"
              style={{ textDecoration: "none" }}
            >
              Get In Touch
            </Link>
            <Link
              to="/signup" 
              className="px-8 py-3 border border-purple-700 text-purple-700 rounded-full hover:bg-purple-700 hover:text-white transition-colors duration-300 no-underline"
              style={{ textDecoration: "none" }}
            >
              Join as Vendor
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default Teams;