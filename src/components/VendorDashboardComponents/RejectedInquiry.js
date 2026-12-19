import React, { useState, useEffect } from 'react';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';
import { getVendorInquiryList } from '../../api/api';

const RejectedInquiry = () => {
    const [inquiries, setInquiries] = useState([]);
    const [filteredInquiries, setFilteredInquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Search and Pagination states
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const fetchInquiries = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await getVendorInquiryList();
            const rejectedInquiries = response.data.filter(inquiry => inquiry.status === 'rejected');
            setInquiries(rejectedInquiries);
            setFilteredInquiries(rejectedInquiries);
        } catch (err) {
            setError('Failed to fetch rejected enquiries. Please try again.');
            console.error('Error fetching rejected enquiries:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInquiries();
    }, []);

    // Search filter effect - based on all columns
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredInquiries(inquiries);
            setCurrentPage(1);
        } else {
            const filtered = inquiries.filter(inquiry => {
                const searchLower = searchTerm.toLowerCase();
                return (
                    // Customer Name
                    inquiry.full_name?.toLowerCase().includes(searchLower) ||
                    // Email
                    inquiry.email?.toLowerCase().includes(searchLower) ||
                    // Phone
                    inquiry.phone?.toLowerCase().includes(searchLower) ||
                    // Service (Listing title)
                    inquiry.Listing?.title?.toLowerCase().includes(searchLower) ||
                    // Event Type
                    inquiry.event_type?.toLowerCase().includes(searchLower) ||
                    // Event Date
                    formatDate(inquiry.event_date).toLowerCase().includes(searchLower) ||
                    // Guests (convert to string for search)
                    inquiry.guest_count?.toString().includes(searchLower) ||
                    // Message
                    inquiry.message?.toLowerCase().includes(searchLower)
                );
            });
            setFilteredInquiries(filtered);
            setCurrentPage(1);
        }
    }, [searchTerm, inquiries]);

    // Pagination calculations
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredInquiries.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredInquiries.length / itemsPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const formatDate = (dateString) => {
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
            <div className="rejected-table-loading">
                <div className="loading-spinner-small"></div>
                <p>Loading rejected enquiries...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rejected-table-error">
                <i className="fas fa-exclamation-triangle"></i>
                <h3>Error Loading Enquiries</h3>
                <p>{error}</p>
                <button onClick={fetchInquiries} className="retry-btn-small">
                    <i className="fas fa-redo"></i> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="rejected-table-container">
            <div className="rejected-table-header">
                <h1 className="rejected-table-title">Rejected Enquiries</h1>
                <div className="header-actions-small">
                    {/* Search Input */}
                    <div className="search-container-n">
                        <input
                            type="text"
                            placeholder="Search by name, email, phone, service, event type, date, guests or message..."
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
                    {/* <button onClick={fetchInquiries} className="refresh-btn-small">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button> */}
                </div>
            </div>

            {/* Results info */}
            {filteredInquiries.length > 0 && (
                <div className="results-info-n">
                    <span>Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredInquiries.length)} of {filteredInquiries.length} rejected enquiries</span>
                </div>
            )}

            {filteredInquiries.length === 0 ? (
                <div className="no-rejected-table">
                    <i className="fas fa-ban no-rejected-icon"></i>
                    <h3>No Rejected Enquiries</h3>
                    <p>{searchTerm ? 'No results match your search criteria.' : 'No rejected enquiries available right now.'}</p>
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="clear-search-btn-n">
                            Clear Search
                        </button>
                    )}
                </div>
            ) : (
                <>
                    <div className="rejected-table-wrapper">
                        <table className="rejected-inquiries-table">
                            <thead>
                                <tr>
                                    <th>S.No</th>
                                    <th>Customer Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Service</th>
                                    <th>Event Type</th>
                                    <th>Event Date</th>
                                    <th>Guests</th>
                                    <th>Message</th>
                                    <th>Received</th>
                                    <th>Rejected On</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.map((inquiry, index) => (
                                    <tr key={inquiry.id} className="rejected-table-row">
                                        <td className="rejected-id">
                                            {indexOfFirstItem + index + 1}
                                        </td>
                                        <td>
                                            <div className="customer-name rejected-name">
                                                {truncateText(inquiry.full_name, 20)}
                                            </div>
                                        </td>
                                        <td className="rejected-email" title={inquiry.email}>
                                            {truncateText(inquiry.email, 20)}
                                        </td>
                                        <td className="rejected-phone">
                                            {inquiry.phone}
                                        </td>
                                        <td className="service-cell rejected-service" title={inquiry.Listing?.title}>
                                            {truncateText(inquiry.Listing?.title, 20)}
                                        </td>
                                        <td className="event-type-cell rejected-event">
                                            {inquiry.event_type}
                                        </td>
                                        <td className="event-date-cell rejected-date">
                                            {formatDate(inquiry.event_date)}
                                        </td>
                                        <td className="guest-count-cell rejected-guests">
                                            {inquiry.guest_count}
                                        </td>
                                        <td className="message-cell rejected-message" title={inquiry.message}>
                                            {truncateText(inquiry.message, 30)}
                                        </td>
                                        <td className="received-date-cell rejected-received">
                                            {formatDate(inquiry.createdAt)}
                                        </td>
                                        <td className="rejected-date-cell">
                                            <div className="rejected-timestamp">
                                                <i className="fas fa-times-circle rejected-icon"></i>
                                                {formatDate(inquiry.updatedAt)}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="pagination-container-n">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="pagination-btn-n"
                            >
                                <i className="fas fa-chevron-left"></i> Previous
                            </button>

                            <div className="pagination-pages-n">
                                {[...Array(totalPages)].map((_, index) => {
                                    const pageNumber = index + 1;
                                    if (
                                        pageNumber === 1 ||
                                        pageNumber === totalPages ||
                                        (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                                    ) {
                                        return (
                                            <button
                                                key={pageNumber}
                                                onClick={() => handlePageChange(pageNumber)}
                                                className={`pagination-page-btn-n ${currentPage === pageNumber ? 'active' : ''}`}
                                            >
                                                {pageNumber}
                                            </button>
                                        );
                                    } else if (
                                        pageNumber === currentPage - 2 ||
                                        pageNumber === currentPage + 2
                                    ) {
                                        return <span key={pageNumber} className="pagination-ellipsis-n">...</span>;
                                    }
                                    return null;
                                })}
                            </div>

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="pagination-btn-n"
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

export default RejectedInquiry;