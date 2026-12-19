import React, { useState, useEffect } from 'react';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';
import { getVendorInquiryList, updateInquiryStatus } from '../../api/api';

const NewInquiry = () => {
    const [inquiries, setInquiries] = useState([]);
    const [filteredInquiries, setFilteredInquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingId, setUpdatingId] = useState(null);
    const [showConfirmPopup, setShowConfirmPopup] = useState(false);
    const [currentAction, setCurrentAction] = useState(null);
    const [currentInquiry, setCurrentInquiry] = useState(null);

    // Search and Pagination states
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const fetchInquiries = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await getVendorInquiryList();
            setInquiries(response.data);
            setFilteredInquiries(response.data);
        } catch (err) {
            setError('Failed to fetch enquiries. Please try again.');
            console.error('Error fetching enquiries:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInquiries();
    }, []);

    // Updated Search filter effect - based on all columns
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
                    inquiry.guest_count?.toString().includes(searchLower)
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

    const showConfirmationPopup = (inquiry, action) => {
        setCurrentInquiry(inquiry);
        setCurrentAction(action);
        setShowConfirmPopup(true);
    };

    const hideConfirmationPopup = () => {
        setShowConfirmPopup(false);
        setCurrentInquiry(null);
        setCurrentAction(null);
    };

    const handleStatusUpdate = async () => {
        if (!currentInquiry || !currentAction) return;

        try {
            setUpdatingId(currentInquiry.id);

            const updateData = {
                inquiry_id: currentInquiry.id,
                status: currentAction === 'accept' ? 'confirmed' : 'rejected',
                remark: `Inquiry ${currentAction === 'accept' ? 'accepted' : 'rejected'} by vendor`
            };

            const response = await updateInquiryStatus(updateData);

            setInquiries(prevInquiries =>
                prevInquiries.map(inquiry =>
                    inquiry.id === currentInquiry.id
                        ? { ...inquiry, status: currentAction === 'accept' ? 'confirmed' : 'rejected' }
                        : inquiry
                )
            );

            alert(`Enquiry ${currentAction === 'accept' ? 'accepted' : 'rejected'} successfully!`);

        } catch (err) {
            alert(`Failed to ${currentAction} inquiry. Please try again.`);
            console.error('Error updating inquiry status:', err);
        } finally {
            setUpdatingId(null);
            hideConfirmationPopup();
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'  // ✅ Just add this line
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
                <p>Loading enquiries...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="inquiry-table-error">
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
        <div className="inquiry-table-container">
            {/* Confirmation Popup */}
            {showConfirmPopup && currentInquiry && (
                <div className="inquiry-popup-overlay">
                    <div className="inquiry-confirm-popup">
                        <div className="popup-header-small">
                            <h3>Confirm Action</h3>
                            <button className="popup-close-small" onClick={hideConfirmationPopup}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        <div className="popup-content-small">
                            <p>
                                Are you sure you want to <strong>{currentAction}</strong> this inquiry from
                                <strong> {currentInquiry.full_name}</strong>?
                            </p>
                            <div className="inquiry-preview-small">
                                <div className="preview-item">
                                    <span className="preview-label">Service:</span>
                                    <span className="preview-value">{truncateText(currentInquiry.Listing?.title, 30)}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Event:</span>
                                    <span className="preview-value">{currentInquiry.event_type}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Date:</span>
                                    <span className="preview-value">{formatDate(currentInquiry.event_date)}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Guests:</span>
                                    <span className="preview-value">{currentInquiry.guest_count}</span>
                                </div>
                            </div>
                        </div>
                        <div className="popup-actions-small">
                            <button
                                onClick={hideConfirmationPopup}
                                className="inquiry-btn inquiry-btn-cancel"
                                disabled={updatingId === currentInquiry.id}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleStatusUpdate}
                                className={`inquiry-btn ${currentAction === 'accept' ? 'inquiry-btn-confirm' : 'inquiry-btn-reject'}`}
                                disabled={updatingId === currentInquiry.id}
                            >
                                {updatingId === currentInquiry.id ? (
                                    <><i className="fas fa-spinner fa-spin"></i> Processing...</>
                                ) : (
                                    `Yes, ${currentAction}`
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="inquiry-table-header">
                <h1 className="inquiry-table-title">New Enquiries</h1>
                <div className="header-actions-small">
                    {/* Search Input - Updated placeholder */}
                    <div className="search-container-n">
                        <input
                            type="text"
                            placeholder="Search by name, email, phone, service, event type, date or guests..."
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
            <div className="results-info-n">
                <span>Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredInquiries.length)} of {filteredInquiries.length} enquiries</span>
            </div>

            {filteredInquiries.length === 0 ? (
                <div className="no-inquiries-table">
                    <i className="fas fa-inbox no-inquiries-icon"></i>
                    <h3>No Enquiries Found</h3>
                    <p>{searchTerm ? 'No results match your search criteria.' : 'No new Enquiries available right now.'}</p>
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
                                    <th>Customer Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Service</th>
                                    <th>Event Type</th>
                                    <th>Event Date</th>
                                    <th>Guests</th>
                                    <th>Message</th>
                                    <th>Received</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.map((inquiry, index) => (
                                    <tr key={inquiry.id}>
                                        <td>{indexOfFirstItem + index + 1}</td>
                                        <td>{truncateText(inquiry.full_name, 20)}</td>
                                        <td title={inquiry.email}>{truncateText(inquiry.email, 15)}</td>
                                        <td>{inquiry.phone}</td>
                                        <td className="service-cell" title={inquiry.Listing?.title}>
                                            {truncateText(inquiry.Listing?.title, 20)}
                                        </td>
                                        <td className="event-type-cell">
                                            {inquiry.event_type}
                                        </td>
                                        <td className="event-date-cell">
                                            {formatDate(inquiry.event_date)}
                                        </td>
                                        <td className="guest-count-cell">
                                            {inquiry.guest_count}
                                        </td>
                                        <td className="message-cell" title={inquiry.message}>
                                            {truncateText(inquiry.message, 30)}
                                        </td>
                                        <td className="received-date-cell">
                                            {formatDate(inquiry.createdAt)}
                                        </td>
                                        <td className="actions-cell">
                                            {inquiry.status === 'pending' ? (
                                                <div className="inquiry-action-buttons">
                                                    <button
                                                        onClick={() => showConfirmationPopup(inquiry, 'accept')}
                                                        className="inquiry-action-btn accept-btn"
                                                        disabled={updatingId === inquiry.id}
                                                        title="Accept Inquiry"
                                                    >
                                                        <i className="fas fa-check"></i>
                                                    </button>
                                                    <button
                                                        onClick={() => showConfirmationPopup(inquiry, 'reject')}
                                                        className="inquiry-action-btn reject-btn"
                                                        disabled={updatingId === inquiry.id}
                                                        title="Reject Inquiry"
                                                    >
                                                        <i className="fas fa-times"></i>
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="status-text-small">
                                                    {inquiry.status.charAt(0).toUpperCase() + inquiry.status.slice(1)}
                                                </span>
                                            )}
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

export default NewInquiry;