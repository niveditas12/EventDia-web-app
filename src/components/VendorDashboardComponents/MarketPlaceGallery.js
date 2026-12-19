import React, { useState, useEffect } from 'react';
import { getVendorMarketplaceListings, uploadListingGallery } from '../../api/api';
import { toast } from 'react-hot-toast';

const MarketplaceGallery = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedListing, setSelectedListing] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [pendingImages, setPendingImages] = useState([]);
    const [activeSlideIndex, setActiveSlideIndex] = useState({}); // Track active slide for each listing
    const [pagination, setPagination] = useState({
        total: 0,
        currentPage: 1,
        totalPages: 1,
        start: 0,
        end: 0
    });

    useEffect(() => {
        fetchMarketplaceListings();
    }, []);

    const fetchMarketplaceListings = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getVendorMarketplaceListings();

            if (response.success) {
                setListings(response.items || []);
                setPagination({
                    total: response.total,
                    currentPage: response.currentPage,
                    totalPages: response.totalPages,
                    start: response.start,
                    end: response.end
                });

                // Initialize active slide index for each listing
                const initialSlideIndex = {};
                response.items.forEach(item => {
                    initialSlideIndex[item.id] = 0;
                });
                setActiveSlideIndex(initialSlideIndex);
            } else {
                setError('Failed to fetch listings');
            }
        } catch (err) {
            console.error('Error fetching marketplace listings:', err);
            setError('Failed to load marketplace listings. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Function to strip HTML tags from description
    const stripHtml = (html) => {
        if (!html) return '';
        const tmp = document.createElement('DIV');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    };

    // Function to truncate text
    const truncateText = (text, maxLength) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    };

    // Format price with proper Indian numbering
    const formatPrice = (price) => {
        if (!price) return '₹0';
        return `₹${price.toLocaleString('en-IN')}`;
    };

    // Convert image to base64
    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = (error) => reject(error);
        });
    };

    // Handle image selection (add to pending)
    const handleImageSelect = (event) => {
        const files = Array.from(event.target.files);
        if (!files.length) return;

        // Create preview URLs for selected images
        const newPendingImages = files.map((file, index) => ({
            file,
            preview: URL.createObjectURL(file),
            title: `Gallery Image ${pendingImages.length + index + 1}`
        }));

        setPendingImages(prev => [...prev, ...newPendingImages]);
        toast.success(`${files.length} image(s) selected`);

        // Clear the input
        event.target.value = '';
    };

    // Remove pending image
    const removePendingImage = (index) => {
        setPendingImages(prev => {
            const newImages = [...prev];
            // Revoke the object URL to avoid memory leaks
            URL.revokeObjectURL(newImages[index].preview);
            newImages.splice(index, 1);
            return newImages;
        });
    };

    // Handle save images to main page
    const handleSaveImages = async () => {
        if (pendingImages.length === 0) {
            toast.error('Please select images first');
            return;
        }

        setUploadLoading(true);

        try {
            const formData = new FormData();

            // Convert each file to base64 and append
            for (const image of pendingImages) {
                const base64 = await convertToBase64(image.file);
                formData.append('gallery_images[]', base64);
            }

            const response = await uploadListingGallery(selectedListing.id, formData);

            if (response.success) {
                toast.success(`${pendingImages.length} images uploaded successfully!`);

                // Update the listing in the main page with new gallery images
                const newImageUrls = pendingImages.map(img => img.preview);

                setListings(prevListings =>
                    prevListings.map(listing =>
                        listing.id === selectedListing.id
                            ? {
                                ...listing,
                                gallery_images: [
                                    ...(listing.gallery_images || []),
                                    ...newImageUrls
                                ]
                            }
                            : listing
                    )
                );

                // Clear pending images
                setPendingImages([]);

                // Close modal after successful upload
                setTimeout(() => {
                    closeModal();
                }, 1500);
            } else {
                toast.error(response.message || 'Failed to upload images');
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Failed to upload images. Please try again.');
        } finally {
            setUploadLoading(false);
        }
    };

    // Handle quick view click
    const handleQuickView = (listing) => {
        setSelectedListing(listing);
        setPendingImages([]); // Clear any pending images
        setIsModalOpen(true);
        // Prevent body scrolling when modal is open
        document.body.style.overflow = 'hidden';
    };

    // Close modal
    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedListing(null);
        setPendingImages([]);
        // Restore body scrolling
        document.body.style.overflow = 'unset';
    };

    // Handle click outside modal
    const handleOverlayClick = (e) => {
        if (e.target.classList.contains('gall-modal-overlay')) {
            closeModal();
        }
    };

    // Handle escape key press
    useEffect(() => {
        const handleEscKey = (e) => {
            if (e.key === 'Escape' && isModalOpen) {
                closeModal();
            }
        };

        window.addEventListener('keydown', handleEscKey);
        return () => {
            window.removeEventListener('keydown', handleEscKey);
            // Ensure body overflow is restored on component unmount
            document.body.style.overflow = 'unset';
        };
    }, [isModalOpen]);

    // Slider navigation functions
    const nextSlide = (listingId, totalImages) => {
        setActiveSlideIndex(prev => ({
            ...prev,
            [listingId]: prev[listingId] < totalImages - 1 ? prev[listingId] + 1 : 0
        }));
    };

    const prevSlide = (listingId, totalImages) => {
        setActiveSlideIndex(prev => ({
            ...prev,
            [listingId]: prev[listingId] > 0 ? prev[listingId] - 1 : totalImages - 1
        }));
    };

    const goToSlide = (listingId, index) => {
        setActiveSlideIndex(prev => ({
            ...prev,
            [listingId]: index
        }));
    };

    if (loading) {
        return (
            <div className="marketplace-container">
                <div className="marketplace-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading Marketplace Listings...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="marketplace-container">
                <div className="marketplace-error">
                    <i className="fas fa-exclamation-triangle error-icon"></i>
                    <h3>Error Loading Listings</h3>
                    <p>{error}</p>
                    <button onClick={fetchMarketplaceListings} className="retry-btn">
                        <i className="fas fa-redo"></i> Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="marketplace-container">
            <div className="marketplace-header">
                <h1 className="marketplace-title">Marketplace Gallery</h1>

                {listings.length > 0 && (
                    <div className="marketplace-stats">
                        <div className="stat-item">
                            <span className="stat-number-gallery">{pagination.total}</span>
                            <span className="stat-label-gallery">Total Listings</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number-gallery">{listings.filter(l => l.promoted).length}</span>
                            <span className="stat-label-gallery">Promoted</span>
                        </div>
                    </div>
                )}
            </div>

            {listings.length === 0 ? (
                <div className="no-listings">
                    <i className="fas fa-store no-listings-icon"></i>
                    <h3>No Listings Available</h3>
                    <p>There are no marketplace listings available at the moment.</p>
                    <button onClick={fetchMarketplaceListings} className="refresh-btn">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button>
                </div>
            ) : (
                <>
                    <div className="listings-grid">
                        {listings.map((listing) => {
                            // Only use gallery images for slider
                            const galleryImages = listing.gallery_images || [];
                            const currentIndex = activeSlideIndex[listing.id] || 0;
                            const currentImage = galleryImages[currentIndex];

                            // If no gallery images, show placeholder
                            if (galleryImages.length === 0) {
                                return (
                                    <div key={listing.id} className="listing-card">
                                        <div className="listing-image-container slider-container">
                                            <img
                                                src="https://via.placeholder.com/400x200/f5f5f5/666666?text=No+Gallery+Images"
                                                alt={listing.title}
                                                className="listing-image slider-image"
                                            />
                                            <div className="listing-overlay">
                                                <button
                                                    className="quick-view-btn"
                                                    onClick={() => handleQuickView(listing)}
                                                >
                                                    <i className="fas fa-eye"></i> Quick View
                                                </button>
                                            </div>
                                        </div>

                                        <div className="listing-content">
                                            <div className="listing-header">
                                                <h3 className="listing-title">{listing.title}</h3>
                                                <div className="categories-tags">
                                                    {listing.categories?.slice(0, 2).map((category) => (
                                                        <span key={category.id} className="category-tag">
                                                            {category.title}
                                                        </span>
                                                    ))}
                                                    {listing.categories?.length > 2 && (
                                                        <span className="category-tag more-tag">
                                                            +{listing.categories.length - 2} more
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="listing-description">
                                                {truncateText(stripHtml(listing.description), 100)}
                                            </div>

                                            <div className="listing-price-section">
                                                <div className="price-info">
                                                    <span className="price-label">Starting from</span>
                                                    <div className="price-amount">
                                                        {formatPrice(listing.starting_price)}
                                                    </div>
                                                </div>
                                                <div className="rating-badge">
                                                    <i className="fas fa-star"></i>
                                                    <span>4.5</span>
                                                </div>
                                            </div>

                                            <div className="vendor-info">
                                                <div className="vendor-avatar">
                                                    {listing.user?.bussness_name?.charAt(0) || 'V'}
                                                </div>
                                                <div className="vendor-details">
                                                    <div className="vendor-name">
                                                        {listing.user?.bussness_name || 'Vendor'}
                                                    </div>
                                                    <div className="vendor-contact">
                                                        by {listing.user?.name || 'Unknown'}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* No Gallery Message */}
                                            <div className="gallery-stats empty">
                                                <i className="fas fa-images"></i>
                                                <span>No gallery images</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div key={listing.id} className="listing-card">
                                    <div className="listing-image-container slider-container">
                                        {/* Slider Image */}
                                        <img
                                            src={currentImage}
                                            alt={listing.title}
                                            className="listing-image slider-image"
                                            loading="lazy"
                                            decoding="async"
                                            onError={(e) => {
                                                e.target.src = 'https://via.placeholder.com/400x200/f5f5f5/666666?text=No+Image+Available';
                                            }}
                                        />

                                        {/* Slider Navigation Arrows */}
                                        {galleryImages.length > 1 && (
                                            <>
                                                <button
                                                    className="slider-nav-btn slider-prev"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        prevSlide(listing.id, galleryImages.length);
                                                    }}
                                                >
                                                    <i className="fas fa-chevron-left"></i>
                                                </button>
                                                <button
                                                    className="slider-nav-btn slider-next"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        nextSlide(listing.id, galleryImages.length);
                                                    }}
                                                >
                                                    <i className="fas fa-chevron-right"></i>
                                                </button>
                                            </>
                                        )}

                                        {/* Image Counter */}
                                        {galleryImages.length > 1 && (
                                            <div className="slider-counter">
                                                {currentIndex + 1} / {galleryImages.length}
                                            </div>
                                        )}

                                        {listing.promoted && (
                                            <div className="promoted-badge">
                                                <i className="fas fa-crown"></i> Promoted
                                            </div>
                                        )}

                                        {/* Thumbnail Dots */}
                                        {galleryImages.length > 1 && (
                                            <div className="slider-dots">
                                                {galleryImages.map((_, idx) => (
                                                    <button
                                                        key={idx}
                                                        className={`slider-dot ${currentIndex === idx ? 'active' : ''}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            goToSlide(listing.id, idx);
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        <div className="listing-overlay">
                                            <button
                                                className="quick-view-btn"
                                                onClick={() => handleQuickView(listing)}
                                            >
                                                <i className="fas fa-eye"></i> Quick View
                                            </button>
                                        </div>
                                    </div>

                                    <div className="listing-content">
                                        <div className="listing-header">
                                            <h3 className="listing-title">{listing.title}</h3>
                                            <div className="categories-tags">
                                                {listing.categories?.slice(0, 2).map((category) => (
                                                    <span key={category.id} className="category-tag">
                                                        {category.title}
                                                    </span>
                                                ))}
                                                {listing.categories?.length > 2 && (
                                                    <span className="category-tag more-tag">
                                                        +{listing.categories.length - 2} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="listing-description">
                                            {truncateText(stripHtml(listing.description), 100)}
                                        </div>

                                        <div className="listing-price-section">
                                            <div className="price-info">
                                                <span className="price-label">Starting from</span>
                                                <div className="price-amount">
                                                    {formatPrice(listing.starting_price)}
                                                </div>
                                            </div>
                                            <div className="rating-badge">
                                                <i className="fas fa-star"></i>
                                                <span>4.5</span>
                                            </div>
                                        </div>

                                        <div className="vendor-info">
                                            <div className="vendor-avatar">
                                                {listing.user?.bussness_name?.charAt(0) || 'V'}
                                            </div>
                                            <div className="vendor-details">
                                                <div className="vendor-name">
                                                    {listing.user?.bussness_name || 'Vendor'}
                                                </div>
                                                <div className="vendor-contact">
                                                    by {listing.user?.name || 'Unknown'}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Gallery Stats */}
                                        <div className="gallery-stats">
                                            <i className="fas fa-images"></i>
                                            <span>{galleryImages.length} Gallery Image{galleryImages.length !== 1 ? 's' : ''}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="marketplace-pagination">
                            <button
                                className={`pagination-btn prev-btn ${pagination.currentPage === 1 ? 'disabled' : ''}`}
                                disabled={pagination.currentPage === 1}
                                onClick={() => {/* Add previous page logic */ }}
                            >
                                <i className="fas fa-chevron-left"></i> Previous
                            </button>

                            <div className="pagination-info">
                                Page <strong>{pagination.currentPage}</strong> of <strong>{pagination.totalPages}</strong>
                                <span className="total-items">({pagination.total} items)</span>
                            </div>

                            <button
                                className={`pagination-btn next-btn ${pagination.currentPage === pagination.totalPages ? 'disabled' : ''}`}
                                disabled={pagination.currentPage === pagination.totalPages}
                                onClick={() => {/* Add next page logic */ }}
                            >
                                Next <i className="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Quick View Modal for Image Upload */}
            {isModalOpen && selectedListing && (
                <div className="gall-modal-overlay" onClick={handleOverlayClick}>
                    <div className="gall-modal-container">
                        <div className="gall-modal-header">
                            <h2 className="gall-modal-title">{selectedListing.title}</h2>
                            <button className="gall-modal-close" onClick={closeModal}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        <div className="gall-modal-body">
                            {/* Image Upload Section */}
                            <div className="gall-upload-section">
                                <label htmlFor="image-upload" className="gall-upload-label">
                                    <i className="fas fa-cloud-upload-alt"></i>
                                    <span>Select Images</span>
                                    <input
                                        type="file"
                                        id="image-upload"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageSelect}
                                        disabled={uploadLoading}
                                        style={{ display: 'none' }}
                                    />

                                </label>

                                {/* Pending Images Preview */}
                                {pendingImages.length > 0 && (
                                    <div className="gall-pending-section">
                                        <h4 className="gall-pending-title">
                                            Selected Images ({pendingImages.length})
                                        </h4>
                                        <div className="gall-pending-grid">
                                            {pendingImages.map((image, index) => (
                                                <div key={index} className="gall-pending-item">
                                                    <img
                                                        src={image.preview}
                                                        alt={`Selected ${index + 1}`}
                                                        className="gall-pending-img"
                                                    />
                                                    <button
                                                        className="gall-pending-remove"
                                                        onClick={() => removePendingImage(index)}
                                                    >
                                                        <i className="fas fa-times"></i>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                            <p style={{
                                fontStyle: 'italic',
                                fontSize: '15px',
                            }}>
                                Note: Max 5MB • JPEG, PNG, WEBP • 1080×1080px Recommended
                            </p>
                            {/* Basic Info */}
                            <div className="gall-basic-info">
                                {selectedListing.promoted && (
                                    <span className="gall-promoted-tag">
                                        <i className="fas fa-crown"></i> Promoted
                                    </span>
                                )}

                                <div className="gall-price-row">
                                    <span className="gall-price-label">Starting Price:</span>
                                    <span className="gall-price-value">{formatPrice(selectedListing.starting_price)}</span>
                                </div>

                                {selectedListing.categories && selectedListing.categories.length > 0 && (
                                    <div className="gall-categories-row">
                                        <span className="gall-categories-label">Categories:</span>
                                        <div className="gall-categories-tags">
                                            {selectedListing.categories.map(cat => (
                                                <span key={cat.id} className="gall-cat-tag">{cat.title}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Vendor Info */}
                            <div className="gall-vendor-card">
                                <div className="gall-vendor-avatar">
                                    {selectedListing.user?.bussness_name?.charAt(0) || 'V'}
                                </div>
                                <div className="gall-vendor-details">
                                    <div className="gall-vendor-name">{selectedListing.user?.bussness_name || 'Vendor'}</div>
                                    <div className="gall-vendor-contact">{selectedListing.user?.name || 'Unknown'}</div>
                                    {selectedListing.user?.email && (
                                        <div className="gall-vendor-email">
                                            <i className="fas fa-envelope"></i> {selectedListing.user.email}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            {selectedListing.description && (
                                <div className="gall-description">
                                    <h4 className="gall-description-title">Description</h4>
                                    <div
                                        className="gall-description-text"
                                        dangerouslySetInnerHTML={{ __html: selectedListing.description }}
                                    />
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="gall-actions">
                                <button
                                    className="gall-btn gall-btn-primary"
                                    onClick={handleSaveImages}
                                    disabled={uploadLoading || pendingImages.length === 0}
                                >
                                    {uploadLoading ? (
                                        <>
                                            <div className="gall-spinner-small"></div>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-save"></i>
                                            Save {pendingImages.length > 0 ? `(${pendingImages.length})` : ''}
                                        </>
                                    )}
                                </button>
                                <button
                                    className="gall-btn gall-btn-secondary"
                                    onClick={closeModal}
                                >
                                    <i className="fas fa-times"></i>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MarketplaceGallery;