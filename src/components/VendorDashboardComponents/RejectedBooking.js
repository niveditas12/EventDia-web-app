import React, { useState, useEffect } from 'react';
import { getVendorBookings } from '../../api/api';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';

const RejectedBooking = () => {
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

  useEffect(() => {
    fetchRejectedBookings();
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
          formatDate(booking.event_date).toLowerCase().includes(searchLower) ||
          booking.guest_count?.toString().includes(searchLower) ||
          formatBudget(booking.budget).toLowerCase().includes(searchLower) ||
          booking.location?.toLowerCase().includes(searchLower) ||
          (booking.updatedAt ? formatDate(booking.updatedAt).toLowerCase().includes(searchLower) : false) ||
          booking.current_remarks?.toLowerCase().includes(searchLower)
        );
      });
      setFilteredBookings(filtered);
    }
  }, [searchTerm, bookings]);

  const fetchRejectedBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: pagination.page,
        limit: pagination.limit,
        status: 'rejected' // 🔑 KEY CHANGE: Filter by status on the API side
      };

      const response = await getVendorBookings(params);

      if (response.success) {
        // The API now returns only rejected bookings
        const rejectedBookings = response.data_booking || [];

        setBookings(rejectedBookings);
        setFilteredBookings(rejectedBookings);

        // Update pagination with the response pagination
        setPagination(response.pagination || {
          page: pagination.page,
          limit: pagination.limit,
          total_items: rejectedBookings.length,
          total_pages: Math.ceil(rejectedBookings.length / pagination.limit)
        });
      } else {
        // Fallback: try to get data from response
        const allBookings = response.data || response.bookings || [];
        const rejectedBookings = allBookings.filter(booking => {
          const currentStatus = (booking.current_status || booking.status || '').toLowerCase();
          return currentStatus === 'rejected' || currentStatus === 'cancelled' || currentStatus === 'declined';
        });

        setBookings(rejectedBookings);
        setFilteredBookings(rejectedBookings);

        setPagination(prev => ({
          ...prev,
          total_items: rejectedBookings.length,
          total_pages: Math.ceil(rejectedBookings.length / prev.limit)
        }));
      }
    } catch (err) {
      console.error('Error fetching rejected bookings:', err);
      setError('Failed to load rejected bookings. Please try again.');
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
          // For datetime, we only have date part, time might be separate or not present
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

  const getRejectionReason = (booking) => {
    if (booking.current_remarks) return booking.current_remarks;

    if (booking.booking_logs && booking.booking_logs.length > 0) {
      const rejectionLog = booking.booking_logs.find(log =>
        log.status === 'rejected' || log.status === 'cancelled'
      );
      if (rejectionLog && rejectionLog.remarks) {
        return rejectionLog.remarks;
      }
    }

    return 'No reason provided';
  };

  if (loading) {
    return (
      <div className="bookings-compact-container">
        <div className="bookings-loading-small">
          <div className="loading-spinner-small"></div>
          <p>Loading rejected bookings...</p>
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
          <button onClick={fetchRejectedBookings} className="retry-btn-small">
            <i className="fas fa-redo"></i> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-compact-container">
      <div className="bookings-header-compact">
        <h1 className="bookings-title-small">Rejected Bookings</h1>
        <div className="header-actions-small">
          {/* Search Input */}
          <div className="search-container-n">
            <input
              type="text"
              placeholder="Search rejected bookings by event, client, date, guests, budget, location or rejected date..."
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
          <span>Showing {filteredBookings.length} rejected booking{filteredBookings.length !== 1 ? 's' : ''}</span>
        </div>
      )}

      <div className="bookings-table-compact">
        {filteredBookings.length === 0 ? (
          <div className="no-bookings-small">
            <i className="fas fa-times-circle no-bookings-icon-small"></i>
            <h3>{searchTerm ? 'No Matching Rejected Bookings' : 'No Rejected Bookings Found'}</h3>
            <p>
              {searchTerm
                ? 'No results match your search criteria. Try different keywords.'
                : 'You don\'t have any rejected bookings at the moment.'}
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
                    <th>Location</th>
                    <th>Rejected On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking, index) => (
                    <tr key={booking.id} className="compact-booking-row rejected">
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
                      </td>
                      <td className="compact-event-date">{formatDate(booking.event_date)}</td>
                      <td className="compact-guest-count">{booking.guest_count || '0'}</td>
                      <td className="compact-budget">{formatBudget(booking.budget)}</td>
                      <td className="compact-location" title={booking.location}>
                        {truncateText(booking.location, 12)}
                      </td>
                      <td className="compact-rejected-date">
                        <div className="rejected-timestamp">
                          <i className="fas fa-times-circle rejected-icon-small"></i>
                          {formatDate(booking.updatedAt)}
                        </div>
                      </td>
                      <td className="compact-actions">
                        <button
                          className="view-details-btn-small"
                          onClick={() => handleViewDetails(booking)}
                          title="View Full Details"
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          <i className="fas fa-eye"></i> View
                        </button>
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
                Rejected Booking Details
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
                  <h4 className="popup-group-title">Contact Info</h4>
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
                    <h4 className="popup-group-title">Requested Services</h4>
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

                {/* Rejection Details */}
                <div className="popup-detail-group">
                  <h4 className="popup-group-title">Rejection Details</h4>
                  <div className="popup-detail-item">
                    <span className="popup-label">Status:</span>
                    <span className="popup-status rejected">
                      Rejected
                    </span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Reason:</span>
                    <span className="popup-value rejection-reason">
                      {getRejectionReason(selectedBooking)}
                    </span>
                  </div>
                  <div className="popup-detail-item">
                    <span className="popup-label">Rejected On:</span>
                    <span className="popup-value">
                      {formatDateTime(selectedBooking.updatedAt)}
                    </span>
                  </div>
                  {selectedBooking.current_remarks && (
                    <div className="popup-detail-item">
                      <span className="popup-label">Remarks:</span>
                      <span className="popup-value">{selectedBooking.current_remarks}</span>
                    </div>
                  )}
                </div>

                {/* Booking Logs (if available) */}
                {selectedBooking.booking_logs && selectedBooking.booking_logs.length > 0 && (
                  <div className="popup-detail-group">
                    <h4 className="popup-group-title">Activity Timeline</h4>
                    <div className="booking-logs">
                      {selectedBooking.booking_logs.slice().reverse().map((log, index) => (
                        <div key={log.id || index} className="log-item">
                          <div className="log-status">
                            <span className={`log-badge ${log.status}`}>
                              {log.status}
                            </span>
                            <span className="log-date">{formatDateTime(log.createdAt)}</span>
                          </div>
                          {log.remarks && (
                            <div className="log-remarks">{log.remarks}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
    </div>
  );
};

export default RejectedBooking;