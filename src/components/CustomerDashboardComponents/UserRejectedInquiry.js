import React, { useState, useEffect } from 'react';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';
import { getUserInquiryList } from '../../api/api';

const UserRejectedInquiry = () => {
    const [inquiries, setInquiries] = useState([]);
    const [filteredInquiries, setFilteredInquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search state
    const [searchTerm, setSearchTerm] = useState('');

    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        total_pages: 0
    });

    const fetchRejectedInquiries = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await getUserInquiryList({
                page: pagination.page,
                limit: pagination.limit,
                status: 'rejected' // Filter by rejected status
            });

            const rejectedInquiries = (response.data || []).filter(
                inquiry => inquiry.status === 'rejected' || inquiry.status === 'cancelled'
            );

            setInquiries(rejectedInquiries);
            setFilteredInquiries(rejectedInquiries);
            setPagination(response.pagination || pagination);
        } catch (err) {
            setError('Failed to fetch rejected enquiries. Please try again.');
            console.error('Error fetching rejected enquiries:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRejectedInquiries();
    }, [pagination.page]);

    // Search filter effect
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredInquiries(inquiries);
        } else {
            const filtered = inquiries.filter(inquiry => {
                const searchLower = searchTerm.toLowerCase();
                return (
                    // Vendor Service
                    inquiry.Listing?.title?.toLowerCase().includes(searchLower) ||
                    // Event Type
                    inquiry.event_type?.toLowerCase().includes(searchLower) ||
                    // Event Date
                    formatDate(inquiry.event_date).toLowerCase().includes(searchLower) ||
                    // Guests
                    inquiry.guest_count?.toString().includes(searchLower) ||
                    // My Message
                    inquiry.message?.toLowerCase().includes(searchLower) ||
                    // Sent Date
                    formatDate(inquiry.createdAt).toLowerCase().includes(searchLower) ||
                    // Status (rejected/cancelled)
                    inquiry.status?.toLowerCase().includes(searchLower)
                );
            });
            setFilteredInquiries(filtered);
        }
    }, [searchTerm, inquiries]);

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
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

            // Handle DD/MM/YYYY format
            if (dateString.includes('/')) {
                const parts = dateString.split('/');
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

            return 'N/A';
        } catch (error) {
            console.error('Error formatting date:', error);
            return 'N/A';
        }
    };
    const truncateText = (text, maxLength = 25) => {
        if (!text) return 'N/A';
        return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
    };

    if (loading) {
        return (
            <div className="inquiry-table-loading">
                <div className="loading-spinner-small"></div>
                <p>Loading rejected enquiries...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="inquiry-table-error">
                <i className="fas fa-exclamation-triangle"></i>
                <h3>Error Loading Rejected Enquiries</h3>
                <p>{error}</p>
                <button onClick={fetchRejectedInquiries} className="retry-btn-small">
                    <i className="fas fa-redo"></i> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="inquiry-table-container">
            <div className="inquiry-table-header">
                <h1 className="inquiry-table-title">Rejected/Cancelled Enquiries</h1>
                <div className="header-actions-small">
                    {/* Search Input */}
                    <div className="search-container-n">
                        <input
                            type="text"
                            placeholder="Search by vendor service, event type, date, guests, message, sent date or status..."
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
                    {/* <button onClick={fetchRejectedInquiries} className="refresh-btn-small">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button> */}
                </div>
            </div>

            {/* Results info */}
            {filteredInquiries.length > 0 && (
                <div className="results-info-n">
                    <span>Showing {filteredInquiries.length} of {inquiries.length} rejected/cancelled enquiries</span>
                </div>
            )}

            {filteredInquiries.length === 0 ? (
                <div className="no-inquiries-table">
                    <i className="fas fa-check-circle success-icon"></i>
                    <h3>{searchTerm ? 'No Matching Rejected/Cancelled Enquiries' : 'No Rejected/Cancelled Enquiries'}</h3>
                    <p>
                        {searchTerm
                            ? 'No results match your search criteria. Try different keywords.'
                            : 'All your enquiries are in active status.'}
                    </p>
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="clear-search-btn-n">
                            Clear Search
                        </button>
                    )}
                </div>
            ) : (
                <>
                    <div className="inquiry-table-wrapper">
                        <table className="inquiries-table">
                            <thead>
                                <tr>
                                    <th>S.No</th>
                                    <th>Vendor Service</th>
                                    <th>Event Type</th>
                                    <th>Event Date</th>
                                    <th>Guests</th>
                                    <th>My Message</th>
                                    <th>Sent Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredInquiries.map((inquiry, index) => (
                                    <tr key={inquiry.id} className="inquiry-table-row rejected-row">
                                        <td className="inquiry-id">
                                            {(pagination.page - 1) * pagination.limit + index + 1}
                                        </td>
                                        <td className="service-cell">
                                            <div className="service-info-small">
                                                {inquiry.Listing?.feature_image ? (
                                                    <div className="service-image-small">
                                                        <img
                                                            src={inquiry.Listing.feature_image}
                                                            alt={inquiry.Listing.title}
                                                            loading="lazy"
                                                            decoding="async"
                                                            style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                                        />
                                                    </div>
                                                ) : null}
                                                <div className="service-details">
                                                    <div className="service-name" title={inquiry.Listing?.title}>
                                                        {truncateText(inquiry.Listing?.title, 20)}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="event-type-cell">
                                            {inquiry.event_type || 'N/A'}
                                        </td>
                                        <td className="event-date-cell">
                                            {formatDate(inquiry.event_date)}
                                        </td>
                                        <td className="guest-count-cell">
                                            {inquiry.guest_count || '0'}
                                        </td>
                                        <td className="message-cell" title={inquiry.message}>
                                            {truncateText(inquiry.message, 30)}
                                        </td>
                                        <td className="sent-date-cell">
                                            {formatDate(inquiry.createdAt)}
                                        </td>
                                        <td className="status-cell">
                                            <span className="inquiry-status-badge rejected">
                                                <i className="fas fa-times"></i> {inquiry.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination.total_pages > 1 && (
                        <div className="inquiry-pagination">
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
    );
};

export default UserRejectedInquiry;