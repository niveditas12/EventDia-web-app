import React, { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import '../../containers/Dashboards/VendorDashboard.css';
import { getToken, getUser } from '../../utils/auth';
import { getVendorDashboardData, replyToReview, updateInquiryStatus } from '../../api/api';
import { useLocation } from 'react-router-dom';

Chart.register(...registerables);

const VendorDashboard = () => {
    const token = getToken();
    const user = getUser();
    const revenueChartRef = useRef(null);
    const chartInstance = useRef(null);
    const [activeView, setActiveView] = useState("dashboard");
    const location = useLocation();
    const [showWelcomePopup, setShowWelcomePopup] = useState(false);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dataFetched, setDataFetched] = useState(false);
    const [hasShownWelcomePopup, setHasShownWelcomePopup] = useState(false);

    // Reply modal state
    const [showReplyPopup, setShowReplyPopup] = useState(false);
    const [currentReview, setCurrentReview] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Inquiry action states
    const [processingInquiry, setProcessingInquiry] = useState(null);
    const [inquiryActionLoading, setInquiryActionLoading] = useState({});

    const fetchVendorDashboard = async () => {
        if (dataFetched) return;

        try {
            setLoading(true);
            const response = await getVendorDashboardData();

            if (response.success) {
                setDashboardData(response.data);
                setDataFetched(true);
            } else {
                throw new Error(response.message || 'Failed to fetch dashboard data');
            }
        } catch (error) {
            console.error('Error fetching vendor dashboard:', error);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        // Check if we should show the popup
        if (location.state?.showWelcomePopup && !hasShownWelcomePopup) {
             const kycStatus = localStorage.getItem('kycStatus');
              console.log("kycStatus==============",kycStatus);

                    if (kycStatus == 1) {
                    setShowWelcomePopup(true);
                    localStorage.setItem('kycStatus', 2);
                    } else {
                    setShowWelcomePopup(false);
                    }
           
            setHasShownWelcomePopup(true); // Mark as shown

            // Optional: Clear the location state to prevent showing again
            window.history.replaceState({}, document.title);
        }
    }, [location.state, hasShownWelcomePopup]);

    useEffect(() => {
        if (token && user?.role === 'vendor' && !dataFetched) {
            fetchVendorDashboard();
        } else if (!token || user?.role !== 'vendor') {
            window.location.href = '/login';
        }
    }, [token, user, dataFetched]);

    useEffect(() => {
        if (revenueChartRef.current && dashboardData) {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            chartInstance.current = new Chart(revenueChartRef.current, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Revenue',
                        data: [320000, 373000, 420000, 0, 0, 0],
                        backgroundColor: 'rgba(53, 20, 80, 0.1)',
                        borderColor: '#351450',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function (value) {
                                    return '₹' + value / 1000 + 'K';
                                }
                            }
                        }
                    }
                }
            });
        }

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [dashboardData]);

    // Reply functions
    const openReplyPopup = (review) => {
        setCurrentReview(review);
        setReplyText('');
        setShowReplyPopup(true);
    };

    const closeReplyPopup = () => {
        setShowReplyPopup(false);
        setCurrentReview(null);
        setReplyText('');
        setSubmitting(false);
    };

    const handleReplySubmit = async () => {
        if (!replyText.trim()) {
            alert('Please enter a reply message');
            return;
        }

        if (!currentReview) {
            alert('No review selected');
            return;
        }

        try {
            setSubmitting(true);

            const replyData = {
                review_id: currentReview.id,
                message: replyText.trim()
            };

            const response = await replyToReview(replyData);

            if (response.success) {
                alert('Reply submitted successfully!');
                closeReplyPopup();
                fetchVendorDashboard();
            } else {
                alert('Failed to submit reply. Please try again.');
            }
        } catch (err) {
            console.error('Error submitting reply:', err);
            alert('Failed to submit reply. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    // Inquiry status functions
    const handleInquiryAction = async (inquiryId, status) => {
        try {
            // Set loading state for this specific inquiry
            setInquiryActionLoading(prev => ({ ...prev, [inquiryId]: status }));
            setProcessingInquiry(inquiryId);

            const inquiryData = {
                inquiry_id: inquiryId,
                status: status
            };
            const response = await updateInquiryStatus(inquiryData);

            if (response.success) {
                alert(`Inquiry ${status === 'accepted' ? 'accepted' : 'rejected'} successfully!`);

                setDashboardData(prev => ({
                    ...prev,
                    data_inquiries: prev.data_inquiries.map(inquiry =>
                        inquiry.id === inquiryId
                            ? { ...inquiry, status: status }
                            : inquiry
                    )
                }));
            } else {
                throw new Error(response.message || `Failed to ${status} inquiry`);
            }
        } catch (err) {
            console.error(`Error ${status} inquiry:`, err);
            alert(`Failed to ${status} inquiry: ${err.message}`);
        } finally {
            setInquiryActionLoading(prev => ({ ...prev, [inquiryId]: null }));
            setProcessingInquiry(null);
        }
    };

    const getStatsData = () => {
        if (!dashboardData) return [];

        return [
            {
                number: dashboardData.total_bookings || '0',
                label: 'Total Bookings',
                trend: 'View all bookings',
                trendType: 'up',
                icon: 'fas fa-calendar-check',
                color: 'primary'
            },
            {
                number: dashboardData.total_inquiries || '0',
                label: 'Total Enquiries',
                trend: 'View all inquiries',
                trendType: 'up',
                icon: 'fas fa-envelope',
                color: 'success'
            },
            {
                number: dashboardData.total_reviews || '0',
                label: 'Total Reviews',
                trend: 'View all reviews',
                trendType: 'up',
                icon: 'fas fa-star',
                color: 'warning'
            },
            {
                number: dashboardData?.revenue_this_month || 0,
                label: 'Revenue This Month',
                trend: 'View all revenue',
                trendType: 'up',
                icon: 'fas fa-rupee-sign',
                color: 'accent'
            }
        ];
    };

  const getUpcomingBookings = () => {
    if (!dashboardData?.data_events) return [];

    return dashboardData.data_events.map(event => ({
        id: event.id,
        day: getDayFromDate(event.event_date),
        month: getMonthFromDate(event.event_date),
        event: event.event_type ? event.event_type.charAt(0).toUpperCase() + event.event_type.slice(1) : 'Event',
        client: event.contact_name || 'Client',
        service: event.vendor_category_details?.[0]?.title || 'Service',
        serviceIcon: getServiceIcon(event.vendor_category_details?.[0]?.title),
        status: event.status || 'Pending'
    }));
};

// Helper functions to parse date consistently
const getDayFromDate = (dateString) => {
    if (!dateString) return '--';
    
    // Check if date is in DD.MM.YYYY format (like in CustomerDashboard)
    if (dateString.includes('.')) {
        const parts = dateString.split('.');
        if (parts.length === 3) {
            return parts[0]; // Return the day part
        }
    }
    
    // Try parsing as standard date
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        return date.getDate();
    }
    
    return '--';
};

const getMonthFromDate = (dateString) => {
    if (!dateString) return '---';
    
    // Check if date is in DD.MM.YYYY format
    if (dateString.includes('.')) {
        const parts = dateString.split('.');
        if (parts.length === 3) {
            const monthNum = parseInt(parts[1]);
            const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 
                               'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
            return monthNames[monthNum - 1] || '---';
        }
    }
    
    // Try parsing as standard date
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        return date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    }
    
    return '---';
};

    const getLatestReviews = () => {
        if (!dashboardData?.data_reviews) return [];

        return dashboardData.data_reviews.map(review => ({
            ...review,
            id: review.id,
            clientImage: review.User?.image || 'https://randomuser.me/api/portraits/men/32.jpg',
            clientName: review.User?.name || 'Client',
            rating: review.rating || 5,
            event: review.Listing?.title || 'Event',
            text: review.comment || 'Great service!',
            date: formatDate(review.createdAt)
        }));
    };

    const getNewInquiries = () => {
        if (!dashboardData?.data_inquiries) return [];

        return dashboardData.data_inquiries.map(inquiry => ({
            ...inquiry,
            id: inquiry.id,
            client: inquiry.full_name || 'Client',
            date: formatDate(inquiry.createdAt),
            event: `${inquiry.event_type} - ${formatEventDate(inquiry.event_date)}`,
            message: inquiry.message || 'Interested in your services.',
            status: inquiry.status || 'pending',
            listing_id: inquiry.listing_id || inquiry.Listing?.id,
            user_id: inquiry.user_id
        }));
    };

    const getServiceIcon = (service) => {
        const icons = {
            'Decor & Design': 'fas fa-paint-brush',
            'Photography & Videography': 'fas fa-camera',
            'Venues & Spaces': 'fas fa-building',
            'Food & Beverages': 'fas fa-utensils',
            'Entertainment & Performers': 'fas fa-music',
            'default': 'fas fa-calendar'
        };
        return icons[service] || icons.default;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Recently';
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return '';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return date.toLocaleDateString();
    };

    const formatEventDate = (dateString) => {
        if (!dateString) return 'Date not specified';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, index) => (
            <i
                key={index}
                className={index < rating ? "fas fa-star" : "far fa-star"}
            ></i>
        ));
    };

    // Check if inquiry is already processed
    const isInquiryProcessed = (inquiry) => {
        return inquiry.status === 'accepted' || inquiry.status === 'rejected';
    };

    if (loading) {
        return (
            <div className="loading-container" style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                minHeight: '400px'
            }}>
                <div className="spinner" style={{
                    width: '50px',
                    height: '50px',
                    border: '3px solid #f3f3f3',
                    borderTop: '3px solid #351450',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container" style={{
                textAlign: 'center',
                padding: '50px',
                background: 'white',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
                <i className="fas fa-exclamation-triangle" style={{
                    fontSize: '48px',
                    color: '#ef4444',
                    marginBottom: '20px'
                }}></i>
                <p style={{ color: '#666', marginBottom: '20px' }}>{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="btn btn-primary"
                    style={{
                        background: '#351450',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        cursor: 'pointer'
                    }}
                >
                    Refresh Page
                </button>
            </div>
        );
    }

    const statsData = getStatsData();
    const upcomingBookings = getUpcomingBookings();
    const latestReviews = getLatestReviews();
    const newInquiries = getNewInquiries();

    return (
        <>
            {showWelcomePopup && (
                <div className="lo-welcome-popup-overlay">
                    <div className="lo-welcome-popup">
                        <button
                            className="lo-popup-close"
                            onClick={() => {
                                setShowWelcomePopup(false);
                                setHasShownWelcomePopup(true);
                            }}
                        >
                            ✕
                        </button>

                        <h2>🎉 Welcome Onboard!</h2>

                        <hr />

                        <p>
                            Congratulations! You have successfully registered as a
                            <strong> Vendor</strong>.
                        </p>

                        <hr />

                        <p>
                            To start receiving inquiries and showcasing your services, please complete your Business Setup and apply for KYC verification. Once your profile is verified, you will be able to list your services and connect with event planners and customers on the platform.            </p>

                        <hr />

                    </div>
                </div>
            )}
            <div className="stats-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
                marginBottom: '30px'
            }}>
                {statsData.map((stat, index) => (
                    <div key={index} className="stat-card" style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '25px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'all 0.3s ease'
                    }}>
                        <div className={`stat-icon ${stat.color}`} style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '15px',
                            fontSize: '24px',
                            color: 'white',
                            background: stat.color === 'primary' ? 'linear-gradient(135deg, #351450, #4a1d6e)' :
                                stat.color === 'success' ? 'linear-gradient(135deg, #10b981, #34d399)' :
                                    stat.color === 'warning' ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' :
                                        'linear-gradient(135deg, #e91e63, #9c27b0)'
                        }}>
                            <i className={stat.icon}></i>
                        </div>
                        <div className="stat-info">
                            <div className="stat-number" style={{
                                fontSize: '28px',
                                fontWeight: '700',
                                color: '#351450',
                                lineHeight: '1',
                                marginBottom: '5px'
                            }}>{stat.number}</div>
                            <div className="stat-label" style={{
                                fontSize: '14px',
                                color: '#6c757d'
                            }}>{stat.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ flex: 2, minWidth: '300px' }}>
                    <div className="card" style={{
                        background: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                        padding: '25px',
                        marginBottom: '25px'
                    }}>
                        <div className="card-header" style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '20px',
                            paddingBottom: '15px',
                            borderBottom: '1px solid #e9ecef'
                        }}>
                            <div className="card-title" style={{
                                fontSize: '18px',
                                fontWeight: '600',
                                color: '#351450',
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                <i className="fas fa-calendar-alt" style={{
                                    color: '#e91e63',
                                    marginRight: '10px',
                                    fontSize: '20px'
                                }}></i> Upcoming Bookings
                            </div>
                        </div>
                        {upcomingBookings.length > 0 ? (
                            upcomingBookings.map((booking) => (
                                <div key={booking.id} className="booking-item" style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '16px',
                                    borderRadius: '12px',
                                    marginBottom: '16px',
                                    background: '#f9f7fd',
                                    transition: 'all 0.3s ease'
                                }}>
                                    <div className="booking-date" style={{
                                        width: '60px',
                                        height: '60px',
                                        background: '#351450',
                                        color: 'white',
                                        borderRadius: '10px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginRight: '15px',
                                        flexShrink: '0',
                                        fontWeight: '600'
                                    }}>
                                        <div className="booking-date-day" style={{ fontSize: '20px', lineHeight: '1' }}>{booking.day}</div>
                                        <div className="booking-date-month" style={{ fontSize: '12px', lineHeight: '1' }}>{booking.month}</div>
                                    </div>
                                    <div className="booking-details" style={{ flex: '1' }}>
                                        <div className="booking-event" style={{ fontWeight: '600', marginBottom: '5px', color: '#333' }}>{booking.event}</div>
                                        <div className="booking-client" style={{ fontSize: '14px', color: '#6c757d', marginBottom: '5px' }}>Client: {booking.client}</div>
                                        <div className="booking-service" style={{ fontSize: '14px', color: '#6c757d', display: 'flex', alignItems: 'center' }}>
                                            <i className={booking.serviceIcon} style={{ marginRight: '5px', color: '#e91e63' }}></i> {booking.service}
                                        </div>
                                    </div>
                                    <div className={`booking-status status-${booking.status.toLowerCase()}`} style={{
                                        padding: '6px 12px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        marginLeft: '10px',
                                        flexShrink: '0',
                                        background: booking.status === 'Confirmed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                        color: booking.status === 'Confirmed' ? '#10b981' : '#f59e0b',
                                        border: booking.status === 'Confirmed' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)'
                                    }}>
                                        {booking.status}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-data" style={{
                                textAlign: 'center',
                                padding: '40px 20px',
                                color: '#666',
                                fontStyle: 'italic'
                            }}>No upcoming bookings</div>
                        )}
                    </div>

                    <div className="card" style={{
                        background: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                        padding: '25px',
                        marginBottom: '25px'
                    }}>
                        <div className="card-header" style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '20px',
                            paddingBottom: '15px',
                            borderBottom: '1px solid #e9ecef'
                        }}>
                            <div className="card-title" style={{
                                fontSize: '18px',
                                fontWeight: '600',
                                color: '#351450',
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                <i className="fas fa-chart-line" style={{
                                    color: '#e91e63',
                                    marginRight: '10px',
                                    fontSize: '20px'
                                }}></i> Revenue Snapshot
                            </div>
                        </div>

                        <div className="coming-soon-container" style={{
                            padding: "28px 16px",
                            textAlign: "center",
                            borderRadius: "12px",
                            margin: "10px"
                        }}>
                            <h3 style={{
                                fontSize: "22px",
                                fontWeight: "600",
                                color: "#333",
                                marginBottom: "6px"
                            }}>
                                Coming Soon
                            </h3>
                            <p style={{ color: '#666' }}>Revenue analytics will be available soon</p>
                        </div>
                    </div>
                </div>

                <div style={{ flex: 1, minWidth: '300px' }}>
                    <div className="card" style={{
                        background: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                        padding: '25px',
                        marginBottom: '25px'
                    }}>
                        <div className="card-header" style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '20px',
                            paddingBottom: '15px',
                            borderBottom: '1px solid #e9ecef'
                        }}>
                            <div className="card-title" style={{
                                fontSize: '18px',
                                fontWeight: '600',
                                color: '#351450',
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                <i className="fas fa-star" style={{
                                    color: '#e91e63',
                                    marginRight: '10px',
                                    fontSize: '20px'
                                }}></i> Latest Reviews
                            </div>
                        </div>
                        {latestReviews.length > 0 ? (
                            latestReviews.map((review) => (
                                <div key={review.id} className="review-item" style={{
                                    display: 'flex',
                                    padding: '16px',
                                    borderRadius: '12px',
                                    marginBottom: '16px',
                                    background: '#f9f7fd',
                                    transition: 'all 0.3s ease'
                                }}>
                                    <div className="review-client" style={{
                                        width: '50px',
                                        height: '50px',
                                        borderRadius: '50%',
                                        overflow: 'hidden',
                                        marginRight: '15px',
                                        flexShrink: '0',
                                        border: '2px solid white',
                                        boxShadow: '0 3px 10px rgba(0, 0, 0, 0.1)'
                                    }}>
                                        <img src={review.clientImage} alt="Client" style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover'
                                        }} />
                                    </div>
                                    <div className="review-content" style={{ flex: '1' }}>
                                        <div className="review-header" style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: '8px'
                                        }}>
                                            <div className="review-client-name" style={{
                                                fontWeight: '600',
                                                color: '#333'
                                            }}>{review.clientName}</div>
                                            <div className="review-rating" style={{ display: 'flex', alignItems: 'center' }}>
                                                {renderStars(review.rating)}
                                            </div>
                                        </div>
                                        <div className="review-event" style={{
                                            fontSize: '14px',
                                            color: '#6c757d',
                                            marginBottom: '8px'
                                        }}>{review.event}</div>
                                        <div className="review-text" style={{
                                            fontSize: '14px',
                                            color: '#6c757d',
                                            marginBottom: '8px',
                                            lineHeight: '1.5'
                                        }}>{review.text}</div>
                                        <div className="review-date" style={{
                                            fontSize: '12px',
                                            color: '#6c757d'
                                        }}>{review.date}</div>
                                        <div className="review-actions" style={{
                                            display: 'flex',
                                            gap: '10px',
                                            marginTop: '12px'
                                        }}>
                                            <button
                                                className="btn btn-reply"
                                                onClick={() => openReplyPopup(review)}
                                                style={{
                                                    padding: '8px 16px',
                                                    borderRadius: '8px',
                                                    fontSize: '12px',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    background: '#351450',
                                                    color: 'white',
                                                    border: 'none',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    transition: 'all 0.3s ease'
                                                }}
                                            >
                                                <i className="fas fa-reply" style={{ marginRight: '5px' }}></i> Reply
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-data" style={{
                                textAlign: 'center',
                                padding: '40px 20px',
                                color: '#666',
                                fontStyle: 'italic'
                            }}>No reviews yet</div>
                        )}
                    </div>

                    <div className="card" style={{
                        background: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                        padding: '25px',
                        marginBottom: '25px'
                    }}>
                        <div className="card-header" style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '20px',
                            paddingBottom: '15px',
                            borderBottom: '1px solid #e9ecef'
                        }}>
                            <div className="card-title" style={{
                                fontSize: '18px',
                                fontWeight: '600',
                                color: '#351450',
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                <i className="fas fa-envelope" style={{
                                    color: '#e91e63',
                                    marginRight: '10px',
                                    fontSize: '20px'
                                }}></i> New Enquiries
                            </div>
                        </div>
                        {newInquiries.length > 0 ? (
                            newInquiries.map((inquiry) => {
                                const isProcessed = isInquiryProcessed(inquiry);
                                const isLoadingAccept = inquiryActionLoading[inquiry.id] === 'accepted';
                                const isLoadingReject = inquiryActionLoading[inquiry.id] === 'rejected';
                                const isLoading = isLoadingAccept || isLoadingReject;

                                return (
                                    <div key={inquiry.id} className="inquiry-item" style={{
                                        display: 'flex',
                                        padding: '16px',
                                        borderRadius: '12px',
                                        marginBottom: '16px',
                                        background: '#f9f7fd',
                                        transition: 'all 0.3s ease'
                                    }}>
                                        <div className="inquiry-icon" style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '50%',
                                            background: '#351450',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginRight: '15px',
                                            flexShrink: '0',
                                            color: 'white',
                                            fontSize: '16px',
                                            position: 'relative'
                                        }}>
                                            <i className="fas fa-envelope"></i>
                                            {isProcessed && (
                                                <div className="inquiry-status-badge" style={{
                                                    position: 'absolute',
                                                    top: '-5px',
                                                    right: '-5px',
                                                    background: 'white',
                                                    borderRadius: '50%',
                                                    width: '20px',
                                                    height: '20px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                                }}>
                                                    <span className={`status-${inquiry.status}`} style={{
                                                        color: inquiry.status === 'accepted' ? '#10b981' : '#ef4444',
                                                        fontWeight: 'bold',
                                                        fontSize: '12px'
                                                    }}>
                                                        {inquiry.status === 'accepted' ? '✓' : '✗'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="inquiry-content" style={{ flex: '1' }}>
                                            <div className="inquiry-header" style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                marginBottom: '8px'
                                            }}>
                                                <div className="inquiry-client" style={{
                                                    fontWeight: '600',
                                                    color: '#333'
                                                }}>{inquiry.client}</div>
                                                <div className="inquiry-date" style={{
                                                    fontSize: '12px',
                                                    color: '#6c757d'
                                                }}>{inquiry.date}</div>
                                            </div>
                                            <div className="inquiry-event" style={{
                                                fontSize: '14px',
                                                color: '#6c757d',
                                                marginBottom: '8px'
                                            }}>{inquiry.event}</div>
                                            <div className="inquiry-message" style={{
                                                fontSize: '14px',
                                                color: '#6c757d',
                                                marginBottom: '8px',
                                                lineHeight: '1.5'
                                            }}>{inquiry.message}</div>
                                            {isProcessed ? (
                                                <div className="inquiry-status-message" style={{
                                                    marginTop: '10px',
                                                    padding: '5px 10px',
                                                    borderRadius: '4px',
                                                    display: 'inline-block'
                                                }}>
                                                    <span className={`status-text status-${inquiry.status}`} style={{
                                                        fontSize: '12px',
                                                        fontWeight: '500',
                                                        padding: '3px 8px',
                                                        borderRadius: '12px',
                                                        background: inquiry.status === 'accepted' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                        color: inquiry.status === 'accepted' ? '#10b981' : '#ef4444',
                                                        border: inquiry.status === 'accepted' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)'
                                                    }}>
                                                        {inquiry.status === 'accepted' ? 'Accepted' : 'Rejected'}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="inquiry-actions" style={{
                                                    display: 'flex',
                                                    gap: '10px',
                                                    marginTop: '12px'
                                                }}>
                                                    <button
                                                        className="btn btn-accept"
                                                        onClick={() => handleInquiryAction(inquiry.id, 'accepted')}
                                                        disabled={isLoading}
                                                        style={{
                                                            padding: '8px 16px',
                                                            borderRadius: '8px',
                                                            fontSize: '12px',
                                                            fontWeight: '600',
                                                            cursor: isLoading ? 'not-allowed' : 'pointer',
                                                            background: '#10b981',
                                                            color: 'white',
                                                            border: 'none',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            opacity: isLoading ? '0.6' : '1',
                                                            transition: 'all 0.3s ease'
                                                        }}
                                                    >
                                                        {isLoadingAccept ? (
                                                            <i className="fas fa-spinner fa-spin" style={{ marginRight: '5px' }}></i>
                                                        ) : (
                                                            <i className="fas fa-check" style={{ marginRight: '5px' }}></i>
                                                        )} Accept
                                                    </button>
                                                    <button
                                                        className="btn btn-decline"
                                                        onClick={() => handleInquiryAction(inquiry.id, 'rejected')}
                                                        disabled={isLoading}
                                                        style={{
                                                            padding: '8px 16px',
                                                            borderRadius: '8px',
                                                            fontSize: '12px',
                                                            fontWeight: '600',
                                                            cursor: isLoading ? 'not-allowed' : 'pointer',
                                                            background: '#ef4444',
                                                            color: 'white',
                                                            border: 'none',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            opacity: isLoading ? '0.6' : '1',
                                                            transition: 'all 0.3s ease'
                                                        }}
                                                    >
                                                        {isLoadingReject ? (
                                                            <i className="fas fa-spinner fa-spin" style={{ marginRight: '5px' }}></i>
                                                        ) : (
                                                            <i className="fas fa-times" style={{ marginRight: '5px' }}></i>
                                                        )} Decline
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="no-data" style={{
                                textAlign: 'center',
                                padding: '40px 20px',
                                color: '#666',
                                fontStyle: 'italic'
                            }}>No new enquiries</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Reply Popup */}
            {showReplyPopup && currentReview && (
                <div className="review-popup-overlay" style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    zIndex: 1000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        width: '90%',
                        maxWidth: '500px',
                        maxHeight: '90vh',
                        overflow: 'auto',
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '15px 20px',
                            borderBottom: '1px solid #e9ecef',
                            background: '#f9f7fd',
                            borderRadius: '12px 12px 0 0'
                        }}>
                            <h3 style={{
                                margin: 0,
                                color: '#351450',
                                fontSize: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <i className="fas fa-reply" style={{ color: '#e91e63' }}></i>
                                Reply to Review
                            </h3>
                            <button
                                onClick={closeReplyPopup}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: '18px',
                                    color: '#6c757d',
                                    cursor: 'pointer',
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseOver={(e) => e.target.style.background = '#f8f9fa'}
                                onMouseOut={(e) => e.target.style.background = 'none'}
                                disabled={submitting}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        <div style={{ padding: '20px' }}>
                            <div style={{
                                background: '#f8f9fa',
                                padding: '15px',
                                borderRadius: '8px',
                                marginBottom: '20px',
                                borderLeft: '4px solid #351450'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '10px',
                                    flexWrap: 'wrap',
                                    gap: '10px'
                                }}>
                                    <div>
                                        <strong style={{ color: '#351450', fontSize: '14px' }}>Customer:</strong>
                                        <div style={{ color: '#333', fontSize: '14px', marginTop: '5px' }}>
                                            {currentReview.clientName}
                                        </div>
                                    </div>
                                    <div style={{
                                        color: '#f59e0b',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}>
                                        <span style={{ fontSize: '12px', color: '#6c757d' }}>Rating:</span>
                                        {renderStars(currentReview.rating)}
                                        <span style={{ fontSize: '12px', color: '#6c757d' }}>
                                            ({currentReview.rating}/5)
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{
                                    display: 'block',
                                    marginBottom: '8px',
                                    fontWeight: '500',
                                    color: '#351450',
                                    fontSize: '14px'
                                }}>
                                    Your Reply:
                                </label>
                                <textarea
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Type your reply here..."
                                    rows="3"
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        border: '1px solid #dee2e6',
                                        borderRadius: '8px',
                                        fontFamily: 'inherit',
                                        fontSize: '14px',
                                        resize: 'vertical',
                                        minHeight: '80px',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#351450'}
                                    onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                    disabled={submitting}
                                />
                            </div>

                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                gap: '10px',
                                paddingTop: '15px',
                                borderTop: '1px solid #e9ecef'
                            }}>
                                <button
                                    onClick={closeReplyPopup}
                                    style={{
                                        padding: '8px 16px',
                                        background: '#f8f9fa',
                                        color: '#6c757d',
                                        border: '1px solid #dee2e6',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '500',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = '#e9ecef'}
                                    onMouseOut={(e) => e.target.style.background = '#f8f9fa'}
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReplySubmit}
                                    style={{
                                        padding: '8px 16px',
                                        background: '#351450',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '500',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = '#4a1d6e'}
                                    onMouseOut={(e) => e.target.style.background = '#351450'}
                                    disabled={!replyText.trim() || submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin"></i> Sending...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-paper-plane"></i> Send Reply
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default VendorDashboard;