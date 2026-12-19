import React, { useState, useEffect, useRef } from "react";
import "../../containers/Vendors/Vendor.css";
import { getMarketplaceListings, getLocations, getAllCategories, toggleFavourite } from "../../api/api";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import toast, { Toaster } from 'react-hot-toast';

const Vendor = () => {
    const { slug } = useParams();
    const navigate = useNavigate();

    const [vendors, setVendors] = useState([]);
    const [locations, setLocations] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [locationsLoading, setLocationsLoading] = useState(true);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [filteredVendors, setFilteredVendors] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedLocation, setSelectedLocation] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [sortBy, setSortBy] = useState("popular");
    const [selectedRating, setSelectedRating] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [selectedCount, setSelectedCount] = useState(0);

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(9);
    const [totalVendors, setTotalVendors] = useState(0);

    const categoriesListRef = useRef(null);
    
    const fetchCategories = async () => {
        try {
            setCategoriesLoading(true);
            const response = await getAllCategories();

            if (response.success && response.data && response.data.items) {
                const formattedCategories = response.data.items.map(category => ({
                    id: category.id.toString(),
                    name: category.title,
                    icon: 'fas fa-th-large',
                    image: category.image,
                    count: 0,
                    active: false,
                    slug: category.slug,
                    subcategories: category.subcategories || []
                }));
                const allCategories = [
                    {
                        id: "all",
                        name: 'All Vendor',
                        icon: 'fas fa-star',
                        image: null,
                        count: 0,
                        active: !slug,
                        slug: 'all',
                        subcategories: []
                    },
                    ...formattedCategories.map(cat => ({
                        ...cat,
                        active: cat.slug === slug
                    }))
                ];

                setCategories(allCategories);

                if (slug) {
                    const categoryFromSlug = allCategories.find(cat => cat.slug === slug);
                    if (categoryFromSlug) {
                        setSelectedCategory(categoryFromSlug.id);
                    }
                } else {
                    setSelectedCategory("all");
                }
            } else {
                console.warn("Unexpected categories response structure:", response);
                setCategories([]);
            }
        } catch (error) {
            console.error("Error fetching categories:", error);
            const fallbackCategories = [
                { id: "all", name: 'All Vendors', icon: 'fas fa-star', count: 0, active: !slug, slug: 'all' },
                { id: "venue", name: 'Venues', icon: 'fas fa-building', count: 0, active: slug === 'venue', slug: 'venue' },
                { id: "catering", name: 'Catering', icon: 'fas fa-utensils', count: 0, active: slug === 'catering', slug: 'catering' },
                { id: "photography", name: 'Photography', icon: 'fas fa-camera', count: 0, active: slug === 'photography', slug: 'photography' },
                { id: "decor", name: 'Decor', icon: 'fas fa-palette', count: 0, active: slug === 'decor', slug: 'decor' },
                { id: "entertainment", name: 'Entertainment', icon: 'fas fa-music', count: 0, active: slug === 'entertainment', slug: 'entertainment' },
                { id: "beauty", name: 'Beauty', icon: 'fas fa-spa', count: 0, active: slug === 'beauty', slug: 'beauty' },
                { id: "planning", name: 'Planning', icon: 'fas fa-clipboard-list', count: 0, active: slug === 'planning', slug: 'planning' }
            ];
            setCategories(fallbackCategories);

            if (slug) {
                const categoryFromSlug = fallbackCategories.find(cat => cat.slug === slug);
                if (categoryFromSlug) {
                    setSelectedCategory(categoryFromSlug.id);
                }
            } else {
                setSelectedCategory("all");
            }
        } finally {
            setCategoriesLoading(false);
        }
    };

    const fetchLocations = async () => {
        try {
            setLocationsLoading(true);
            const response = await getLocations();

            if (response.success && response.data && response.data.items) {
                setLocations(response.data.items);
            } else if (response.items) {
                setLocations(response.items);
            } else {
                console.warn("Unexpected locations response structure:", response);
                setLocations([]);
            }
        } catch (error) {
            console.error("Error fetching locations:", error);
            setLocations([]);
        } finally {
            setLocationsLoading(false);
        }
    };

    const getPageTitle = () => {
        if (!slug) {
            return "All Vendors - Find Your Perfect Event Vendors";
        }
        if (slug && slug !== 'vendor-marketplace') {
            const categoryName = slug.split('-').map(word =>
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
            return `${categoryName} Vendors`;
        }
        return "Find Your Perfect Event Vendors";
    };

    const fetchVendors = async () => {
        try {
            setLoading(true);

            const filters = {
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm,
                sort: sortBy
            };

            if (slug) {
                const categoryFromSlug = categories.find(cat => cat.slug === slug);
                if (categoryFromSlug && categoryFromSlug.id !== "all") {
                    filters.category_id = categoryFromSlug.id;
                }
            }
            if (selectedLocation) {
                filters.location_id = selectedLocation;
            }

            if (selectedRating) {
                filters.rating = selectedRating;
            }

            if (minPrice) {
                filters.min_price = minPrice;
            }
            if (maxPrice) {
                filters.max_price = maxPrice;
            }

            const response = await getMarketplaceListings(filters);
            let vendorsData = [];
            let totalCount = 0;

            if (response && response.items) {
                vendorsData = response.items;
                totalCount = response.total || response.count || 0;
            } else if (response && response.data && response.data.items) {
                vendorsData = response.data.items;
                totalCount = response.data.total || response.data.count || 0;
            } else if (response && response.data) {
                vendorsData = response.data;
                totalCount = response.total || vendorsData.length;
            } else if (Array.isArray(response)) {
                vendorsData = response;
                totalCount = response.length;
            }

            // Map the vendors to include liked property based on favourite_status
            const vendorsWithLiked = vendorsData.map(vendor => ({
                ...vendor,
                liked: vendor.favourite_status === 1 || vendor.favourite_status === true
            }));

            setVendors(vendorsWithLiked);
            setFilteredVendors(vendorsWithLiked);
            setTotalVendors(totalCount);
            updateCategoryCounts(vendorsWithLiked);
        } catch (error) {
            console.error("Error fetching marketplace listings:", error);
            setVendors([]);
            setFilteredVendors([]);
            setTotalVendors(0);
        } finally {
            setLoading(false);
        }
    };

    const calculatePagination = () => {
        const totalPages = Math.ceil(totalVendors / itemsPerPage);
        const shouldShowPagination = totalVendors > itemsPerPage;

        let pageNumbers = [];

        if (shouldShowPagination) {
            const maxPageNumbers = 5;
            let startPage = Math.max(1, currentPage - Math.floor(maxPageNumbers / 2));
            let endPage = startPage + maxPageNumbers - 1;

            if (endPage > totalPages) {
                endPage = totalPages;
                startPage = Math.max(1, endPage - maxPageNumbers + 1);
            }

            for (let i = startPage; i <= endPage; i++) {
                pageNumbers.push(i);
            }
        }

        return {
            shouldShowPagination,
            totalPages,
            pageNumbers,
            hasPrevious: currentPage > 1,
            hasNext: currentPage < totalPages
        };
    };

    const handlePageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= paginationInfo.totalPages) {
            setCurrentPage(pageNumber);
        }
    };

    const paginationInfo = calculatePagination();

    const updateCategoryCounts = (vendorsList) => {
        const updatedCategories = categories.map(cat => {
            if (cat.id === "all") {
                return { ...cat, count: vendorsList.length };
            }
            const count = vendorsList.filter(vendor =>
                vendor.categories?.some(category =>
                    category.id === parseInt(cat.id) ||
                    category.title === cat.name
                )
            ).length;

            return { ...cat, count };
        });

        setCategories(updatedCategories);
    };

    // Initial load
    useEffect(() => {
        fetchCategories();
        fetchLocations();
    }, []);

    // API call on EVERY filter change - this is what you want
    useEffect(() => {
        if (!categoriesLoading) {
            setCurrentPage(1); // Reset to page 1 when filters change
            fetchVendors();
        }
    }, [slug, selectedLocation, selectedRating, sortBy, searchTerm, minPrice, maxPrice, categoriesLoading]);

    // Handle page changes separately (don't reset page)
    useEffect(() => {
        if (!categoriesLoading && currentPage !== 1) {
            fetchVendors();
        }
    }, [currentPage]);

    // For category selection via navigation
    useEffect(() => {
        if (!categoriesLoading && slug) {
            const categoryFromSlug = categories.find(cat => cat.slug === slug);
            if (categoryFromSlug) {
                setSelectedCategory(categoryFromSlug.id);
            }
        }
    }, [slug, categories, categoriesLoading]);

    useEffect(() => {
        const count = vendors.filter(v => v.selected).length;
        setSelectedCount(count);
    }, [vendors]);

    const scrollCategories = (direction) => {
        if (categoriesListRef.current) {
            const scrollAmount = direction === 'next' ? 200 : -200;
            categoriesListRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    const handleCategorySelect = (categoryId) => {
        const selectedCat = categories.find(cat => cat.id === categoryId);

        if (selectedCat) {
            const updatedCategories = categories.map(cat => ({
                ...cat,
                active: cat.id === categoryId
            }));
            setCategories(updatedCategories);
            setSelectedCategory(categoryId);

            if (categoryId === "all" || selectedCat.name === "All Vendor" || selectedCat.name === "All Vendors") {
                navigate("/vendor-marketplace/");
            } else {
                const categorySlug = selectedCat.slug;
                if (categorySlug) {
                    navigate(`/vendor-marketplace/${categorySlug}/`);
                } else {
                    const fallbackSlug = selectedCat.name.toLowerCase().replace(/\s+/g, '-');
                    navigate(`/vendor-marketplace/${fallbackSlug}/`);
                }
            }
        }
    };

    // Handle vendor actions
    const handleVendorAction = (vendorId, action, vendor = null) => {
        if (action === 'select') {
            const updatedVendors = vendors.map(vendor =>
                vendor.id === vendorId ? { ...vendor, selected: !vendor.selected } : vendor
            );
            setVendors(updatedVendors);

            const updatedFilteredVendors = filteredVendors.map(vendor =>
                vendor.id === vendorId ? { ...vendor, selected: !vendor.selected } : vendor
            );
            setFilteredVendors(updatedFilteredVendors);

            const vendor_item = vendors.find(v => v.id === vendorId);
            if (vendor_item) {
                if (vendor_item.selected) {
                    toast.success(`${vendor_item.title} removed from selection`);
                } else {
                    toast.success(`${vendor_item.title} added to selection`);
                }
            }
        }
        else if (action === 'like') {
            handleToggleFavourite(vendorId);
        }
        else if (action === 'share') {
            const vendorToShare = vendor || vendors.find(v => v.id === vendorId);

            if (!vendorToShare) {
                toast.error('Vendor information not found');
                return;
            }

            const shareData = {
                title: vendorToShare.title || 'Check out this vendor',
                text: `Check out ${vendorToShare.title} on Eventdia! Starting at ₹${vendorToShare.starting_price?.toLocaleString('en-IN') || '0'}`,
                url: `${window.location.origin}/vendor-details/${vendorToShare.slug}`,
            };

            if (navigator.share) {
                navigator.share(shareData)
                    .then(() => {
                        toast.success('Shared successfully!');
                    })
                    .catch((error) => {
                        if (error.name !== 'AbortError') {
                            console.error('Error sharing:', error);
                            fallbackShare(shareData);
                        }
                    });
            } else {
                fallbackShare(shareData);
            }
        }
    };

    const handleToggleFavourite = async (vendorId) => {
        try {
            const vendor = vendors.find(v => v.id === vendorId);
            if (!vendor) {
                toast.error("Vendor information not available");
                return;
            }

            const newFavoriteStatus = !vendor.liked;

            const updatedVendors = vendors.map(v =>
                v.id === vendorId ? { ...v, liked: newFavoriteStatus } : v
            );
            setVendors(updatedVendors);

            const updatedFilteredVendors = filteredVendors.map(v =>
                v.id === vendorId ? { ...v, liked: newFavoriteStatus } : v
            );
            setFilteredVendors(updatedFilteredVendors);

            const response = await toggleFavourite(vendorId);

            if (response && response.success) {
                toast.success(`Vendor ${newFavoriteStatus ? 'added to favorites' : 'removed from favorites'}`);

                if (response.data && response.data.favourite_status !== undefined) {
                    const actualLikedStatus = response.data.favourite_status === true;

                    const updatedWithResponse = vendors.map(v =>
                        v.id === vendorId ? {
                            ...v,
                            liked: actualLikedStatus,
                            favourite_status: response.data.favourite_status
                        } : v
                    );
                    setVendors(updatedWithResponse);

                    const updatedFilteredWithResponse = filteredVendors.map(v =>
                        v.id === vendorId ? {
                            ...v,
                            liked: actualLikedStatus,
                            favourite_status: response.data.favourite_status
                        } : v
                    );
                    setFilteredVendors(updatedFilteredWithResponse);
                }
            } else {
                const revertedVendors = vendors.map(v =>
                    v.id === vendorId ? { ...v, liked: !newFavoriteStatus } : v
                );
                setVendors(revertedVendors);

                const revertedFilteredVendors = filteredVendors.map(v =>
                    v.id === vendorId ? { ...v, liked: !newFavoriteStatus } : v
                );
                setFilteredVendors(revertedFilteredVendors);

                toast.error(response?.message || "Failed to update favorite status");
            }

        } catch (error) {
            console.error("Error toggling favourite:", error);
            toast.error("Error updating favorite status. Please try again.");

            const revertedVendors = vendors.map(v =>
                v.id === vendorId ? { ...v, liked: !v.liked } : v
            );
            setVendors(revertedVendors);

            const revertedFilteredVendors = filteredVendors.map(v =>
                v.id === vendorId ? { ...v, liked: !v.liked } : v
            );
            setFilteredVendors(revertedFilteredVendors);
        }
    };

    const fallbackShare = (shareData) => {
        const tempInput = document.createElement('input');
        tempInput.value = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);

        toast.custom((t) => (
            <div className={`share-toast ${t.visible ? 'animate-enter' : 'animate-leave'}`}>
                <div className="share-toast-content">
                    <i className="fas fa-share-alt" style={{ fontSize: '20px', color: '#16A34A' }}></i>
                    <div>
                        <strong>Link copied to clipboard!</strong>
                        <p style={{ fontSize: '12px', margin: '5px 0 0' }}>Share this vendor with your friends</p>
                    </div>
                </div>
                <div className="share-options">
                    <button
                        onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareData.url)}`, '_blank')}
                        className="share-option facebook"
                    >
                        <i className="fab fa-facebook-f"></i>
                    </button>
                    <button
                        onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareData.text)}&url=${encodeURIComponent(shareData.url)}`, '_blank')}
                        className="share-option twitter"
                    >
                        <i className="fab fa-twitter"></i>
                    </button>
                    <button
                        onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(shareData.text + ' ' + shareData.url)}`, '_blank')}
                        className="share-option whatsapp"
                    >
                        <i className="fab fa-whatsapp"></i>
                    </button>
                    <button
                        onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareData.url)}`, '_blank')}
                        className="share-option linkedin"
                    >
                        <i className="fab fa-linkedin-in"></i>
                    </button>
                </div>
            </div>
        ), {
            duration: 5000,
            position: 'bottom-center',
        });
    };

    // Apply filters (already happening automatically, but keep for mobile)
    const applyFilters = () => {
        setCurrentPage(1);
        fetchVendors();
        setShowMobileFilters(false);
    };

    // Clear all filters
    const clearFilters = () => {
        setSearchTerm("");
        setSelectedLocation("");
        setMinPrice("");
        setMaxPrice("");
        setSelectedRating("");
        setSelectedCategory("all");
        setCurrentPage(1);

        const resetCategories = categories.map(cat => ({
            ...cat,
            active: cat.id === "all"
        }));
        setCategories(resetCategories);

        navigate("/vendor-marketplace/");
    };

    // Render SVG or icon for category
    const renderCategoryIcon = (category) => {
        if (category.image && category.image.endsWith('.svg')) {
            return (
                <div className="vendor-listing-category-svg-icon">
                    <img
                        src={category.image}
                        alt={category.name}
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = `<i class="${category.icon}"></i>`;
                        }}
                    />
                </div>
            );
        } else if (category.image) {
            return (
                <div className="vendor-listing-category-image-icon">
                    <img
                        src={category.image}
                        alt={category.name}
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = `<i class="${category.icon}"></i>`;
                        }}
                    />
                </div>
            );
        } else {
            return (
                <div className="vendor-listing-category-icon">
                    <i className={category.icon}></i>
                </div>
            );
        }
    };

    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#363636',
                        color: '#fff',
                    },
                    success: {
                        duration: 3000,
                        style: {
                            background: '#10B981',
                        },
                    },
                    error: {
                        duration: 3000,
                        style: {
                            background: '#EF4444',
                        },
                    },
                }}
            />
            <header className="about-hero">
                <div className="container mx-auto px-6">
                    <div className="vendor-listing-header-content">
                        <div className="vendor-listing-header-title">
                            <h1>{getPageTitle()}</h1>
                            <p>All the selected vendors for your event</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Categories Section */}
            <section className="vendor-listing-categories-section">
                <div className="vendor-listing-categories-container">
                    <div className="vendor-listing-categories-header">
                        <h2 className="vendor-listing-categories-title">
                            <i className="fas fa-th-large"></i>
                            Categories
                        </h2>
                        <div className="vendor-listing-categories-controls">
                            <button className="vendor-listing-category-nav-btn" onClick={() => scrollCategories('prev')}>
                                <i className="fas fa-chevron-left"></i>
                            </button>
                            <button className="vendor-listing-category-nav-btn" onClick={() => scrollCategories('next')}>
                                <i className="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </div>

                    {categoriesLoading ? (
                        <div className="vendor-listing-loading-categories"></div>
                    ) : (
                        <div className="vendor-listing-categories-scroll">
                            <div className="vendor-listing-categories-list" ref={categoriesListRef}>
                                {categories.map((category) => (
                                    <div
                                        key={category.id}
                                        className={`vendor-listing-category-item ${category.active ? 'active' : ''}`}
                                        onClick={() => handleCategorySelect(category.id)}
                                    >
                                        {renderCategoryIcon(category)}
                                        <div className="vendor-listing-category-name">{category.name}</div>
                                        {/* {category.count > 0 && (
                                            <div className="vendor-listing-category-count">{category.count}</div>
                                        )} */}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Main Content */}
            <main className="vendor-listing-main-content">
                {/* Filters Sidebar */}
                <aside className="vendor-listing-filters-sidebar">
                    <div className="vendor-listing-filters-header">
                        <h3 className="vendor-listing-filters-title">
                            <i className="fas fa-filter"></i>
                            Filters
                        </h3>
                        <button className="vendor-listing-clear-filters" onClick={clearFilters}>
                            Clear all
                        </button>
                    </div>

                    <div className="vendor-listing-filter-group">
                        <h4 className="vendor-listing-filter-group-title">
                            <i className="fas fa-search"></i>
                            Search
                        </h4>
                        <div className="vendor-listing-search-box">
                            <i className="fas fa-search"></i>
                            <input
                                type="text"
                                className="vendor-listing-search-input"
                                placeholder="Search vendors..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Location Filter */}
                    <div className="vendor-listing-filter-group">
                        <h4 className="vendor-listing-filter-group-title">
                            <i className="fas fa-map-marker-alt"></i>
                            Location
                        </h4>
                        {locationsLoading ? (
                            <div className="text-center py-2">
                                <div className="text-sm text-gray-500">Loading locations...</div>
                            </div>
                        ) : (
                            <select
                                className="vendor-listing-search-input"
                                value={selectedLocation}
                                onChange={(e) => setSelectedLocation(e.target.value)}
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

                    <div className="vendor-listing-filter-group">
                        <h4 className="vendor-listing-filter-group-title">
                            <i className="fas fa-rupee-sign"></i>
                            Budget
                        </h4>
                        <div className="vendor-listing-budget-inputs">
                            <input
                                type="number"
                                className="vendor-listing-budget-input"
                                placeholder="Min"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                            />
                            <span className="vendor-listing-budget-separator">-</span>
                            <input
                                type="number"
                                className="vendor-listing-budget-input"
                                placeholder="Max"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="vendor-listing-filter-group">
                        <h4 className="vendor-listing-filter-group-title">
                            <i className="fas fa-star"></i>
                            Rating
                        </h4>
                        <div>
                            <label style={{ display: "flex", alignItems: "center", marginBottom: "0.5rem", cursor: "pointer" }}>
                                <input
                                    type="radio"
                                    name="rating"
                                    style={{ marginRight: "0.5rem" }}
                                    checked={selectedRating === "5"}
                                    onChange={() => setSelectedRating("5")}
                                />
                                <span style={{ display: "flex", alignItems: "center" }}>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)" }}></i>
                                </span>
                            </label>
                            <label style={{ display: "flex", alignItems: "center", marginBottom: "0.5rem", cursor: "pointer" }}>
                                <input
                                    type="radio"
                                    name="rating"
                                    style={{ marginRight: "0.5rem" }}
                                    checked={selectedRating === "4"}
                                    onChange={() => setSelectedRating("4")}
                                />
                                <span style={{ display: "flex", alignItems: "center" }}>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="far fa-star" style={{ color: "var(--accent-color-1)" }}></i>
                                </span>
                            </label>
                            <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                                <input
                                    type="radio"
                                    name="rating"
                                    style={{ marginRight: "0.5rem" }}
                                    checked={selectedRating === "3"}
                                    onChange={() => setSelectedRating("3")}
                                />
                                <span style={{ display: "flex", alignItems: "center" }}>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="far fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                    <i className="far fa-star" style={{ color: "var(--accent-color-1)" }}></i>
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="vendor-listing-filter-group">
                        <h4 className="vendor-listing-filter-group-title">
                            <i className="fas fa-sort"></i>
                            Sort By
                        </h4>
                        <select
                            className="vendor-listing-search-input"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="popular">Most Popular</option>
                            <option value="newest">Newest First</option>
                            <option value="rating_desc">Highest Rated</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>

                    <button className="vendor-listing-apply-filters-btn" onClick={applyFilters}>
                        Apply Filters
                    </button>
                </aside>

                {/* Vendor Grid */}
                <section className="vendor-listing-vendor-section">
                    {loading ? (
                        <div className="vendor-listing-loading">
                            <div className="vendor-listing-loading-text">Loading vendors...</div>
                        </div>
                    ) : (
                        <>
                            <div className="vendor-listing-vendor-grid">
                                {filteredVendors.length === 0 ? (
                                    <div className="vendor-listing-empty-state">
                                        <div className="vendor-listing-empty-state-icon">
                                            <i className="fas fa-search"></i>
                                        </div>
                                        <h3 className="vendor-listing-empty-state-title">No vendors found</h3>
                                        <p className="vendor-listing-empty-state-text">Try adjusting your filters or search terms</p>
                                        <button className="vendor-listing-empty-state-btn" onClick={clearFilters}>
                                            Clear Filters
                                        </button>
                                    </div>
                                ) : (
                                    filteredVendors.map((vendor) => (
                                        <div key={vendor.id} className="vendor-listing-vendor-card">
                                            <div className="vendor-listing-vendor-image">
                                                <img
                                                    src={vendor.feature_image_url}
                                                    alt={vendor.title}
                                                    loading="lazy"
                                                    decoding="async"
                                                    onError={(e) => {
                                                        e.target.src = '';
                                                    }}
                                                />
                                                {vendor.tags?.[0] && (
                                                    <div className="vendor-listing-vendor-badge">{vendor.tags[0]}</div>
                                                )}
                                                <div className="vendor-listing-vendor-actions">
                                                    <button
                                                        className={`vendor-listing-vendor-action-btn ${vendor.liked ? 'active' : ''}`}
                                                        onClick={() => handleVendorAction(vendor.id, 'like')}
                                                    >
                                                        <i className="fas fa-heart"></i>
                                                    </button>
                                                    <button
                                                        className="vendor-listing-vendor-action-btn"
                                                        onClick={() => handleVendorAction(vendor.id, 'share', vendor)}
                                                    >
                                                        <i className="fas fa-share-alt"></i>
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="vendor-listing-vendor-content">
                                                <div className="vendor-listing-vendor-header">
                                                    <div>
                                                        <h3 className="vendor-listing-vendor-name">
                                                            {vendor.title
                                                                ? vendor.title.charAt(0).toUpperCase() + vendor.title.slice(1)
                                                                : "No Title"}
                                                        </h3>
                                                        <div className="vendor-listing-vendor-category">
                                                            {vendor.categories && vendor.categories.length > 0 ? (
                                                                <>
                                                                    <span>{vendor.categories[0].title}</span>
                                                                    {vendor.categories.length > 1 && (
                                                                        <span className="vendor-listing-category-more">
                                                                            +{vendor.categories.length - 1} more
                                                                        </span>
                                                                    )}
                                                                </>
                                                            ) : (
                                                                'No Category'
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="vendor-listing-vendor-location">
                                                    <i className="fas fa-map-marker-alt"></i>
                                                    <span>{vendor.location?.title || 'Location not specified'}</span>
                                                </div>
                                                <div className="vendor-listing-vendor-description">
                                                    {vendor.short_description
                                                        ? vendor.short_description.split(' ').slice(0, 15).join(' ') + '...'
                                                        : vendor.description
                                                            ? vendor.description.replace(/<[^>]+>/g, '').split(' ').slice(0, 15).join(' ') + '...'
                                                            : 'No description available'}
                                                </div>
                                                {vendor.starting_price > 0 ? (
                                                    <div className="vendor-listing-vendor-price">
                                                        Starting at ₹{vendor.starting_price?.toLocaleString('en-IN')}
                                                    </div>
                                                ) : (
                                                    <div className="vendor-listing-vendor-price" style={{ visibility: 'hidden' }}>
                                                        Starting at ₹0
                                                    </div>
                                                )}
                                                <div className="vendor-listing-vendor-footer">
                                                    <Link to={`/vendor-details/${vendor.slug}`} className="vendor-listing-vendor-btn vendor-listing-vendor-btn-primary">
                                                        View Details
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Pagination */}
                            {paginationInfo.shouldShowPagination && (
                                <div className="vendor-listing-pagination">
                                    <div className="vendor-listing-pagination-list">
                                        <button
                                            className="vendor-listing-pagination-item"
                                            disabled={!paginationInfo.hasPrevious}
                                            onClick={() => handlePageChange(currentPage - 1)}
                                        >
                                            <i className="fas fa-chevron-left"></i>
                                        </button>

                                        {paginationInfo.pageNumbers.map(pageNum => (
                                            <button
                                                key={pageNum}
                                                className={`vendor-listing-pagination-item ${currentPage === pageNum ? 'active' : ''}`}
                                                onClick={() => handlePageChange(pageNum)}
                                            >
                                                {pageNum}
                                            </button>
                                        ))}

                                        <button
                                            className="vendor-listing-pagination-item"
                                            disabled={!paginationInfo.hasNext}
                                            onClick={() => handlePageChange(currentPage + 1)}
                                        >
                                            <i className="fas fa-chevron-right"></i>
                                        </button>
                                    </div>

                                    {/* <div className="vendor-listing-pagination-info">
                                        Showing {Math.min(currentPage * itemsPerPage - itemsPerPage + 1, totalVendors)}-
                                        {Math.min(currentPage * itemsPerPage, totalVendors)} of {totalVendors} vendors
                                    </div> */}
                                </div>
                            )}
                        </>
                    )}
                </section>
            </main>

            {/* Mobile Filters Toggle */}
            <button
                className="vendor-listing-mobile-filters-toggle"
                onClick={() => setShowMobileFilters(true)}
            >
                <i className="fas fa-filter"></i>
            </button>

            {/* Mobile Filters Overlay */}
            <div
                className={`vendor-listing-mobile-filters-overlay ${showMobileFilters ? 'active' : ''}`}
                onClick={() => setShowMobileFilters(false)}
            ></div>

            {/* Mobile Filters Panel */}
            <div
                className={`vendor-listing-mobile-filters-panel ${showMobileFilters ? 'active' : ''}`}
            >
                <div className="vendor-listing-mobile-filters-header">
                    <h3 className="vendor-listing-mobile-filters-title">Filters</h3>
                    <button
                        className="vendor-listing-close-filters"
                        onClick={() => setShowMobileFilters(false)}
                    >
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Mobile filter content */}
                <div className="vendor-listing-filter-group">
                    <h4 className="vendor-listing-filter-group-title">
                        <i className="fas fa-search"></i>
                        Search
                    </h4>
                    <div className="vendor-listing-search-box">
                        <i className="fas fa-search"></i>
                        <input
                            type="text"
                            className="vendor-listing-search-input"
                            placeholder="Search vendors..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="vendor-listing-filter-group">
                    <h4 className="vendor-listing-filter-group-title">
                        <i className="fas fa-map-marker-alt"></i>
                        Location
                    </h4>
                    {locationsLoading ? (
                        <div className="text-center py-2">
                            <div className="text-sm text-gray-500">Loading locations...</div>
                        </div>
                    ) : (
                        <select
                            className="vendor-listing-search-input"
                            value={selectedLocation}
                            onChange={(e) => setSelectedLocation(e.target.value)}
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

                <div className="vendor-listing-filter-group">
                    <h4 className="vendor-listing-filter-group-title">
                        <i className="fas fa-rupee-sign"></i>
                        Budget
                    </h4>
                    <div className="vendor-listing-budget-inputs">
                        <input
                            type="number"
                            className="vendor-listing-budget-input"
                            placeholder="Min"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                        />
                        <span className="vendor-listing-budget-separator">-</span>
                        <input
                            type="number"
                            className="vendor-listing-budget-input"
                            placeholder="Max"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                        />
                    </div>
                </div>

                <div className="vendor-listing-filter-group">
                    <h4 className="vendor-listing-filter-group-title">
                        <i className="fas fa-star"></i>
                        Rating
                    </h4>
                    <div>
                        <label style={{ display: "flex", alignItems: "center", marginBottom: "0.5rem", cursor: "pointer" }}>
                            <input
                                type="radio"
                                name="rating-mobile"
                                style={{ marginRight: "0.5rem" }}
                                checked={selectedRating === "5"}
                                onChange={() => setSelectedRating("5")}
                            />
                            <span style={{ display: "flex", alignItems: "center" }}>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)" }}></i>
                            </span>
                        </label>
                        <label style={{ display: "flex", alignItems: "center", marginBottom: "0.5rem", cursor: "pointer" }}>
                            <input
                                type="radio"
                                name="rating-mobile"
                                style={{ marginRight: "0.5rem" }}
                                checked={selectedRating === "4"}
                                onChange={() => setSelectedRating("4")}
                            />
                            <span style={{ display: "flex", alignItems: "center" }}>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="far fa-star" style={{ color: "var(--accent-color-1)" }}></i>
                            </span>
                        </label>
                        <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                            <input
                                type="radio"
                                name="rating-mobile"
                                style={{ marginRight: "0.5rem" }}
                                checked={selectedRating === "3"}
                                onChange={() => setSelectedRating("3")}
                            />
                            <span style={{ display: "flex", alignItems: "center" }}>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="fas fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="far fa-star" style={{ color: "var(--accent-color-1)", marginRight: "0.25rem" }}></i>
                                <i className="far fa-star" style={{ color: "var(--accent-color-1)" }}></i>
                            </span>
                        </label>
                    </div>
                </div>

                <div className="vendor-listing-filter-group">
                    <h4 className="vendor-listing-filter-group-title">
                        <i className="fas fa-sort"></i>
                        Sort By
                    </h4>
                    <select
                        className="vendor-listing-search-input"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="popular">Most Popular</option>
                        <option value="newest">Newest First</option>
                        <option value="rating_desc">Highest Rated</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
                </div>

                <button className="vendor-listing-apply-filters-btn" onClick={applyFilters}>
                    Apply Filters
                </button>
            </div>
        </>
    );
}

export default Vendor;