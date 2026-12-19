import React, { useState, useEffect } from 'react';
import { getUserReviewList } from '../../api/api';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';

const UserReviewList = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({
        status: '' // active, inactive, pending
    });
    const [totalReviews, setTotalReviews] = useState(0);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await getUserReviewList(filters);
            setReviews(response.data_reviews || []);
            setTotalReviews(response.total_reviews || 0);
        } catch (err) {
            setError('Failed to fetch reviews. Please try again.');
            console.error('Error fetching reviews:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, [filters]);

    const handleFilterChange = (filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));
    };

    const clearFilters = () => {
        setFilters({
            status: ''
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric'
        });
    };

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, index) => (
            <span
                key={index}
                className={`star ${index < rating ? 'filled' : ''}`}
            >
                ★
            </span>
        ));
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            active: { class: 'active', label: 'Active' },
            inactive: { class: 'inactive', label: 'Inactive' },
            pending: { class: 'pending', label: 'Pending' }
        };

        const config = statusConfig[status] || { class: 'pending', label: status };

        return (
            <span className={`review-status-badge ${config.class}`}>
                {config.label}
            </span>
        );
    };

    const truncateText = (text, maxLength = 30) => {
        if (!text) return 'N/A';
        return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
    };

    if (loading) {
        return (
            <div className="review-table-loading">
                <div className="loading-spinner-small"></div>
                <p>Loading reviews...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="review-table-error">
                <i className="fas fa-exclamation-triangle"></i>
                <h3>Error Loading Reviews</h3>
                <p>{error}</p>
                <button onClick={fetchReviews} className="retry-btn-small">
                    <i className="fas fa-redo"></i> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="review-table-container">
            <div className="review-table-header">
                <h1 className="review-table-title">My Reviews</h1>
                <div className="header-actions-small">
                    {/* <button onClick={fetchReviews} className="refresh-btn-small">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button> */}
                </div>
            </div>

            {/* Stats and Filters */}
            <div className="review-table-controls">
                <div className="review-stats-small">
                    <div className="stat-item">
                        <span className="stat-number">{totalReviews}</span>
                        <span className="stat-label">Total</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">{reviews.filter(review => review.status === 'active').length}</span>
                        <span className="stat-label">Active</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">{reviews.filter(review => review.status === 'pending').length}</span>
                        <span className="stat-label">Pending</span>
                    </div>
                </div>

                <div className="filter-section-small">
                    <select
                        value={filters.status}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                        className="filter-select-small"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="pending">Pending</option>
                    </select>

                    {filters.status && (
                        <button onClick={clearFilters} className="clear-filters-btn-small">
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {reviews.length === 0 ? (
                <div className="no-reviews-table">
                    <i className="fas fa-comments no-reviews-icon"></i>
                    <h3>No Reviews Found</h3>
                    <p>
                        {filters.status
                            ? `No ${filters.status} reviews found.`
                            : 'You haven\'t written any reviews yet.'
                        }
                    </p>
                    {/* {filters.status && (
                        <button onClick={clearFilters} className="review-btn review-btn-primary">
                            Show All Reviews
                        </button>
                    )} */}
                </div>
            ) : (
                <div className="review-table-wrapper">
                    <table className="reviews-table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Rating</th>
                                <th>My Comment</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Replies</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reviews.map((review) => (
                                <tr key={review.id} className="review-table-row">
                                    <td className="user-review-listing-cell" title={review.Listing?.title}>
                                        <div className="user-review-listing-inline">
                                            {review.Listing?.feature_image ? (
                                                <img 
                                                    src={review.Listing.feature_image} 
                                                    alt={review.Listing.title} 
                                                    className="user-review-listing-image"
                                                    loading="lazy"
                                                    decoding="async" 
                                                />
                                            ) : null}
                                            {/* <span className="user-review-listing-title">
                                                {truncateText(review.Listing?.title, 30)}
                                            </span> */}
                                        </div>
                                    </td>
                                  <td className="rating-cell">
    <div className="user-review-rating-large">
        {renderStars(review.rating)}
        <span className="user-review-rating-number">({review.rating})</span>
    </div>
</td>
                                    <td className="comment-cell" title={review.comment}>
                                        {truncateText(review.comment, 40)}
                                    </td>
                                    <td className="date-cell">
                                        {formatDate(review.createdAt)}
                                    </td>
                                    <td className="status-cell">
                                        {getStatusBadge(review.status)}
                                    </td>
                                    <td className="replies-cell">
                                        <span className="replies-count">
                                            {review.replies_with_user?.length || 0}
                                        </span>
                                        {review.replies_with_user?.length > 0 && (
                                            <span className="replies-info" title="Has replies">
                                                <i className="fas fa-comment-dots"></i>
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default UserReviewList;