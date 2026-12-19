import React, { useState, useEffect } from 'react';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';
import { getUserBookings, createReview } from '../../api/api';
import { getToken } from '../../utils/auth';

const UserConfirmedBooking = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search state
  const [searchTerm, setSearchTerm] = useState('');

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total_items: 0,
    total_pages: 0
  });
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingPopup, setShowBookingPopup] = useState(false);
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [showReviewPopup, setShowReviewPopup] = useState(false);
  const [paymentData, setPaymentData] = useState({
    booking_id: '',
    status: '',
    amount: '',
    remarks: ''
  });
  const token = getToken();
  console.log("TOKENNNN:___", token)
  const [reviewData, setReviewData] = useState({
    listing_id: '',
    rating: 5,
    comment: ''
  });
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    fetchUserBookings();
  }, [pagination.page]);

  // Search filter effect (client-side search on already filtered data)
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredBookings(bookings);
    } else {
      const filtered = bookings.filter(booking => {
        const searchLower = searchTerm.toLowerCase();
        return (
          booking.event_type?.toLowerCase().includes(searchLower) ||
          booking.contact_name?.toLowerCase().includes(searchLower) ||
          booking.contact_phone?.toLowerCase().includes(searchLower) ||
          formatDate(booking.event_date).toLowerCase().includes(searchLower) ||
          booking.guest_count?.toString().includes(searchLower) ||
          formatBudget(booking.budget).toLowerCase().includes(searchLower) ||
          booking.location?.toLowerCase().includes(searchLower) ||
          booking.listing_details?.title?.toLowerCase().includes(searchLower)
        );
      });
      setFilteredBookings(filtered);
    }
  }, [searchTerm, bookings]);

  const fetchUserBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: pagination.page,
        limit: pagination.limit,
        status: 'confirmed'
      };

      const response = await getUserBookings(params);

      if (response.success) {
        const confirmedBookings = response.data_booking || [];

        setBookings(confirmedBookings);
        setFilteredBookings(confirmedBookings);

        setPagination(response.pagination || {
          page: pagination.page,
          limit: pagination.limit,
          total_items: confirmedBookings.length,
          total_pages: Math.ceil(confirmedBookings.length / pagination.limit)
        });
      } else {
        const allBookings = response.data || response.bookings || [];
        const confirmedBookings = allBookings.filter(booking => {
          const currentStatus = (booking.current_status || booking.status || '').toLowerCase();
          return currentStatus === 'accepted' || currentStatus === 'confirmed' || currentStatus === 'approved';
        });

        setBookings(confirmedBookings);
        setFilteredBookings(confirmedBookings);

        setPagination(prev => ({
          ...prev,
          total_items: confirmedBookings.length,
          total_pages: Math.ceil(confirmedBookings.length / prev.limit)
        }));
      }
    } catch (err) {
      console.error('Error fetching user bookings:', err);
      setError('Failed to load bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowBookingPopup(true);
  };

  const closePopup = () => {
    setShowBookingPopup(false);
    setSelectedBooking(null);
  };

  const handleCreatePayment = (booking) => {
    setSelectedBooking(booking);
    setPaymentData({
      booking_id: booking.id,
      status: '',
      amount: '',
      remarks: ''
    });
    setShowPaymentPopup(true);
  };

  const closePaymentPopup = () => {
    setShowPaymentPopup(false);
    setSelectedBooking(null);
    setPaymentData({
      booking_id: '',
      status: '',
      amount: '',
      remarks: ''
    });
  };

  const handleCreateReview = (booking) => {
    setSelectedBooking(booking);
    setReviewData({
      listing_id: booking.listing_id || '',
      rating: 5,
      comment: ''
    });
    setShowReviewPopup(true);
  };

  const closeReviewPopup = () => {
    setShowReviewPopup(false);
    setSelectedBooking(null);
    setReviewData({
      listing_id: '',
      rating: 5,
      comment: ''
    });
  };

  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({
      ...prev,
      [name]: name === 'amount' ? (value === '' ? '' : parseFloat(value) || 0) : value
    }));
  };

  const handleReviewInputChange = (e) => {
    const { name, value } = e.target;
    setReviewData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingChange = (rating) => {
    setReviewData(prev => ({
      ...prev,
      rating: rating
    }));
  };

  const handlePaymentSubmit = async () => {
    if (!paymentData.amount || paymentData.amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    if (!paymentData.status) {
      alert('Please select a payment status');
      return;
    }

    try {
      setPaymentLoading(true);
      // TODO: Implement API call to create payment log
      // await createPaymentLog(paymentData);
      alert('Payment log created successfully!');
      closePaymentPopup();
      fetchUserBookings();
    } catch (error) {
      console.error('Error creating payment log:', error);
      alert('Failed to create payment log');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleReviewSubmit = async () => {
    if (!reviewData.rating) {
      alert('Please select a rating');
      return;
    }
    if (!reviewData.comment.trim()) {
      alert('Please enter a review comment');
      return;
    }

    try {
      setReviewLoading(true);

      // Create FormData for multipart/form-data
      const formData = new FormData();
      formData.append('listing_id', reviewData.listing_id);
      formData.append('rating', reviewData.rating);
      formData.append('comment', reviewData.comment);

      // Call the createReview API
      const response = await createReview(formData);

      if (response.success) {
        alert('Review submitted successfully!');
        closeReviewPopup();
      } else {
        alert(response.message || 'Failed to submit review. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      alert(error.response?.data?.message || 'Failed to submit review. Please try again.');
    } finally {
      setReviewLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';

    try {
      // Check if date is in DD.MM.YYYY format
      if (dateString.includes('.')) {
        const parts = dateString.split('.');
        if (parts.length === 3) {
          const day = parts[0];
          const month = parseInt(parts[1]);
          const year = parts[2];
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          return `${monthNames[month - 1]} ${day}, ${year}`;
        }
      }

      // Try parsing as standard date (ISO or other formats)
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      }

      return dateString;
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'N/A';
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';

    try {
      // Check if date is in DD.MM.YYYY format
      if (dateString.includes('.')) {
        const parts = dateString.split('.');
        if (parts.length === 3) {
          const day = parts[0];
          const month = parseInt(parts[1]);
          const year = parts[2];
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          // For datetime, we only have date part, time might be separate
          return `${monthNames[month - 1]} ${day}, ${year}`;
        }
      }

      // Try parsing as standard date
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }

      return dateString;
    } catch (error) {
      console.error('Error formatting datetime:', error);
      return 'N/A';
    }
  };

  const formatBudget = (budget) => {
    if (!budget) return 'N/A';
    if (typeof budget === 'string') {
      const amounts = budget.split('-');
      if (amounts.length === 2) {
        const minAmount = parseInt(amounts[0]);
        const maxAmount = parseInt(amounts[1]);

        if (minAmount >= 100000) {
          return `₹${minAmount / 100000}L-₹${maxAmount / 100000}L`;
        } else if (minAmount >= 1000) {
          return `₹${minAmount / 1000}k-₹${maxAmount / 1000}k`;
        }
        return `₹${minAmount}-₹${maxAmount}`;
      }
    }
    const amount = parseInt(budget);
    if (amount >= 100000) {
      return `₹${amount / 100000}L`;
    } else if (amount >= 1000) {
      return `₹${amount / 1000}k`;
    }
    return `₹${amount}`;
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text) return 'N/A';
    if (typeof text !== 'string') return String(text);
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  if (loading) {
    return (
      <div className="bookings-compact-container">
        <div className="bookings-loading-small">
          <div className="loading-spinner-small"></div>
          <p>Loading confirmed bookings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bookings-compact-container">
        <div className="bookings-error-small">
          <i className="fas fa-exclamation-triangle error-icon-small"></i>
          <h3>Error Loading Bookings</h3>
          <p>{error}</p>
          <button onClick={fetchUserBookings} className="retry-btn-small">
            <i className="fas fa-redo"></i> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-compact-container">
      <div className="bookings-header-compact">
        <h1 className="bookings-title-small">Confirmed Bookings</h1>
        <div className="header-actions-small">
          {/* Search Input */}
          <div className="search-container-n">
            <input
              type="text"
              placeholder="Search confirmed bookings by event, client, date, guests, budget or location..."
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
        </div>
      </div>

      {/* Results info */}
      {filteredBookings.length > 0 && (
        <div className="results-info-n">
          <span>Showing {filteredBookings.length} confirmed booking{filteredBookings.length !== 1 ? 's' : ''}</span>
        </div>
      )}

      {/* Compact Bookings Table */}
      <div className="bookings-table-compact">
        {filteredBookings.length === 0 ? (
          <div className="no-bookings-small">
            <i className="fas fa-calendar-check no-bookings-icon-small"></i>
            <h3>{searchTerm ? 'No Matching Confirmed Bookings' : 'No Confirmed Bookings Found'}</h3>
            <p>
              {searchTerm
                ? 'No results match your search criteria. Try different keywords.'
                : 'You don\'t have any confirmed bookings yet.'}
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
                    <th>S.No</th>
                    <th>Event</th>
                    <th>Client</th>
                    <th>Vendor/Listing</th>  {/* New column */}

                    <th>Date</th>
                    <th>Guests</th>
                    <th>Budget</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking, index) => (
                    <tr key={booking.id} className="compact-booking-row">
                      <td className="compact-booking-id">
                        {(pagination.page - 1) * pagination.limit + index + 1}
                      </td>
                      <td className="compact-event-type">
                        {booking.event_type ?
                          booking.event_type.charAt(0).toUpperCase() + booking.event_type.slice(1)
                          : 'N/A'
                        }
                      </td>
                      <td className="compact-client-info">
                        <div className="compact-client-name" title={booking.contact_name}>
                          {truncateText(booking.contact_name, 15)}
                        </div>
                        <div className="compact-client-phone" title={booking.contact_phone}>
                          {truncateText(booking.contact_phone, 12)}
                        </div>
                      </td>
                      <td className="compact-listing-info">
                        {booking.listing_details ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {booking.listing_details.feature_image ? (
                              <div className="service-image-small">
                                <img
                                  src={booking.listing_details.feature_image}
                                  alt={booking.listing_details.title}
                                  style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
                                  loading="lazy"
                                  decoding="async"
                                />
                              </div>
                            ) : null}
                            <div className="compact-listing-title" title={booking.listing_details.title}>
                              {truncateText(booking.listing_details.title, 15)}
                            </div>
                          </div>
                        ) : (
                          <span>N/A</span>
                        )}
                      </td>
                      <td className="compact-event-date">{formatDate(booking.event_date)}</td>
                      <td className="compact-guest-count">{booking.guest_count || '0'}</td>
                      <td className="compact-budget">{formatBudget(booking.budget)}</td>
                      <td className="compact-location" title={booking.location}>
                        {truncateText(booking.location, 12)}
                      </td>
                      <td className="compact-actions">
                        <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                          <button
                            className="view-details-btn-small"
                            onClick={() => handleViewDetails(booking)}
                            title="View Full Details"
                            style={{
                              padding: '6px 8px',
                              backgroundColor: '#4d2e67',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            <i className="fas fa-eye"></i>
                          </button>
                          <button
                            className="review-btn-small"
                            onClick={() => handleCreateReview(booking)}
                            title="Write a Review"
                            style={{
                              padding: '6px 8px',
                              backgroundColor: '#ffc107',
                              color: '#000',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            <i className="fas fa-star"></i>
                          </button>
                          {booking.current_payment_status === 'unpaid' && (
                            <button
                              className="payment-log-btn-small"
                              onClick={() => handleCreatePayment(booking)}
                              title="Create Payment Log"
                              style={{
                                padding: '6px 8px',
                                backgroundColor: '#28a745',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '12px'
                              }}
                            >
                              <i className="fas fa-money-bill-wave"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Compact Pagination */}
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

      {/* Booking Details Popup */}
      {showBookingPopup && selectedBooking && (
        <div className="booking-popup-overlay" onClick={closePopup}>
          <div className="booking-popup-content" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h3 className="popup-title">Confirmed Booking Details</h3>
              <button className="popup-close" onClick={closePopup}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="popup-body">
              <div className="popup-details-grid">
                {/* Basic Info */}

                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Event Info</h4>
                  <div className="popup-detail-item">
                    <span className="popup-label">Type:</span>
                    <span className="popup-value">{selectedBooking.event_type ? selectedBooking.event_type.charAt(0).toUpperCase() + selectedBooking.event_type.slice(1) : 'N/A'}</span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Date:</span>
                    <span className="popup-value">{formatDate(selectedBooking.event_date)}</span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Guests:</span>
                    <span className="popup-value">{selectedBooking.guest_count || '0'}</span>
                  </div>
                </div>
                {/* Add this section in the popup-details-grid */}
                {selectedBooking.listing_details && (
                  <div className="popup-detail-group">
                    <h4 className="popup-group-title">Listing/Vendor Details</h4>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                      {selectedBooking.listing_details.feature_image && (
                        <img
                          src={selectedBooking.listing_details.feature_image}
                          alt={selectedBooking.listing_details.title}
                          style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }}
                        />
                      )}
                      <div>
                        <div className="popup-detail-item">
                          <span className="popup-label">Title:</span>
                          <span className="popup-value">{selectedBooking.listing_details.title}</span>
                        </div>
                        <div className="popup-detail-item">
                          <span className="popup-label">Listing ID:</span>
                          <span className="popup-value">{selectedBooking.listing_details.id}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {/* Budget & Location */}
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Budget & Location</h4>
                  <div className="popup-detail-item">
                    <span className="popup-label">Budget:</span>
                    <span className="popup-value budget-highlight">{formatBudget(selectedBooking.budget)}</span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Location:</span>
                    <span className="popup-value">{selectedBooking.location || 'N/A'}</span>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Contact</h4>
                  <div className="popup-detail-item">
                    <span className="popup-label">Name:</span>
                    <span className="popup-value">{selectedBooking.contact_name || 'N/A'}</span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Phone:</span>
                    <span className="popup-value contact-phone">{selectedBooking.contact_phone || 'N/A'}</span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Email:</span>
                    <span className="popup-value contact-email">{selectedBooking.contact_email || 'N/A'}</span>
                  </div>
                </div>

                {/* Services */}
                {selectedBooking.vendor_category_details && selectedBooking.vendor_category_details.length > 0 && (
                  <div className="popup-detail-group">
                    <h4 className="popup-group-title">Services Required</h4>
                    <div className="popup-categories">
                      {selectedBooking.vendor_category_details.map((category, index) => (
                        <span key={category.id || index} className="popup-category-tag">
                          {category.title}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Special Requirements */}
                {selectedBooking.special_requirements && (
                  <div className="popup-detail-group">
                    <h4 className="popup-group-title">Special Requirements</h4>
                    <div className="popup-requirements">
                      {selectedBooking.special_requirements}
                    </div>
                  </div>
                )}

                {/* Status */}
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Booking Status</h4>
                  <div className="popup-detail-item">
                    <span className="popup-label">Status:</span>
                    <span className="popup-status status-completed">✓ Confirmed</span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Created:</span>
                    <span className="popup-value">{formatDateTime(selectedBooking.createdAt)}</span>
                  </div>
                  {selectedBooking.current_status_updated_at && (
                    <div className="popup-detail-item">
                      <span className="popup-label">Confirmed On:</span>
                      <span className="popup-value">{formatDateTime(selectedBooking.current_status_updated_at)}</span>
                    </div>
                  )}
                </div>

                {/* Payment Status */}
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Payment Status</h4>
                  <div className="popup-detail-item">
                    <span className="popup-label">Status:</span>
                    <span className={`popup-status ${selectedBooking.current_payment_status === 'paid' ? 'status-completed' : 'status-pending'}`}>
                      {selectedBooking.current_payment_status === 'paid' ? '✓ Paid' : selectedBooking.current_payment_status === 'unpaid' ? '⚠ Unpaid' : selectedBooking.current_payment_status || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="popup-footer">
              <button className="popup-close-btn" onClick={closePopup}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Log Popup */}
      {showPaymentPopup && selectedBooking && (
        <div className="booking-popup-overlay" onClick={closePaymentPopup}>
          <div className="booking-popup-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="popup-header">
              <h3 className="popup-title">Create Payment Log - Booking #{selectedBooking.id}</h3>
              <button className="popup-close" onClick={closePaymentPopup}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="popup-body">
              <div className="popup-details-grid">
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Payment Information</h4>

                  <div className="popup-detail-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '5px', marginBottom: '15px' }}>
                    <span className="popup-label">Amount (₹)*</span>
                    <input
                      type="number"
                      name="amount"
                      value={paymentData.amount}
                      onChange={handlePaymentInputChange}
                      placeholder="Enter amount"
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div className="popup-detail-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '5px', marginBottom: '15px' }}>
                    <span className="popup-label">Status*</span>
                    <select
                      name="status"
                      value={paymentData.status}
                      onChange={handlePaymentInputChange}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="">Select Status</option>
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>

                  <div className="popup-detail-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '5px' }}>
                    <span className="popup-label">Remarks</span>
                    <textarea
                      name="remarks"
                      value={paymentData.remarks}
                      onChange={handlePaymentInputChange}
                      placeholder="Enter payment remarks"
                      rows="3"
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px',
                        resize: 'vertical'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="popup-footer">
              <button className="popup-close-btn" onClick={closePaymentPopup}>Cancel</button>
              <button className="payment-submit-btn" onClick={handlePaymentSubmit} disabled={paymentLoading}>
                {paymentLoading ? <><i className="fas fa-spinner fa-spin"></i> Creating...</> : <><i className="fas fa-check"></i> Create Payment Log</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Popup - Without Images */}
      {showReviewPopup && selectedBooking && (
        <div className="booking-popup-overlay" onClick={closeReviewPopup}>
          <div className="booking-popup-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="popup-header">
              <h3 className="popup-title">Write a Review</h3>
              <button className="popup-close" onClick={closeReviewPopup}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="popup-body">
              <div className="popup-details-grid">
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Rate Your Experience</h4>

                  {/* Rating Stars */}
                  <div className="popup-detail-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '10px', marginBottom: '20px' }}>
                    <span className="popup-label">Rating *</span>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleRatingChange(star)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '30px',
                            color: star <= reviewData.rating ? '#ffc107' : '#ddd',
                            transition: 'color 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                          }}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div className="popup-detail-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '5px' }}>
                    <span className="popup-label">Comment *</span>
                    <textarea
                      name="comment"
                      value={reviewData.comment}
                      onChange={handleReviewInputChange}
                      placeholder="Share your experience with this vendor..."
                      rows="5"
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px',
                        resize: 'vertical'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="popup-footer">
              <button
                className="popup-close-btn"
                onClick={closeReviewPopup}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  marginRight: '10px'
                }}
              >
                Cancel
              </button>
              <button
                className="review-submit-btn"
                onClick={handleReviewSubmit}
                disabled={reviewLoading}
                style={{
                  padding: '10px 20px',
                  backgroundColor: reviewLoading ? '#6c757d' : '#ffc107',
                  color: '#000',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: reviewLoading ? 'not-allowed' : 'pointer'
                }}
              >
                {reviewLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Submitting...</>
                ) : (
                  <><i className="fas fa-star"></i> Submit Review</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserConfirmedBooking;