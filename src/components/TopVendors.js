import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMarketplaceListings } from "../api/api";

import venueImg from "../assets/images/img/venue--3.jpg";
import cateringImg from "../assets/images/img/catering-3.jpg";
import photographyImg from "../assets/images/img/photography-6.jpg";
import decorImg from "../assets/images/img/decor-1.jpg";
import djImg from "../assets/images/img/dj-4.jpg";
import floristImg from "../assets/images/img/Florists-1.jpg";
import { getAllBrands } from "../api/api";

const fallbackPartners = [
  {
    id: 1,
    name: "Taj Hotels",
    logo: "https://via.placeholder.com/200x80/351450/ffffff?text=Taj+Hotels"
  },
  {
    id: 2,
    name: "Le Meridien",
    logo: "https://via.placeholder.com/200x80/351450/ffffff?text=Le+Meridien"
  },
  {
    id: 3,
    name: "The Leela",
    logo: "https://via.placeholder.com/200x80/351450/ffffff?text=The+Leela"
  },
  {
    id: 4,
    name: "Ramada",
    logo: "https://via.placeholder.com/200x80/351450/ffffff?text=Ramada"
  },
  {
    id: 5,
    name: "Sara Hotels",
    logo: "https://via.placeholder.com/200x80/351450/ffffff?text=Sara+Hotels"
  },
];

const categoryMap = {
  "Venues & Spaces": {
    name: "Venue",
    color: "bg-blue-100 text-blue-800"
  },
  "Catering": {
    name: "Catering",
    color: "bg-green-100 text-green-800"
  },
  "Photography": {
    name: "Photography",
    color: "bg-purple-100 text-purple-800"
  },
  "Decoration": {
    name: "Decoration",
    color: "bg-pink-100 text-pink-800"
  },
  "Entertainment": {
    name: "Entertainment",
    color: "bg-yellow-100 text-yellow-800"
  },
  "Florist": {
    name: "Florist",
    color: "bg-red-100 text-red-800"
  }
};

const TopVendors = () => {
  const navigate = useNavigate();
  const [brands, setBrands] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [listingsError, setListingsError] = useState(null);

  const filters = {
    page: 1,
    limit: 6,
    search: "",
    category_id: "",
    location_id: "",
    min_price: "",
    max_price: "",
    rating: "",
    promoted: "",
    sort: "highest_rated"
  };

  const handleViewAllVendors = () => {
    navigate("/vendor-marketplace");
  };

  const handleViewDetails = (slug) => {
    navigate(`/vendor-details/${slug}`);
  };

  const fetchMarketplaceListings = async () => {
    try {
      setListingsLoading(true);
      const response = await getMarketplaceListings(filters);

      if (response.status) {
        setListings(response.items || []);
        setListingsError(null);
      } else {
        throw new Error(response.message || 'Failed to fetch listings');
      }
    } catch (err) {
      console.error('Error fetching marketplace listings:', err);
      setListingsError('Failed to load vendors. Using featured vendors instead.');
      setListings([]);
    } finally {
      setListingsLoading(false);
    }
  };

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        setLoading(true);
        const response = await getAllBrands();

        if (response.success) {
          if (response.data && response.data.items && response.data.items.length > 0) {
            setBrands(response.data.items);
          } else {
            setBrands(fallbackPartners);
          }
        } else {
          throw new Error(response.message || 'Failed to fetch brands');
        }
      } catch (err) {
        console.error('Error fetching brands:', err);
        setError('Failed to load partners. Using featured partners instead.');
        setBrands(fallbackPartners);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
  }, []);

  useEffect(() => {
    fetchMarketplaceListings();
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes scroll {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
      .partners-track {
        animation: scroll 30s linear infinite;
      }
      .partners-track:hover {
        animation-play-state: paused;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const getCategoryInfo = (listing) => {
    if (listing.categories && listing.categories.length > 0) {
      const categoryTitle = listing.categories[0].title;
      return categoryMap[categoryTitle] || {
        name: categoryTitle,
        color: "bg-gray-100 text-gray-800"
      };
    }
    return { name: "Vendor", color: "bg-gray-100 text-gray-800" };
  };

  const getDisplayImage = (listing) => {
    return listing.feature_image_url ||
      listing.banner_image_url ||
      (listing.gallery_images_url && listing.gallery_images_url[0]) ||
      getFallbackImage(listing);
  };

  const getFallbackImage = (listing) => {
    const categoryInfo = getCategoryInfo(listing);
    const categoryName = categoryInfo.name.toLowerCase();

    const fallbackImages = {
      venue: venueImg,
      catering: cateringImg,
      photography: photographyImg,
      decoration: decorImg,
      entertainment: djImg,
      florist: floristImg
    };

    return fallbackImages[categoryName] || venueImg;
  };

  const displayPartners = brands.length > 0 ? brands : fallbackPartners;
  const displayListings = listings.length > 0 ? listings : [];

  return (
    <>
      <section id="top-vendors" className="py-20 bg-white animate-slide-up">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-light mb-4 playfair">Top Vendors</h2>
            <div className="w-24 h-1 mx-auto" style={{ backgroundColor: "var(--accent-color-1)" }}></div>
            <p className="mt-6 max-w-2xl mx-auto text-gray-600">
              Highlights of our top-rated vendors who deliver their exclusive services.
            </p>
          </div>

          {listingsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="vendor-cards bg-white rounded-lg shadow-sm overflow-hidden animate-pulse">
                  <div className="w-full h-48 bg-gray-300"></div>
                  <div className="p-6 text-left">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded mb-4"></div>
                    <div className="h-3 bg-gray-300 rounded mb-2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {listingsError && (
                <div className="text-center mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-700">
                    <i className="fas fa-exclamation-triangle mr-2"></i>
                    {listingsError}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {displayListings.length > 0 ? (
                  displayListings.map((listing) => {
                    const categoryInfo = getCategoryInfo(listing);
                    return (
                      <div
                        key={listing.id}
                        className="vendor-cards bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-300 hover:shadow-xl"
                      >
                        <div className="relative">
                          <img
                            src={getDisplayImage(listing)}
                            alt={listing.title}
                            className="w-full h-48 object-cover"
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              e.target.src = getFallbackImage(listing);
                            }}
                          />
                          {listing.avgRating ? (
                            <div className="absolute top-4 right-4 bg-yellow-400 text-gray-900 text-sm font-bold px-2 py-1 rounded">
                              {listing.avgRating} <i className="fas fa-star"></i>
                            </div>
                          ) : null}
                          {/* {listing.tags && listing.tags.includes("Popular") && (
                            <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                              Popular
                            </div>
                          )} */}
                        </div>
                        <div className="p-6 text-left">
                          <div className=" justify-between items-start mb-2">
                            <h3 className="text-xl font-semibold">{listing.title}</h3>
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded ${categoryInfo.color}`}>
                              {categoryInfo.name}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-4 text-left">
                            {listing.short_description
                              ? listing.short_description.split(' ').slice(0, 20).join(' ') + (listing.short_description.split(' ').length > 20 ? '...' : '')
                              : (listing.description
                                ? listing.description.replace(/<[^>]*>/g, '').split(' ').slice(0, 20).join(' ') +
                                (listing.description.replace(/<[^>]*>/g, '').split(' ').length > 20 ? '...' : '')
                                : 'No description available'
                              )
                            }
                          </p>
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-gray-500 text-sm block">
                                {listing.location?.title || 'N/A'}
                              </span>
                              {/* {listing.starting_price && (
                                <span className="text-green-600 font-semibold text-sm">
                                  Starts from ₹{listing.starting_price.toLocaleString()}
                                </span>
                              )} */}
                            </div>
                            <button
                              onClick={() => handleViewDetails(listing.slug || listing.id)}
                              className="text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full text-center py-12">
                    <p className="text-gray-500 text-lg">No vendors found at the moment.</p>
                  </div>
                )}
              </div>
            </>
          )}

          <div className="text-center mt-12">
            <button
              onClick={handleViewAllVendors}
              className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm cursor-pointer"
            >
              View All Vendors
            </button>
          </div>
        </div>
      </section>

      {/* <section id="industry-partners" className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-light mb-4 playfair">
              Partnered with the best in the industry
            </h2>
            <div
              className="w-24 h-1 mx-auto mb-6"
              style={{ backgroundColor: "var(--accent-color-1)" }}
            ></div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center space-x-8">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="w-32 h-16 bg-gray-300 rounded animate-pulse"></div>
              ))}
            </div>
          ) : (
            <>
              {error && (
                <div className="text-center mb-4">
                  <p className="text-yellow-600 text-sm">
                    <i className="fas fa-info-circle mr-1"></i>
                    {error}
                  </p>
                </div>
              )}

              <div className="partners-slider overflow-hidden">
                <div className="partners-track flex">
                  {[...displayPartners, ...displayPartners].map((partner, index) => (
                    <div key={`${partner.id || partner.name}-${index}`} className="partner-logo flex-shrink-0 mx-8">
                      <img
                        src={partner.logo || partner.image || `https://via.placeholder.com/200x80/351450/ffffff?text=${encodeURIComponent(partner.name || 'Partner')}`}
                        alt={partner.name || 'Partner'}
                        className="h-16 object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
                        onError={(e) => {
                          e.target.src = `https://via.placeholder.com/200x80/351450/ffffff?text=${encodeURIComponent(partner.name || 'Partner')}`;
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {brands.length === 0 && !loading && (
                <div className="text-center mt-4">
                  <p className="text-gray-500 text-sm">
                    <i className="fas fa-star mr-1"></i>
                    Featured industry partners
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section> */}
    </>
  );
};

export default TopVendors;