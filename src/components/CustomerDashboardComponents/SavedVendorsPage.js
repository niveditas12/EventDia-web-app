import React, { useState, useEffect } from 'react';
import { getSavedVendorsList, toggleFavourite } from '../../api/api';
import toast, { Toaster } from 'react-hot-toast';

const SavedVendorsPage = () => {
    const [savedVendors, setSavedVendors] = useState([]);
    const [filteredVendors, setFilteredVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Search state - specifically for name filter
    const [searchTerm, setSearchTerm] = useState('');

    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total_items: 0,
        total_pages: 0
    });

    useEffect(() => {
        fetchSavedVendors();
    }, [pagination.page]);

    // Search filter effect - filter by vendor name
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredVendors(savedVendors);
        } else {
            const filtered = savedVendors.filter(vendor => {
                const searchLower = searchTerm.toLowerCase();
                return (
                    // Filter by vendor name (Listing title)
                    vendor.Listing?.title?.toLowerCase().includes(searchLower)
                );
            });
            setFilteredVendors(filtered);
        }
    }, [searchTerm, savedVendors]);

    const fetchSavedVendors = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = {
                page: pagination.page,
                limit: pagination.limit
            };

            const response = await getSavedVendorsList(params);

            if (response.success) {
                setSavedVendors(response.data || []);
                setFilteredVendors(response.data || []);
                setPagination(response.pagination || pagination);
            } else {
                setSavedVendors([]);
                setFilteredVendors([]);
            }
        } catch (err) {
            console.error('Error fetching saved vendors:', err);
            setError('Failed to load saved vendors.');
            setSavedVendors([]);
            setFilteredVendors([]);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleUnsave = async (vendor) => {
        try {
            // Get the listing ID from the Listing object
            const listingId = vendor.Listing?.id;

            if (!listingId) {
                toast.error('Vendor information not found');
                return;
            }

            console.log('Sending listing_id:', listingId);

            // Send just the ID, NOT an object
            const response = await toggleFavourite(listingId);

            if (response.success) {
                toast.success(`${vendor.Listing?.title || 'Vendor'} removed from saved vendors`);
                // Refresh the list
                fetchSavedVendors();
            } else {
                toast.error(response.message || 'Failed to unsave vendor');
            }
        } catch (error) {
            console.error('Error unsaving vendor:', error);
            toast.error('Error removing vendor. Please try again.');
        }
    };

    const handleShare = (vendor) => {
        const vendorData = vendor.Listing;

        if (!vendorData) {
            toast.error('Vendor information not found');
            return;
        }

        // Create share data
        const shareData = {
            title: vendorData.title || 'Check out this vendor',
            text: `Check out ${vendorData.title} on Eventdia! Starting at ₹${vendorData.starting_price?.toLocaleString('en-IN') || '0'}`,
            url: `${window.location.origin}/vendor-details/${vendorData.slug}`,
        };

        // Use Web Share API if available (mobile browsers)
        if (navigator.share) {
            navigator.share(shareData)
                .then(() => {
                    toast.success('Shared successfully!');
                })
                .catch((error) => {
                    if (error.name !== 'AbortError') {
                        console.error('Error sharing:', error);
                        // Simple fallback - just copy to clipboard
                        copyToClipboard(shareData.url);
                    }
                });
        } else {
            // Simple fallback for desktop - copy URL to clipboard
            copyToClipboard(shareData.url);
        }
    };

    // Simple copy to clipboard function
    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            toast.success('Link copied to clipboard!');
        }).catch(() => {
            toast.error('Failed to copy link');
        });
    };

    if (loading) {
        return (
            <div className="bookings-compact-container">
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
                <div className="bookings-loading-small">
                    <div className="loading-spinner-small"></div>
                    <p>Loading saved vendors...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bookings-compact-container">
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
                <div className="bookings-error-small">
                    <i className="fas fa-exclamation-triangle error-icon-small"></i>
                    <h3>Error Loading Saved Vendors</h3>
                    <p>{error}</p>
                    <button onClick={fetchSavedVendors} className="retry-btn-small">
                        <i className="fas fa-redo"></i> Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bookings-compact-container">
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

            <div className="bookings-header-compact">
                <h1 className="bookings-title-small">Saved Vendors</h1>
                <div className="header-actions-small">
                    {/* Search Input - Filter by Name */}
                    <div className="search-container-n">
                        <input
                            type="text"
                            placeholder="Search by vendor name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input-n"
                        />
                        {searchTerm && (
                            <button
                                className="clear-search-n"
                                onClick={() => setSearchTerm('')}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        )}
                    </div>
                    {/* <button onClick={fetchSavedVendors} className="refresh-btn-small">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button> */}
                </div>
            </div>

            {/* Results info */}
            {filteredVendors.length > 0 && (
                <div className="results-info-n">
                    <span>Showing {filteredVendors.length} of {savedVendors.length} saved vendors</span>
                </div>
            )}

            <div className="bookings-table-compact">
                {filteredVendors.length === 0 ? (
                    <div className="no-bookings-small">
                        <i className="fas fa-heart no-bookings-icon-small"></i>
                        <h3>{searchTerm ? 'No Matching Vendors Found' : 'No Saved Vendors Found'}</h3>
                        <p>
                            {searchTerm
                                ? 'No vendors match your search criteria. Try a different name.'
                                : 'You haven\'t saved any vendors yet.'}
                        </p>
                        {searchTerm && (
                            <button onClick={() => setSearchTerm('')} className="clear-search-btn-n">
                                Clear Search
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="table-wrapper-small">
                            <table className="compact-bookings-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Image</th>
                                        <th>Saved On</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredVendors.map((vendor) => (
                                        <tr key={vendor.id} className="compact-booking-row">
                                            <td className="compact-event-type">
                                                {vendor.Listing?.title || 'Unknown Vendor'}
                                            </td>
                                            <td className="compact-client-info">
                                                {vendor.Listing?.feature_image ? (
                                                    <img
                                                        src={vendor.Listing.feature_image}
                                                        alt={vendor.Listing.title}
                                                        style={{
                                                            width: '50px',
                                                            height: '50px',
                                                            objectFit: 'cover',
                                                            borderRadius: '4px'
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="no-image-placeholder">
                                                        <i className="fas fa-image"></i>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="compact-event-date">
                                                {formatDate(vendor.createdAt)}
                                            </td>
                                            <td className="saved-vendors-actions">
                                                <div className="saved-vendors-action-buttons">
                                                    <button
                                                        className="saved-vendors-action-btn saved-vendors-share-btn"
                                                        onClick={() => handleShare(vendor)}
                                                        title="Share Vendor"
                                                    >
                                                        <i className="fas fa-share-alt"></i>
                                                    </button>
                                                    <button
                                                        className="saved-vendors-action-btn saved-vendors-unsave-btn"
                                                        onClick={() => handleUnsave(vendor)}
                                                        title="Unsave Vendor"
                                                    >
                                                        <i className="fas fa-heart"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {pagination.total_pages > 1 && (
                            <div className="compact-pagination">
                                <button
                                    className="pagination-btn-small"
                                    disabled={pagination.page === 1}
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                >
                                    <i className="fas fa-chevron-left"></i>
                                </button>

                                <div className="pagination-info-small">
                                    {pagination.page} / {pagination.total_pages}
                                </div>

                                <button
                                    className="pagination-btn-small"
                                    disabled={pagination.page === pagination.total_pages}
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                >
                                    <i className="fas fa-chevron-right"></i>
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default SavedVendorsPage;