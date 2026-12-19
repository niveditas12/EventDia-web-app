import React, { useState, useEffect } from 'react';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';
import { getUserInquiryList } from '../../api/api';

const UserPendingInquiry = () => {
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

    const fetchPendingInquiries = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await getUserInquiryList({
                page: pagination.page,
                limit: pagination.limit,
                status: 'pending' // Filter by pending status
            });

            // Filter only pending inquiries (additional client-side filtering)
            const pendingInquiries = (response.data || []).filter(
                inquiry => inquiry.status === 'pending'
            );

            setInquiries(pendingInquiries);
            setFilteredInquiries(pendingInquiries);
            setPagination(response.pagination || pagination);
        } catch (err) {
            setError('Failed to fetch pending enquiries. Please try again.');
            console.error('Error fetching pending enquiries:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingInquiries();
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
                    formatDate(inquiry.createdAt).toLowerCase().includes(searchLower)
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
        return new Date(dateString).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const truncateText = (text, maxLength = 25) => {
        if (!text) return 'N/A';
        return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
    };

    if (loading) {
        return (
            <div className="inquiry-table-loading">
                <div className="loading-spinner-small"></div>
                <p>Loading pending enquiries...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="inquiry-table-error">
                <i className="fas fa-exclamation-triangle"></i>
                <h3>Error Loading Pending Enquiries</h3>
                <p>{error}</p>
                <button onClick={fetchPendingInquiries} className="retry-btn-small">
                    <i className="fas fa-redo"></i> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="inquiry-table-container">
            <div className="inquiry-table-header">
                <h1 className="inquiry-table-title">Pending Enquiries</h1>
                <div className="header-actions-small">
                    {/* Search Input */}
                    <div className="search-container-n">
                        <input
                            type="text"
                            placeholder="Search by vendor service, event type, date, guests, message or sent date..."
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
                    {/* <button onClick={fetchPendingInquiries} className="refresh-btn-small">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button> */}
                </div>
            </div>

            {/* Results info */}
            {filteredInquiries.length > 0 && (
                <div className="results-info-n">
                    <span>Showing {filteredInquiries.length} of {inquiries.length} pending enquiries</span>
                </div>
            )}

            {filteredInquiries.length === 0 ? (
                <div className="no-inquiries-table">
                    <i className="fas fa-check-circle success-icon"></i>
                    <h3>{searchTerm ? 'No Matching Pending Enquiries' : 'No Pending Inquiries'}</h3>
                    <p>
                        {searchTerm
                            ? 'No results match your search criteria. Try different keywords.'
                            : 'All your enquiries have been processed.'}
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
                                    <tr key={inquiry.id} className="inquiry-table-row pending-row">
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
                                            <span className="inquiry-status-badges pending">
                                                <i className="fas fa-clock"></i> Pending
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

export default UserPendingInquiry;