import React, { useState, useEffect } from 'react';
import { getVendorReviewList, replyToReview } from '../../api/api';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';

const ReviewList = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({
        status: '' // active, inactive, pending
    });
    const [totalReviews, setTotalReviews] = useState(0);
    const [showReplyPopup, setShowReplyPopup] = useState(false);
    const [currentReview, setCurrentReview] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await getVendorReviewList(filters);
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

    // Reply functionality
    const openReplyPopup = (review) => {
        setCurrentReview(review);
        setReplyText('');
        setShowReplyPopup(true);
    };

    const closeReplyPopup = () => {
        setShowReplyPopup(false);
        setCurrentReview(null);
        setReplyText('');
        setSubmitting(false);
    };

    const handleReplySubmit = async () => {
        if (!replyText.trim()) {
            alert('Please enter a reply message');
            return;
        }

        if (!currentReview) {
            alert('No review selected');
            return;
        }

        try {
            setSubmitting(true);

            const replyData = {
                review_id: currentReview.id,
                message: replyText.trim()
            };

            const response = await replyToReview(replyData);

            if (response.success) {
                const newReply = {
                    message: replyText.trim(),
                    role: 'vendor',
                    created_at: new Date().toISOString(),
                    time: new Date().toLocaleString(),
                    user: {
                        id: 24,
                        name: 'Vendor',
                        email: '',
                        phone: '',
                        image: ''
                    }
                };

                setReviews(prevReviews => 
                    prevReviews.map(review => 
                        review.id === currentReview.id 
                            ? {
                                ...review,
                                replies_with_user: [
                                    ...(review.replies_with_user || []),
                                    newReply
                                ]
                            }
                            : review
                    )
                );

                alert('Reply submitted successfully!');
                closeReplyPopup();
            } else {
                alert('Failed to submit reply. Please try again.');
            }
        } catch (err) {
            console.error('Error submitting reply:', err);
            alert('Failed to submit reply. Please try again.');
        } finally {
            setSubmitting(false);
        }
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
            {/* Reply Popup */}
            {showReplyPopup && currentReview && (
                <div className="review-popup-overlay">
                    <div className="review-reply-popup">
                        <div className="popup-header-small">
                            <h3>Reply to Review</h3>
                            <button 
                                className="popup-close-small"
                                onClick={closeReplyPopup}
                                disabled={submitting}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <div className="popup-content-small">
                            <div className="review-preview-small">
                                <div className="preview-item">
                                    <span className="preview-label">Customer:</span>
                                    <span className="preview-value">{currentReview.User?.name || 'Anonymous'}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Rating:</span>
                                    <span className="preview-value">
                                        {renderStars(currentReview.rating)} ({currentReview.rating}/5)
                                    </span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Comment:</span>
                                    <span className="preview-value">{truncateText(currentReview.comment, 50)}</span>
                                </div>
                            </div>
                            
                            <div className="reply-input-section">
                                <label htmlFor="reply-text">Your Reply:</label>
                                <textarea
                                    id="reply-text"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Type your reply here..."
                                    rows="3"
                                    className="reply-textarea-small"
                                    disabled={submitting}
                                />
                            </div>
                        </div>

                        <div className="popup-actions-small">
                            <button 
                                onClick={closeReplyPopup}
                                className="review-btn review-btn-cancel"
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleReplySubmit}
                                className="review-btn review-btn-submit"
                                disabled={!replyText.trim() || submitting}
                            >
                                {submitting ? (
                                    <><i className="fas fa-spinner fa-spin"></i> Sending...</>
                                ) : (
                                    <><i className="fas fa-paper-plane"></i> Send Reply</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="review-table-header">
                <h1 className="review-table-title">Customer Reviews</h1>
                <div className="header-actions-small">
                    {/* <button onClick={fetchReviews} className="refresh-btn-small">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button> */}
                </div>
            </div>

            {/* Stats and Filters */}
            <div className="review-table-controls">
                <div className="review-stats-small">
                    {/* <div className="stat-item">
                        <span className="stat-number">{totalReviews}</span>
                        <span className="stat-label">Total</span>
                    </div> */}
                    {/* <div className="stat-item">
                        <span className="stat-number">{reviews.filter(review => review.status === 'active').length}</span>
                        <span className="stat-label">Active</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">{reviews.filter(review => review.status === 'pending').length}</span>
                        <span className="stat-label">Pending</span>
                    </div> */}
                </div>

                {/* <div className="filter-section-small">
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
                </div> */}
            </div>

            {reviews.length === 0 ? (
                <div className="no-reviews-table">
                    <i className="fas fa-comments no-reviews-icon"></i>
                    <h3>No Reviews Found</h3>
                    <p>
                        {filters.status 
                            ? `No ${filters.status} reviews found.`
                            : 'You don\'t have any reviews yet.'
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
                                <th>Customer</th>
                                <th>Rating</th>
                                <th>Comment</th>
                                <th>Listing</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Replies</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reviews.map((review) => (
                                <tr key={review.id} className="review-table-row">
                                    <td className="customer-cell">
                                        <div className="customer-info-small">
                                            <div className="customer-avatar-small">
                                                {review.User?.image ? (
                                                    <img src={review.User.image} alt={review.User.name} />
                                                ) : (
                                                    <div className="avatar-placeholder-small">
                                                        {review.User?.name?.charAt(0) || 'U'}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="customer-details">
                                                <div className="customer-name">{truncateText(review.User?.name, 15)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="rating-cell">
                                        <div className="rating-stars-small">
                                            {renderStars(review.rating)}
                                            <span className="rating-number">({review.rating})</span>
                                        </div>
                                    </td>
                                    <td className="comment-cell" title={review.comment}>
                                        {truncateText(review.comment, 40)}
                                    </td>
                                    <td className="listing-cell" title={review.Listing?.title}>
                                        {truncateText(review.Listing?.title, 20)}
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
                                    </td>
                                    <td className="actions-cell">
                                        <button 
                                            onClick={() => openReplyPopup(review)}
                                            className="review-action-btn reply-btn"
                                            title="Reply to Review"
                                        >
                                            <i className="fas fa-reply"></i>
                                        </button>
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

export default ReviewList;