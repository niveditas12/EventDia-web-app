import React, { useState, useEffect } from 'react';
import DashboardLayout from './DashboardLayout';
import '../../containers/Dashboards/CustomerDashboard.css';
import { getUserDashboardData, getUserProfile, getUserTodos, markNotificationAsRead } from '../../api/api';
import { useLocation } from 'react-router-dom';

const CustomerDashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const location = useLocation();
    const [showWelcomePopup, setShowWelcomePopup] = useState(false);
    const [hasShownWelcomePopup, setHasShownWelcomePopup] = useState(false);
    const [todos, setTodos] = useState([]);
    const [todosLoading, setTodosLoading] = useState(false);
    useEffect(() => {
        if (location.state?.showWelcomePopup && !hasShownWelcomePopup) {
            window.history.replaceState({}, document.title);
        }
    }, [location.state, hasShownWelcomePopup]);
    const [markingRead, setMarkingRead] = useState(false);
    const fetchTodos = async () => {
        try {
            setTodosLoading(true);
            const response = await getUserTodos({ page: 1, limit: 5 });

            if (response.success) {
                setTodos(response.todos || []);
            }
        } catch (err) {
            console.error('Error fetching todos:', err);
        } finally {
            setTodosLoading(false);
        }
    };


    useEffect(() => {
        const fetchData = async () => {
            await fetchDashboardData();
            await fetchTodos();

            try {
                const userProfileResponse = await getUserProfile();
                console.log("User Profile Response:", userProfileResponse);

                // Fix: Check the correct path to createdAt
                const userCreatedAt = userProfileResponse?.data?.user?.createdAt || userProfileResponse?.user?.createdAt;
                console.log("User Created At:", userCreatedAt);

                const isCreatedToday = userCreatedAt ?
                    new Date(userCreatedAt).toDateString() === new Date().toDateString() :
                    false;

                console.log("Is Created Today:", isCreatedToday);

                // Only proceed if user was created today
                if (isCreatedToday) {
                    // Check if popup has already been shown today
                    const popupShownKey = `welcome_popup_shown_${new Date().toDateString()}`;
                    const hasPopupShownToday = localStorage.getItem(popupShownKey) === 'true';

                    console.log("Has Popup Shown Today:", hasPopupShownToday);

                    if (!hasPopupShownToday && !hasShownWelcomePopup) {
                        console.log("Showing welcome popup");
                        setShowWelcomePopup(true);
                        setHasShownWelcomePopup(true);
                        // Store in localStorage that popup has been shown today
                        localStorage.setItem(popupShownKey, 'true');
                    } else {
                        console.log("Popup already shown today, not showing");
                        setShowWelcomePopup(false);
                    }
                } else {
                    console.log("User not created today, not showing popup");
                    setShowWelcomePopup(false);
                }
            } catch (err) {
                console.error('Error fetching user profile:', err);
                setShowWelcomePopup(false);
                setHasShownWelcomePopup(false);
            }
        };

        fetchData();
    }, []); // Empty dependency array ensures this runs only once

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await getUserDashboardData();
            setDashboardData(response.data);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.message || 'Failed to fetch dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleClosePopup = () => {
        console.log("Closing popup");
        setShowWelcomePopup(false);
        setHasShownWelcomePopup(true);
        // Ensure localStorage is already set, but we can double confirm
        const popupShownKey = `welcome_popup_shown_${new Date().toDateString()}`;
        localStorage.setItem(popupShownKey, 'true');
    };

    // Prevent popup from closing on background click
    const handleOverlayClick = (e) => {
        // Only close if clicking the overlay itself, not the popup content
        if (e.target.className === 'lo-welcome-popup-overlay') {
            handleClosePopup();
        }
    };

    const getStatsData = () => {
        if (!dashboardData) return [];

        return [
            {
                number: dashboardData.data_events?.length?.toString() || '0',
                label: 'Upcoming Events',
                icon: 'fas fa-calendar-check',
                color: 'primary'
            },
            {
                number: dashboardData.total_bookings?.toString() || '0',
                label: 'Total Bookings',
                icon: 'fas fa-clipboard-list',
                color: 'accent'
            },
            {
                number: dashboardData.total_reviews?.toString() || '0',
                label: 'Total Reviews',
                icon: 'fas fa-check-circle',
                color: 'success'
            },
            {
                number: dashboardData.total_favourites?.toString() || '0',
                label: 'Saved Vendors',
                icon: 'fas fa-heart',
                color: 'warning'
            }
        ];
    };

    const getUpcomingEvents = () => {
        if (!dashboardData?.data_events || dashboardData.data_events.length === 0) {
            return [];
        }

        return dashboardData.data_events.slice(0, 3).map(event => {
            let formattedDate = event.event_date || 'No date';
            let day = '';
            let month = '';

            if (event.event_date && event.event_date.includes('.')) {
                const parts = event.event_date.split('.');
                if (parts.length === 3) {
                    const dayNum = parts[0];
                    const monthNum = parseInt(parts[1]);
                    const year = parts[2];

                    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];

                    formattedDate = `${dayNum} ${monthNames[monthNum - 1]} ${year}`;
                    day = dayNum;
                    month = monthNames[monthNum - 1];
                }
            }

            return {
                fullDate: formattedDate,
                day: day,
                month: month,
                name: event.event_name || event.event_type || 'Event',
                location: event.location || 'Location not specified',
                status: event.status || 'Upcoming'
            };
        });
    };

    const getSavedVendors = () => {
        if (!dashboardData?.data_favourites_vendor || dashboardData.data_favourites_vendor.length === 0) {
            return [];
        }

        return dashboardData.data_favourites_vendor.slice(0, 3).map(vendor => ({
            image: vendor.Listing?.feature_image || null,
            name: vendor.Listing?.title || 'Vendor',
            slug: vendor.Listing?.slug || '#',
            firstLetter: vendor.Listing?.title?.charAt(0).toUpperCase() || 'V',
            category: 'Saved Vendor',
            rating: 0,
            reviews: 0
        }));
    };

    const getNotifications = () => {
        if (!dashboardData?.notifications || dashboardData.notifications.length === 0) {
            return [];
        }

        return dashboardData.notifications.map((notification, index) => ({
            id: notification.id || index + 1,
            title: notification.title || notification.type || 'Notification',
            text: notification.description || notification.message || 'You have a new notification',
            time: formatTime(notification.createdAt || notification.created_at),
            icon: getNotificationIcon(notification.type),
            unread: notification.status === 'unread' || notification.unread
        }));
    };

    const getBudgetData = () => {
        if (!dashboardData?.data_events || dashboardData.data_events.length === 0) {
            return [];
        }

        const budgetCategories = [
            { category: 'Venue', icon: 'fas fa-building', color: 'var(--primary-color)' },
            { category: 'Catering', icon: 'fas fa-utensils', color: 'var(--accent-color-1)' },
            { category: 'Photography', icon: 'fas fa-camera', color: 'var(--success)' },
            { category: 'Decor', icon: 'fas fa-palette', color: 'var(--warning)' }
        ];

        const event = dashboardData.data_events[0];
        const budgetRange = event.budget ? event.budget.split('-') : ['0', '0'];
        const minBudget = parseInt(budgetRange[0]) || 0;
        const maxBudget = parseInt(budgetRange[1]) || 0;
        const avgBudget = (minBudget + maxBudget) / 2;

        return budgetCategories.map((item, index) => {
            const percentage = Math.floor(Math.random() * 50) + 10;
            const amount = `₹${Math.round(avgBudget * percentage / 100).toLocaleString()}`;

            return {
                ...item,
                amount: amount,
                percentage: percentage
            };
        });
    };

    const getTotalBudget = () => {
        const budgetData = getBudgetData();
        if (budgetData.length === 0) return '₹0';

        let total = 0;
        budgetData.forEach(item => {
            const amount = parseInt(item.amount.replace('₹', '').replace(/,/g, '')) || 0;
            total += amount;
        });

        return `₹${total.toLocaleString()}`;
    };

    const formatTime = (dateString) => {
        if (!dateString) return 'Recently';

        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays === 1) return '';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    };

    const getNotificationIcon = (type) => {
        const icons = {
            'booking': 'fas fa-check-circle',
            'message': 'fas fa-comment',
            'reminder': 'fas fa-calendar-alt',
            'review': 'fas fa-star',
            'default': 'fas fa-bell'
        };
        return icons[type] || icons.default;
    };

    const getTodos = () => {
        if (todos.length === 0) {
            return [];
        }

        return todos.slice(0, 4).map(todo => ({
            id: todo.id,
            text: todo.title || 'Untitled Todo',
            description: todo.description || '',
            completed: todo.status === 'completed',
            date: formatTodoDate(todo.due_date || todo.createdAt),
            urgent: todo.status === 'in-progress'
        }));
    };

    const formatTodoDate = (dateString) => {
        if (!dateString) return 'No due date';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };


    const handleTodoToggle = (todoId) => {
    };

    const handleTodoKeyDown = (todoId, e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTodoToggle(todoId);
        }
    };

    const handleNotificationClick = async (notificationId) => {
        try {
            setMarkingRead(true);
            await markNotificationAsRead(notificationId);

            // Remove the notification from the list immediately
            setDashboardData(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    notifications: prev.notifications.filter(n => n.id !== notificationId)
                };
            });

        } catch (error) {
            console.error('Error marking notification as read:', error);
        } finally {
            setMarkingRead(false);
        }
    };

    const handleMarkAllAsRead = async () => {
        console.log("handleMarkAllAsRead called"); // ADD THIS
        console.log("dashboardData:", dashboardData); // ADD THIS

        try {
            setMarkingRead(true);

            // Get unread notifications from dashboardData directly
            const unreadNotifications = dashboardData?.notifications?.filter(
                n => n.status === 'unread' || n.unread
            ) || [];

            console.log("unreadNotifications:", unreadNotifications); // ADD THIS

            if (unreadNotifications.length === 0) {
                console.log("No unread notifications, exiting"); // ADD THIS
                return;
            }

            console.log("Calling API for", unreadNotifications.length, "notifications"); // ADD THIS

            await Promise.all(
                unreadNotifications.map(notification => {
                    console.log("Calling markNotificationAsRead for:", notification.id); // ADD THIS
                    return markNotificationAsRead(notification.id);
                })
            );

            console.log("All API calls completed"); // ADD THIS

            // Remove all notifications immediately
            setDashboardData(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    notifications: []
                };
            });

        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        } finally {
            setMarkingRead(false);
        }
    };

    const handleNotificationKeyDown = (notificationId, e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNotificationClick(notificationId);
        }
    };

    if (loading) {
        return (
            <DashboardLayout
                userRole="customer"
                dashboardTitle="Customer Dashboard"
            >
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading dashboard data...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (error) {
        return (
            <DashboardLayout
                userRole="customer"
                dashboardTitle="Customer Dashboard"
            >
                <div className="error-container">
                    <i className="fas fa-exclamation-triangle"></i>
                    <p>{error}</p>
                    <button onClick={fetchDashboardData} className="btn btn-primary">
                        Try Again
                    </button>
                </div>
            </DashboardLayout>
        );
    }

    const statsData = getStatsData();
    const upcomingEvents = getUpcomingEvents();
    const savedVendors = getSavedVendors();
    const currentNotifications = getNotifications();
    const budgetData = getBudgetData();
    const totalBudget = getTotalBudget();
    const unreadCount = currentNotifications.filter(notification => notification.unread).length;

    return (
        <>
            {showWelcomePopup && (
                <div
                    className="lo-welcome-popup-overlay"
                    onClick={handleOverlayClick}
                >
                    <div className="lo-welcome-popup">
                        <button
                            className="lo-popup-close"
                            onClick={handleClosePopup}
                        >
                            ✕
                        </button>
                        <h2>🎉 Registration Successful!</h2>
                        <hr />
                        <p>
                            Congratulations! Your Customer account has been created <strong>successfully</strong>.
                        </p>
                        <hr />
                        <p>
                            You can now explore vendors, plan your events, and connect with the best services for your special occasions.
                        </p>
                        <hr />
                    </div>
                </div>
            )}
            <DashboardLayout
                userRole="customer"
                dashboardTitle="Customer Dashboard"
                notificationCount={unreadCount}
            >
                <div className="stats-grid">
                    {statsData.map((stat, index) => (
                        <div key={index} className="stat-card">
                            <div className={`stat-icon ${stat.color}`}>
                                <i className={stat.icon}></i>
                            </div>
                            <div className="stat-info">
                                <div className="stat-number">{stat.number}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="content-grid">
                    <div className="left-column">
                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">
                                    <i className="fas fa-calendar-alt"></i> Upcoming Events
                                </div>
                                {/* {upcomingEvents.length > 0 && (
                                    <a href="" className="btn-primary">View All</a>
                                )} */}
                            </div>
                            {upcomingEvents.length > 0 ? (
                                upcomingEvents.map((event, index) => (
                                    <div key={index} className="event-card">
                                        <div className="event-date">
                                            <div className="event-date-day">{event.day}</div>
                                            <div className="event-date-month">{event.month}</div>
                                        </div>
                                        <div className="event-details">
                                            <div className="event-name">{event.name}</div>
                                            <div className="event-location">
                                                <i className="fas fa-map-marker-alt"></i> {event.location}
                                            </div>
                                        </div>
                                        <div className={`event-status status-${event.status.toLowerCase()}`}>
                                            {event.status}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="no-data">No upcoming events</div>
                            )}
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">
                                    <i className="fas fa-heart"></i> Saved Vendors
                                </div>
                            </div>
                            {savedVendors.length > 0 ? (
                                savedVendors.map((vendor, index) => (
                                    <a
                                        key={index}
                                        href={`/vendor-details/${vendor.slug}`}
                                        style={{ textDecoration: 'none', color: 'inherit' }}
                                    >
                                        <div className="vendor-card">
                                            <div className="vendash-vendor-image">
                                                {vendor.image ? (
                                                    <img
                                                        src={vendor.image}
                                                        alt={vendor.name}
                                                        loading="lazy"
                                                        decoding="async"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.parentElement.className = 'vendash-vendor-image vendash-vendor-image-fallback';
                                                            e.target.parentElement.innerHTML = `<span class="vendash-vendor-firstletter">${vendor.firstLetter}</span>`;
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="vendash-vendor-image-fallback">
                                                        <span className="vendash-vendor-firstletter">{vendor.firstLetter}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="vendor-info">
                                                <div className="vendor-name">{vendor.name}</div>
                                                <div className="vendor-categories"></div>
                                                <div className="vendor-ratings">
                                                    <i className="fas fa-star"></i> {vendor.rating} ({vendor.reviews} reviews)
                                                </div>
                                            </div>
                                        </div>
                                    </a>
                                ))
                            ) : (
                                <div className="no-data">No saved vendors</div>
                            )}
                        </div>
                    </div>

                    <div className="right-column">
                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">
                                    <i className="fas fa-bell"></i> Notifications
                                </div>
                                {currentNotifications.length > 0 && (
                                    <button
                                        className="mark-all-read"
                                        onClick={handleMarkAllAsRead}
                                        disabled={markingRead || unreadCount === 0}
                                    >
                                        {markingRead ? 'Loading...' : 'Mark all as read'}
                                    </button>
                                )}
                            </div>
                            <div className="notifications-content">
                                {currentNotifications.length > 0 ? (
                                    currentNotifications.map(notification => (
                                        <div
                                            key={notification.id}
                                            className={`notification-item ${notification.unread ? 'unread' : ''}`}
                                            tabIndex="0"
                                            onClick={() => handleNotificationClick(notification.id)}
                                            onKeyDown={(e) => handleNotificationKeyDown(notification.id, e)}
                                        >
                                            <div className="notification-icon-wrapper">
                                                <i className={notification.icon}></i>
                                            </div>
                                            <div className="notification-content">
                                                <div className="notification-title">{notification.title}</div>
                                                <div className="notification-text">{notification.text}</div>
                                                <div className="notification-time">{notification.time}</div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-data">No notifications</div>
                                )}
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">
                                    <i className="fas fa-tasks"></i> TO DO List
                                </div>
                                {/* REMOVED View All button */}
                            </div>
                            {todosLoading ? (
                                <div className="loading-spinner">Loading todos...</div>
                            ) : getTodos().length > 0 ? (
                                getTodos().map(todo => (
                                    <div key={todo.id} className="todo-item">
                                        <div className="todo-content">
                                            <div className={`todo-title ${todo.completed ? 'completed' : ''}`}>
                                                {todo.text}
                                            </div>
                                            {todo.description && (
                                                <div className="todo-description">{todo.description}</div>
                                            )}
                                        </div>
                                        <div className={`todo-date ${todo.urgent ? 'urgent' : ''}`}>
                                            {todo.date}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="no-data">
                                    No todos yet.
                                </div>
                            )}
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <div className="card-title">
                                    <i className="fas fa-calculator"></i> Budget Calculator
                                </div>
                            </div>
                            {budgetData.length > 0 ? (
                                <>
                                    {budgetData.map((item, index) => (
                                        <React.Fragment key={index}>
                                            <div className="budget-item">
                                                <div className="budget-category">
                                                    <i className={item.icon}></i> {item.category}
                                                </div>
                                                <div className="budget-amount">{item.amount}</div>
                                            </div>
                                            <div className="budget-progress">
                                                <div
                                                    className="budget-progress-bar"
                                                    style={{ width: `${item.percentage}%`, background: item.color }}
                                                ></div>
                                            </div>
                                        </React.Fragment>
                                    ))}
                                    <div className="budget-total">
                                        <div className="budget-category">Total Budget</div>
                                        <div className="budget-amount">{totalBudget}</div>
                                    </div>
                                </>
                            ) : (
                                <div className="no-data">No budget data</div>
                            )}
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </>
    );
};

export default CustomerDashboard;