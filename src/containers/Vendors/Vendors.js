import React, { useState, useEffect } from "react";
import '../../containers/Vendors/Vendors.css';
import { getMarketplaceListings,getLocations  } from "../../api/api";
import { Link } from "react-router-dom";
import { useParams } from 'react-router-dom';

const Vendors = () => {
    const { slug } = useParams(); 
    const [showFilters, setShowFilters] = useState(false);
    const [activeCategory, setActiveCategory] = useState("all");
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("popular");
 const [locations, setLocations] = useState([]);
    const [locationsLoading, setLocationsLoading] = useState(true);
    const [selectedLocation, setSelectedLocation] = useState("");
        const [selectedRating, setSelectedRating] = useState("");
    const toggleFilters = () => {
        setShowFilters(!showFilters);
    };

    const handleCategoryFilter = (category) => {
        setActiveCategory(category);
    };

      const fetchLocations = async () => {
        try {
            setLocationsLoading(true);
            const response = await getLocations();
            
            if (response.success && response.data && response.data.items) {
                setLocations(response.data.items);
            } else {
                setLocations([]);
            }
        } catch (error) {
            console.error("Error fetching locations:", error);
            setLocations([]);
        } finally {
            setLocationsLoading(false);
        }
    };


       const fetchListings = async () => {
        try {
            setLoading(true);
            
            // Build filter parameters
            const filters = {
                page: 1,
                limit: 20,
                search: searchQuery,
                sort: sortBy
            };

            // If slug is present, add category filter
            if (slug && slug !== 'vendor-marketplace') {
                filters.category_id = slug;
            }

            // If active category is selected from sidebar, use that
            if (activeCategory !== "all" && !slug) {
                filters.search = activeCategory;
            }

            if (selectedLocation) {
                filters.location_id = selectedLocation;
            }

            if (selectedRating) {
                filters.rating = selectedRating;
            }

            const response = await getMarketplaceListings(filters);

            if (response?.items) {
                setVendors(response.items);
            } else {
                setVendors([]);
            }
        } catch (error) {
            console.error("Error fetching marketplace listings:", error);
            setVendors([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (slug && slug !== 'vendor-marketplace') {
            const categoryFromSlug = slug.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            
            setActiveCategory(categoryFromSlug);
        } else {
            setActiveCategory("all");
        }
    }, [slug]);

    // Fetch locations on component mount
    useEffect(() => {
        fetchLocations();
    }, []);

    // Fetch vendors when filters change
    useEffect(() => {
        fetchListings();
    }, [slug, activeCategory, searchQuery, sortBy, selectedLocation,selectedRating]);


    const categories = [
        { id: "all", name: "All Vendors", icon: "fa-star" },
        { id: "venue", name: "Venues", icon: "fa-building" },
        { id: "catering", name: "Catering", icon: "fa-utensils" },
        { id: "photography", name: "Photography", icon: "fa-camera" },
        { id: "decor", name: "Decor", icon: "fa-palette" },
        { id: "entertainment", name: "Entertainment", icon: "fa-music" },
        { id: "beauty", name: "Beauty", icon: "fa-spa" },
        { id: "planning", name: "Planning", icon: "fa-clipboard-list" }
    ];

    const handleSearch = (e) => {
        e.preventDefault();
    };

    
    const handleLocationChange = (e) => {
        setSelectedLocation(e.target.value);
    };

    
    const handleSortChange = (e) => {
        setSortBy(e.target.value);
    };

    const getPageTitle = () => {
        if (slug && slug !== 'vendor-marketplace') {
            const categoryName = slug.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            return `Find ${categoryName} Vendors`;
        }
        return "Find Your Perfect Event Vendors";
    };

    const getPageSubtitle = () => {
        if (slug && slug !== 'vendor-marketplace') {
            const categoryName = slug.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            return `Discover the best ${categoryName.toLowerCase()} vendors for your event`;
        }
        return "Explore a handpicked selection of vendors for venues, photography, catering, videography, and decor to make your event truly graceful & unforgettable.";
    };

    return (
        <>
            <section className="marketplace-hero">
                <div className="container mx-auto px-6">
                    <div className="text-center relative z-10">
                        <h1 className="text-4xl md:text-5xl font-light mb-4 playfair">
                            {getPageTitle()}
                        </h1>

                        <p className="text-xl max-w-2xl mx-auto opacity-90 mb-8">
                            {getPageSubtitle()}
                        </p>

                        <div className="search-container">
                            <form onSubmit={handleSearch} className="search-box flex">
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search for vendors, services, or locations..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <button type="submit" className="search-btn">
                                    Search
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-10">
                <div className="container mx-auto px-6 text-left">
                    <div className="flex flex-col lg:flex-row gap-8">
                        <div className="lg:w-1/4">
                            <button
                                className="mobile-filters-btn lg:hidden"
                                onClick={toggleFilters}
                            >
                                <i className="fas fa-filter"></i> Show Filters
                            </button>

                            <div
                                className={`filter-section ${showFilters ? 'block' : 'hidden'} lg:block`}
                                id="filtersSidebar"
                            >
                                <div className="filter-group">
                                    <div className="filter-title">
                                        <i className="fas fa-th-large"></i> Categories
                                    </div>
                                    <div className="category-filters">
                                        {categories.map((cat) => (
                                            <div
                                                key={cat.id}
                                                className={`category-filter ${activeCategory === cat.id ? 'active' : ''}`}
                                                data-category={cat.id}
                                                onClick={() => handleCategoryFilter(cat.id)}
                                            >
                                                <i className={`fas ${cat.icon}`}></i> {cat.name}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                                        {/* Location Filter - Dynamic from API */}
                                <div className="filter-group">
                                    <div className="filter-title">
                                        <i className="fas fa-map-marker-alt"></i> Location
                                    </div>
                                    {locationsLoading ? (
                                        <div className="text-center py-2">
                                            <div className="text-sm text-gray-500">Loading locations...</div>
                                        </div>
                                    ) : (
                                        <select 
                                            className="w-full p-3 border border-gray-300 rounded-lg"
                                            value={selectedLocation}
                                            onChange={handleLocationChange}
                                        >
                                            <option value="">All Locations</option>
                                            {locations.map((location) => (
                                                <option key={location.id} value={location.id}>
                                                    {location.title}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>


                                <div className="filter-group">
                                    <div className="filter-title">
                                        <i className="fas fa-rupee-sign"></i> Budget
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="50000000"
                                        defaultValue="5000000"
                                        className="range-slider"
                                    />
                                    <div className="range-values">
                                        <span>₹0</span>
                                        <span>₹5,00,00,000+</span>
                                    </div>
                                </div>

                                <div className="filter-group">
                                    <div className="filter-title">
                                        <i className="fas fa-star"></i> Rating
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center">
                                            <input type="checkbox" id="rating5" className="mr-2" />
                                            <label htmlFor="rating5" className="flex items-center">
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                {/* <span className="ml-1">& above</span> */}
                                            </label>
                                        </div>
                                        <div className="flex items-center">
                                            <input type="checkbox" id="rating4" className="mr-2" />
                                            <label htmlFor="rating4" className="flex items-center">
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="far fa-star text-yellow-400 mr-1"></i>
                                                {/* <span className="ml-1">& above</span> */}
                                            </label>
                                        </div>
                                        <div className="flex items-center">
                                            <input type="checkbox" id="rating3" className="mr-2" />
                                            <label htmlFor="rating3" className="flex items-center">
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="fas fa-star text-yellow-400 mr-1"></i>
                                                <i className="far fa-star text-yellow-400 mr-1"></i>
                                                <i className="far fa-star text-yellow-400 mr-1"></i>
                                                {/* <span className="ml-1">& above</span> */}
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <button className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors">
                                    Apply Filters
                                </button>
                            </div>
                        </div>

                        <div className="lg:w-3/4">
                            <div className="results-header">
                                <div className="results-count">
                                    {loading ? (
                                        ""
                                    ) : (
                                        `Showing ${vendors.length} vendors`
                                    )}
                                    {slug && slug !== 'vendor-marketplace' && (
                                        <span className="ml-2 text-purple-600">
                                            in {slug.split('-').map(word => 
                                                word.charAt(0).toUpperCase() + word.slice(1)
                                            ).join(' ')}
                                        </span>
                                    )}
                                </div>

                                <div className="sort-options">
                                    <span className="sort-label">Sort by:</span>
                                    <select 
                                        className="sort-select"
                                        value={sortBy}
                                        onChange={handleSortChange}
                                    >
                                        <option value="popular">Most Popular</option>
                                        <option value="highest_rated">Highest Rated</option>
                                        <option value="lowest_price">Price: Low to High</option>
                                        <option value="highest_price">Price: High to Low</option>
                                        <option value="newest">Newest First</option>
                                    </select>
                                </div>
                            </div>

                            {loading ? (
                                <div className="text-center py-10">
                                    {/* <div className="text-xl">Loading vendors...</div> */}
                                </div>
                            ) : (
                                <>
                                    <div className="vendors-grid">
                                        {vendors.map((vendor) => (
                                            <div
                                                key={vendor.id}
                                                className="vendors-card"
                                            >
                                                <div className="vendors-image">
                                                    <img
                                                        src={vendor.feature_image_url}
                                                        alt={vendor.title}
                                                    />

                                                    {vendor.tags?.[0] && (
                                                        <div className="vendors-badge">{vendor.tags[0]}</div>
                                                    )}

                                                    <button className="quicks-view-btn" data-vendor={vendor.id}>
                                                        Quick View
                                                    </button>
                                                </div>

                                                <div className="vendor-infos">
                                                    <div className="vendors-category">
                                                        {vendor.categories?.map(c => c.title).join(", ")}
                                                    </div>

                                                    <h3 className="vendors-name">{vendor.title}</h3>

                                                    <div className="vendors-location">
                                                        <i className="fas fa-map-marker-alt"></i>
                                                        {vendor.location?.title}
                                                    </div>

                                                    <p
                                                        className="vendors-description"
                                                    >
                                                        {vendor.description?.replace(/<[^>]+>/g, '').slice(0, 100)}...
                                                    </p>

                                                    <div className="vendors-features">
                                                        {vendor.features?.slice(0, 3).map((feature, index) => (
                                                            <span key={index} className="vendors-feature">
                                                                {feature}
                                                            </span>
                                                        ))}
                                                    </div>

                                                    <div className="vendors-actions">
                                                        <div className="vendors-price">
                                                            Starting at ₹{vendor.starting_price}
                                                        </div>
                                                        <Link to={`/vendors-details/${vendor.slug}`} className="vendors-btn">
                                                            View Details
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {vendors.length === 0 && (
                                        <div className="text-center py-10">
                                            <i className="fas fa-search text-4xl text-gray-400 mb-4"></i>
                                            <h3 className="text-xl font-semibold text-gray-600 mb-2">
                                                No vendors found
                                            </h3>
                                            <p className="text-gray-500">
                                                {slug ? 
                                                    `No vendors found for this category. Try browsing all vendors.` : 
                                                    `Try selecting a different category or adjusting your filters.`
                                                }
                                            </p>
                                            {slug && (
                                                <Link 
                                                    to="/vendor-marketplace" 
                                                    className="inline-block mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                                                >
                                                    Browse All Vendors
                                                </Link>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}

                            {/* Pagination */}
                            {vendors.length > 0 && (
                                <div className="pagination">
                                    <button className="pagination-btn">
                                        <i className="fas fa-chevron-left"></i>
                                    </button>
                                    <button className="pagination-btn active">1</button>
                                    <button className="pagination-btn">2</button>
                                    <button className="pagination-btn">3</button>
                                    <button className="pagination-btn">4</button>
                                    <button className="pagination-btn">5</button>
                                    <button className="pagination-btn">
                                        <i className="fas fa-chevron-right"></i>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Vendors;