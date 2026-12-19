import React, { useState, useEffect } from 'react';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';
import { getUserBookings } from '../../api/api';

const EventConfirmedBooking = () => {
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
  const [paymentData, setPaymentData] = useState({
    booking_id: '',
    status: '',
    amount: '',
    remarks: ''
  });
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    fetchVendorBookings();
  }, [pagination.page]);

  // Search filter effect
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredBookings(bookings);
    } else {
      const filtered = bookings.filter(booking => {
        const searchLower = searchTerm.toLowerCase();
        return (
          // Event
          booking.event_type?.toLowerCase().includes(searchLower) ||
          // Client Name
          booking.contact_name?.toLowerCase().includes(searchLower) ||
          // Client Phone
          booking.contact_phone?.toLowerCase().includes(searchLower) ||
          // Date
          formatDate(booking.event_date).toLowerCase().includes(searchLower) ||
          // Guests
          booking.guest_count?.toString().includes(searchLower) ||
          // Budget
          formatBudget(booking.budget).toLowerCase().includes(searchLower)
        );
      });
      setFilteredBookings(filtered);
    }
  }, [searchTerm, bookings]);

  const fetchVendorBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      const response = await getUserBookings(params);

      if (response.success) {
        // CORRECTED: Properly map from data_booking array
        setBookings(response.data_booking || []);
        setFilteredBookings(response.data_booking || []);
        setPagination(response.pagination || pagination);
      } else {
        // Fallback to other possible response structures
        const bookingsData = response.data || response.bookings || [];
        setBookings(bookingsData);
        setFilteredBookings(bookingsData);
      }
    } catch (err) {
      console.error('Error fetching vendor bookings:', err);
      setError('Failed to load bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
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

  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({
      ...prev,
      [name]: name === 'amount' ? (value === '' ? '' : parseFloat(value) || 0) : value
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
      fetchVendorBookings(); // Refresh bookings
    } catch (error) {
      console.error('Error creating payment log:', error);
      alert('Failed to create payment log');
    } finally {
      setPaymentLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatBudget = (budget) => {
    if (!budget) return 'N/A';
    if (typeof budget === 'string') {
      const amounts = budget.split('-');
      if (amounts.length === 2) {
        return `₹${parseInt(amounts[0]) / 1000}k-₹${parseInt(amounts[1]) / 1000}k`;
      }
    }
    return `₹${parseInt(budget) / 1000}k`;
  };

  const truncateText = (text, maxLength = 20) => {
    if (!text) return 'N/A';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  // Added function to get status color
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'confirmed':
        return 'status-completed';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
      case 'failed':
        return 'status-cancelled';
      case 'in_progress':
      case 'processing':
        return 'status-in-progress';
      default:
        return 'status-default';
    }
  };

  if (loading) {
    return (
      <div className="bookings-compact-container">
        <div className="bookings-loading-small">
          <div className="loading-spinner-small"></div>
          <p>Loading bookings...</p>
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
          <button onClick={fetchVendorBookings} className="retry-btn-small">
            <i className="fas fa-redo"></i> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-compact-container">
      <div className="bookings-header-compact">
        <h1 className="bookings-title-small">All Bookings</h1>
        <div className="header-actions-small">
          {/* Search Input */}
          <div className="search-container-n">
            <input
              type="text"
              placeholder="Search by event, client, date, guests or budget..."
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
          {/* <button onClick={fetchVendorBookings} className="refresh-btn-small">
            <i className="fas fa-sync-alt"></i> Refresh
          </button> */}
        </div>
      </div>

      {/* Results info */}
      {filteredBookings.length > 0 && (
        <div className="results-info-n">
          <span>Showing {filteredBookings.length} of {bookings.length} bookings</span>
        </div>
      )}

      {/* Compact Bookings Table */}
      <div className="bookings-table-compact">
        {filteredBookings.length === 0 ? (
          <div className="no-bookings-small">
            <i className="fas fa-calendar-times no-bookings-icon-small"></i>
            <h3>{searchTerm ? 'No Matching Bookings' : 'No Bookings Found'}</h3>
            <p>
              {searchTerm 
                ? 'No results match your search criteria. Try different keywords.' 
                : 'You don\'t have any bookings yet.'}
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
                    <th>Date</th>
                    <th>Guests</th>
                    <th>Budget</th>
                    <th>Status</th>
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
                      <td className="compact-event-date">{formatDate(booking.event_date)}</td>
                      <td className="compact-guest-count">{booking.guest_count || '0'}</td>
                      <td className="compact-budget">{formatBudget(booking.budget)}</td>
                      <td className="compact-status">
                        <span className={`status-badge ${getStatusColor(booking.current_status)}`}>
                          {booking.current_status || booking.status || 'N/A'}
                        </span>
                      </td>
                      <td className="compact-actions">
                        <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                          <button
                            className="view-details-btn-small"
                            onClick={() => handleViewDetails(booking)}
                            title="View Full Details"
                          >
                            <i className="fas fa-eye"></i>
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
              <h3 className="popup-title">
                Booking Details
              </h3>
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
                    <span className="popup-value">{selectedBooking.event_type || 'N/A'}</span>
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
                    <span className="popup-value contact-phone">{selectedBooking.contact_phone}</span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Email:</span>
                    <span className="popup-value contact-email">{selectedBooking.contact_email}</span>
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

                {/* Preferred Vendors */}
                {selectedBooking.preferredVendorDetails && selectedBooking.preferredVendorDetails.length > 0 && (
                  <div className="popup-detail-group">
                    <h4 className="popup-group-title">Preferred Vendors</h4>
                    <div className="popup-categories">
                      {selectedBooking.preferredVendorDetails.map((vendor, index) => (
                        <span key={vendor.id || index} className="popup-category-tag">
                          {vendor.name}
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
                    <span className={`popup-status ${getStatusColor(selectedBooking.current_status)}`}>
                      {selectedBooking.current_status || selectedBooking.status}
                    </span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Created:</span>
                    <span className="popup-value">{formatDateTime(selectedBooking.createdAt)}</span>
                  </div>
                  {selectedBooking.current_remarks && (
                    <div className="popup-detail-item">
                      <span className="popup-label">Remarks:</span>
                      <span className="popup-value">{selectedBooking.current_remarks}</span>
                    </div>
                  )}
                </div>

                {/* Payment Status */}
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Payment Status</h4>
                  <div className="popup-detail-item">
                    <span className="popup-label">Status:</span>
                    <span className={`popup-status ${selectedBooking.current_payment_status === 'paid' ? 'status-completed' : 'status-pending'}`}>
                      {selectedBooking.current_payment_status || 'unpaid'}
                    </span>
                  </div>
                  {selectedBooking.current_payment_amount > 0 && (
                    <div className="popup-detail-item">
                      <span className="popup-label">Amount:</span>
                      <span className="popup-value payment-amount">
                        ₹{selectedBooking.current_payment_amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>

              </div>
            </div>

            <div className="popup-footer">
              <button
                className="popup-close-btn"
                onClick={closePopup}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Log Popup */}
      {showPaymentPopup && selectedBooking && (
        <div className="booking-popup-overlay" onClick={closePaymentPopup}>
          <div className="booking-popup-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="popup-header">
              <h3 className="popup-title">
                Create Payment Log 
              </h3>
              <button className="popup-close" onClick={closePaymentPopup}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="popup-body">
              <div className="popup-details-grid">
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Payment Information</h4>

                  <div className="popup-detail-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '5px' }}>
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

                  <div className="popup-detail-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '5px' }}>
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
              <button
                className="popup-close-btn"
                onClick={closePaymentPopup}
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
                className="payment-submit-btn"
                onClick={handlePaymentSubmit}
                disabled={paymentLoading}
                style={{
                  padding: '10px 20px',
                  backgroundColor: paymentLoading ? '#6c757d' : '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: paymentLoading ? 'not-allowed' : 'pointer'
                }}
              >
                {paymentLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Creating...</>
                ) : (
                  <><i className="fas fa-check"></i> Create Payment Log</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventConfirmedBooking;