import React, { useState, useEffect } from 'react';
import { getUserBookings } from '../../api/api';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';

const EventRejectedBooking = () => {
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

  useEffect(() => {
    fetchRejectedBookings();
  }, [pagination.page]);

  // Search filter effect
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredBookings(bookings);
    } else {
      const filtered = bookings.filter(booking => {
        const searchLower = searchTerm.toLowerCase();
        // Determine rejected date from updatedAt or current_status_updated_at
        const rejectedDate = booking.current_status_updated_at || booking.updatedAt;
        
        return (
          // Event
          booking.event_type?.toLowerCase().includes(searchLower) ||
          // Client Name
          booking.contact_name?.toLowerCase().includes(searchLower) ||
          // Client Phone
          booking.contact_phone?.toLowerCase().includes(searchLower) ||
          // Event Date
          formatDate(booking.event_date).toLowerCase().includes(searchLower) ||
          // Guests
          booking.guest_count?.toString().includes(searchLower) ||
          // Budget
          formatBudget(booking.budget).toLowerCase().includes(searchLower) ||
          // Location
          booking.location?.toLowerCase().includes(searchLower) ||
          // Rejected Date
          (rejectedDate ? formatDate(rejectedDate).toLowerCase().includes(searchLower) : false) ||
          // Status
          booking.current_status?.toLowerCase().includes(searchLower) ||
          booking.status?.toLowerCase().includes(searchLower)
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
        limit: pagination.limit
      };

      const response = await getUserBookings(params);

      if (response.success) {
        // Filter only rejected bookings - check both current_status and status fields
        const rejectedBookings = (response.data_booking || []).filter(
          booking =>
            booking.status === 'rejected' ||
            booking.current_status === 'rejected' ||
            booking.status === 'cancelled' ||
            booking.current_status === 'cancelled'
        );
        setBookings(rejectedBookings);
        setFilteredBookings(rejectedBookings);
        setPagination(response.pagination || pagination);
      } else {
        const allBookings = response.data || response.bookings || [];
        const rejectedBookings = allBookings.filter(
          booking =>
            booking.status === 'rejected' ||
            booking.current_status === 'rejected' ||
            booking.status === 'cancelled' ||
            booking.current_status === 'cancelled'
        );
        setBookings(rejectedBookings);
        setFilteredBookings(rejectedBookings);
      }
    } catch (err) {
      console.error('Error fetching rejected bookings:', err);
      setError('Failed to load rejected bookings.');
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
      month: 'short',
      day: 'numeric',
      year: 'numeric'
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

  if (loading) {
    return (
      <div className="bookings-container">
        <div className="bookings-loading">
          <div className="loading-spinner"></div>
          <p>Loading rejected bookings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bookings-container">
        <div className="bookings-error">
          <p>{error}</p>
          <button onClick={fetchRejectedBookings} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-container">
      <div className="bookings-header">
        <h2>Rejected/Cancelled Bookings</h2>
        <div className="header-actions-small">
          {/* Search Input */}
          <div className="search-container-n">
            <input
              type="text"
              placeholder="Search by event, client, date, guests, budget, location, rejected date or status..."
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
          {/* <button onClick={fetchRejectedBookings} className="refresh-btn-small">
            <i className="fas fa-sync-alt"></i> Refresh
          </button> */}
        </div>
      </div>

      {/* Results info */}
      {filteredBookings.length > 0 && (
        <div className="results-info-n">
          <span>Showing {filteredBookings.length} of {bookings.length} rejected/cancelled bookings</span>
        </div>
      )}

      <div className="bookings-table">
        {filteredBookings.length === 0 ? (
          <div className="no-bookings">
            <i className="fas fa-check-circle success-icon"></i>
            <h3>{searchTerm ? 'No Matching Rejected/Cancelled Bookings' : 'No Rejected Bookings'}</h3>
            <p>
              {searchTerm 
                ? 'No results match your search criteria. Try different keywords.' 
                : 'All bookings are in active status.'}
            </p>
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="clear-search-btn-n">
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Event</th>
                    <th>Client</th>
                    <th>Event Date</th>
                    <th>Guests</th>
                    <th>Budget</th>
                    <th>Location</th>
                    <th>Rejected Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking, index) => {
                    // Determine rejected date from updatedAt or current_status_updated_at
                    const rejectedDate = booking.current_status_updated_at || booking.updatedAt;

                    return (
                      <tr key={booking.id} className="booking-row rejected-row">
                        <td className="booking-id">
                          {(pagination.page - 1) * pagination.limit + index + 1}
                        </td>
                        <td className="event-type">
                          {booking.event_type ?
                            booking.event_type.charAt(0).toUpperCase() + booking.event_type.slice(1)
                            : 'N/A'
                          }
                        </td>
                        <td className="client-info">
                          <div className="client-name" title={booking.contact_name}>
                            {truncateText(booking.contact_name, 15)}
                          </div>
                          <div className="client-phone" title={booking.contact_phone}>
                            {truncateText(booking.contact_phone, 12)}
                          </div>
                        </td>
                        <td className="event-date">{formatDate(booking.event_date)}</td>
                        <td className="guest-count">{booking.guest_count || '0'}</td>
                        <td className="budget">{formatBudget(booking.budget)}</td>
                        <td className="location">
                          {truncateText(booking.location, 12)}
                        </td>
                        <td className="rejected-date">
                          {rejectedDate ? formatDate(rejectedDate) : 'N/A'}
                        </td>
                        <td className="status-cell">
                          <span className="status-badge status-rejected">
                            <i className="fas fa-times"></i> {booking.current_status || booking.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagination.total_pages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  <i className="fas fa-chevron-left"></i> Previous
                </button>

                <div className="pagination-info">
                  Page {pagination.page} of {pagination.total_pages}
                </div>

                <button
                  className="pagination-btn"
                  disabled={pagination.page === pagination.total_pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EventRejectedBooking;