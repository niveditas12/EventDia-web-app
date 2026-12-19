import React, { useState, useEffect } from 'react';
import { getUserBookings } from '../../api/api';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';

const UserRejectedBooking = () => {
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

  // Search filter effect (client-side search on already filtered data)
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredBookings(bookings);
    } else {
      const filtered = bookings.filter(booking => {
        const searchLower = searchTerm.toLowerCase();
        const rejectedDate = booking.current_status_updated_at || booking.updatedAt;

        return (
          booking.event_type?.toLowerCase().includes(searchLower) ||
          booking.contact_name?.toLowerCase().includes(searchLower) ||
          booking.contact_phone?.toLowerCase().includes(searchLower) ||
          formatDate(booking.event_date).toLowerCase().includes(searchLower) ||
          booking.guest_count?.toString().includes(searchLower) ||
          formatBudget(booking.budget).toLowerCase().includes(searchLower) ||
          booking.location?.toLowerCase().includes(searchLower) ||
          (rejectedDate ? formatDate(rejectedDate).toLowerCase().includes(searchLower) : false)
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

      const response = await getUserBookings(params);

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

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';

    try {
      // Handle DD.MM.YYYY format (as from your API)
      if (typeof dateString === 'string' && dateString.includes('.')) {
        const parts = dateString.split('.');
        if (parts.length === 3) {
          // DD.MM.YYYY format
          const day = parseInt(parts[0]);
          const month = parseInt(parts[1]) - 1; // Month is 0-indexed
          const year = parseInt(parts[2]);
          const date = new Date(year, month, day);

          // Check if date is valid
          if (!isNaN(date.getTime())) {
            return date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
          }
        }
      }

      // Handle DD/MM/YYYY format
      if (typeof dateString === 'string' && dateString.includes('/')) {
        const parts = dateString.split('/');
        if (parts.length === 3) {
          const day = parseInt(parts[0]);
          const month = parseInt(parts[1]) - 1;
          const year = parseInt(parts[2]);
          const date = new Date(year, month, day);

          if (!isNaN(date.getTime())) {
            return date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
          }
        }
      }

      // Try standard date parsing as fallback
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      }

      return 'N/A';
    } catch (error) {
      console.error('Date formatting error for value:', dateString, error);
      return 'N/A';
    }
  };


  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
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
                    <th>Event Date</th>
                    <th>Guests</th>
                    <th>Budget</th>
                    <th>Location</th>
                    <th>Rejected On</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking, index) => {
                    const rejectedDate = booking.current_status_updated_at || booking.updatedAt;

                    return (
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
                          <div className="compact-client-phone" title={booking.contact_phone}>
                            {truncateText(booking.contact_phone, 12)}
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
                            {rejectedDate ? formatDate(rejectedDate) : 'N/A'}
                          </div>
                        </td>
                        <td className="compact-status">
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
    </div>
  );
};

export default UserRejectedBooking;