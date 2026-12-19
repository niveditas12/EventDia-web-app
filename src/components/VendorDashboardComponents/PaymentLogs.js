import React, { useState, useEffect } from 'react';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';
import { getVendorBookings } from '../../api/api';


const PaymentLogs = () => {
  const [paymentLogs, setPaymentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total_items: 0,
    total_pages: 0
  });

  useEffect(() => {
    fetchPaymentLogs();
  }, [pagination.page]);

  const fetchPaymentLogs = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      const response = await getVendorBookings(params);

      if (response.success) {
        // Extract all payment logs from all bookings
        const allPaymentLogs = (response.data_booking || []).reduce((logs, booking) => {
          if (booking.payment_logs && booking.payment_logs.length > 0) {
            return logs.concat(booking.payment_logs.map(log => ({
              ...log,
              booking_details: {
                id: booking.id,
                event_type: booking.event_type,
                contact_name: booking.contact_name,
                event_date: booking.event_date,
                location: booking.location, // Added location
                special_requirements: booking.special_requirements // Added special_requirements
              }
            })));
          }
          return logs;
        }, []);

        setPaymentLogs(allPaymentLogs);
        setPagination(response.pagination || pagination);
      } else {
        setPaymentLogs([]);
      }
    } catch (err) {
      console.error('Error fetching payment logs:', err);
      setError('Failed to load payment logs.');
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount) => {
    if (!amount) return '₹0';
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const truncateText = (text, maxLength = 25) => {
    if (!text) return 'N/A';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'status-completed';
      case 'pending':
        return 'status-pending';
      case 'failed':
        return 'status-failed';
      case 'refunded':
        return 'status-refunded';
      default:
        return 'status-unknown';
    }
  };

  if (loading) {
    return (
      <div className="payment-logs-container">
        <div className="payment-logs-loading">
          <div className="loading-spinner"></div>
          <p>Loading payment logs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payment-logs-container">
        <div className="payment-logs-error">
          <i className="fas fa-exclamation-triangle error-icon"></i>
          <h3>Error Loading Payment Logs</h3>
          <p>{error}</p>
          <button onClick={fetchPaymentLogs} className="retry-btn">
            <i className="fas fa-redo"></i> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-logs-container">
      <div className="payment-logs-header">
        <h1 className="payment-logs-title">Payment Logs</h1>
        <div className="header-actions">
          {/* <button onClick={fetchPaymentLogs} className="refresh-btn">
            <i className="fas fa-sync-alt"></i> Refresh
          </button> */}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="payment-stats">
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-number">{paymentLogs.length}</div>
          <div className="stat-label">Total Payments</div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-number">
            {formatAmount(paymentLogs.reduce((sum, log) => sum + (log.amount || 0), 0))}
          </div>
          <div className="stat-label">Total Amount</div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-number">
            {paymentLogs.filter(log => log.status?.toLowerCase() === 'completed').length}
          </div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {/* Payment Logs Table */}
      <div className="payment-logs-table">
        {paymentLogs.length === 0 ? (
          <div className="no-payment-logs">
            <i className="fas fa-money-bill-wave no-logs-icon"></i>
            <h3>No Payment Logs Found</h3>
            <p>You don't have any payment logs yet.</p>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="payment-logs-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Booking ID</th>
                    <th>Event Type</th>
                    <th>Client</th>
                    <th>Location</th>
                    <th>Requirements</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentLogs.map((log) => (
                    <tr key={log.id} className="payment-log-row">
                      <td className="payment-id">#{log.id}</td>
                      <td className="booking-id">
                        #{log.booking_id}
                        {log.booking_details && (
                          <div className="booking-event-date">
                            {formatDate(log.booking_details.event_date)}
                          </div>
                        )}
                      </td>
                      <td className="event-type">
                        {log.booking_details?.event_type ?
                          log.booking_details.event_type.charAt(0).toUpperCase() +
                          log.booking_details.event_type.slice(1)
                          : 'N/A'
                        }
                      </td>
                      <td className="client-name">
                        {log.booking_details?.contact_name || 'N/A'}
                      </td>
                      <td className="location" title={log.booking_details?.location}>
                        {log.booking_details?.location || 'N/A'}
                      </td>
                      <td className="requirements" title={log.booking_details?.special_requirements}>
                        {log.booking_details?.special_requirements || 'N/A'}
                      </td>
                      <td className="amount">
                        {formatAmount(log.amount)}
                      </td>
                      <td className="status-cell">
                        <span className={`status-badge ${getStatusBadgeClass(log.status)}`}>
                          {log.status || 'Unknown'}
                        </span>
                      </td>
                      <td className="remarks" title={log.remarks}>
                        {log.remarks || 'No remarks'}
                      </td>
                      <td className="date">
                        {formatDate(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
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

export default PaymentLogs;