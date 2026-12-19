import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CommonSidebar from './CommonSidebar';
import { logout } from '../../utils/auth';
import CompanyInfo from '../../components/VendorDashboardComponents/CompanyInfo';
import MarketplaceGallery from '../../components/VendorDashboardComponents/MarketPlaceGallery';
import ServiceArea from '../../components/VendorDashboardComponents/ServiceArea';
import NewInquiry from '../../components/VendorDashboardComponents/NewInquiry';
import PendingInquiry from '../../components/VendorDashboardComponents/PendingInquiry';
import RejectedInquiry from '../../components/VendorDashboardComponents/RejectedInquiry';
import ReviewList from '../../components/VendorDashboardComponents/ReviewList';
import MyProfile from '../../components/VendorDashboardComponents/MyProfile';
import PersonalDetails from '../../components/VendorDashboardComponents/PersonalDetails';
import ConfirmedBooking from '../../components/VendorDashboardComponents/ConfirmedBooking';
import PendingBooking from '../../components/VendorDashboardComponents/PendingBooking';
import RejectedBooking from '../../components/VendorDashboardComponents/RejectedBooking';
import PaymentLogs from '../../components/VendorDashboardComponents/PaymentLogs';
import { getNotifications, markNotificationAsRead, getUserProfile } from '../../api/api';
import UserConfirmedBooking from '../../components/CustomerDashboardComponents/UserConfirmedBooking';
import UserPendingBooking from '../../components/CustomerDashboardComponents/UserPendingBooking';
import UserRejectedBooking from '../../components/CustomerDashboardComponents/UserRejectedBooking';
import UserReviewList from '../../components/CustomerDashboardComponents/UserReviewList';
import UserNewInquiry from '../../components/CustomerDashboardComponents/UserNewInquiry';
import UserRejectedInquiry from '../../components/CustomerDashboardComponents/UserRejectedInquiry';
import UserPendingInquiry from '../../components/CustomerDashboardComponents/UserPendingInquiry';
import EventPlanningForm from '../../components/EventPlanningForm';
import TodoList from '../../components/EventManagerComponents/ToDoList';
import GuestList from '../../components/EventManagerComponents/GuestList';
import BudgetCalculator from '../../components/EventManagerComponents/BudgetCalculator';
import ClientList from '../../components/EventManagerComponents/ClientList';
import EventConfirmedBooking from '../../components/EventManagerComponents/EventConfirmedBooking.js';
import EventPendingBooking from '../../components/EventManagerComponents/EventPendingBooking.js';
import EventRejectedBooking from '../../components/EventManagerComponents/EventRejectedBooking.js';
import SavedVendorsPage from '../../components/CustomerDashboardComponents/SavedVendorsPage.js';
import eventdiaLogoWhite from "../../assets/images/img/eventdiaLogo.png";
import PaymentHistory from '../../components/VendorDashboardComponents/PaymentHistory.js';
import WithdrawRequests from '../../components/VendorDashboardComponents/WithdrawRequests.js';
import UpgradePlan from '../../components/VendorDashboardComponents/UpgradePlan.js';
import PromoteListing from '../../components/VendorDashboardComponents/PromoteListing.js';
import GuestListCustomer from '../../components/CustomerDashboardComponents/GuestListCustomer.js';
import TodoListCustomer from '../../components/CustomerDashboardComponents/TodoListCustomer.js';
import BudgetCalculatorCustomer from '../../components/CustomerDashboardComponents/BudgetCalculatorCustomer.js';
import MyProfileCustomer from '../../components/CustomerDashboardComponents/MyProfileCustomer.js';
import ChangePasswordCustomer from '../../components/CustomerDashboardComponents/ChangePasswordCustomer.js';
import CustomerProfile from '../../components/CustomerDashboardComponents/CustomerProfile.js';
import EventProfile from '../../components/EventManagerComponents/EventProfile.js';
import KYCSetup from '../../components/VendorDashboardComponents/KYCSetup.js';
import VendorMarketplaceGallery from '../../components/VendorDashboardComponents/VendorMarketplaceGallery.js';
import VendorCalendar from '../../components/VendorDashboardComponents/VendorCalendar.js';

const DashboardLayout = ({
    userRole,
    children,
    dashboardTitle,
    showNotifications = true,
    userData = {}
}) => {
    const [sidebarActive, setSidebarActive] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [notificationsActive, setNotificationsActive] = useState(false);
    const [userDropdownActive, setUserDropdownActive] = useState(false);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [activeComponent, setActiveComponent] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [loading, setLoading] = useState(false);
    const [mobileNotificationsActive, setMobileNotificationsActive] = useState(false);
    const [currentUserData, setCurrentUserData] = useState({
        name: '',
        id: '',
        avatar: null
    });

    const handleMobileSidebarClose = () => {
        setSidebarActive(false);
    };

    const handleSidebarToggle = () => {
        // Only toggle collapsed state on desktop
        if (window.innerWidth > 992) {
            setSidebarCollapsed(!sidebarCollapsed);
        }
    };

    // Refs to prevent multiple API calls
    const hasFetchedProfile = useRef(false);
    const hasFetchedNotifications = useRef(false);
    const isMounted = useRef(true);

    const navigate = useNavigate();

    const defaultUserData = {
        vendor: {
            name: 'Priya Singh',
            id: 'Premium Vendor',
            avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
        },
        customer: {
            name: 'Rahul Sharma',
            id: 'EDC12345678',
            avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
        },
        event_manager: {
            name: 'Vikram Mehta',
            id: 'Event Manager',
            avatar: 'https://randomuser.me/api/portraits/men/75.jpg'
        }
    };

    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
        };
    }, []);
    useEffect(() => {
        if (hasFetchedProfile.current) {
            return;
        }

        const fetchUserProfile = async () => {
            try {
                setLoading(true);

                const response = await getUserProfile();

                if (isMounted.current) {
                    if (response.success && response.user) {
                        const user = response.user;

                        setCurrentUserData({
                            name: user.name || '',
                            id: user.id || user.email || '',
                            avatar: user.image || null
                        });
                    } else {
                        const fallbackData = userData[userRole] || defaultUserData[userRole] || {
                            name: 'User',
                            id: '',
                            avatar: null
                        };
                        setCurrentUserData(fallbackData);
                    }

                    hasFetchedProfile.current = true;
                }
            } catch (error) {
                console.error('Error fetching user profile:', error);

                if (isMounted.current) {
                    const fallbackData = userData[userRole] || defaultUserData[userRole] || {
                        name: 'User',
                        id: '',
                        avatar: null
                    };
                    setCurrentUserData(fallbackData);
                    hasFetchedProfile.current = true;
                }
            } finally {
                if (isMounted.current) {
                    setLoading(false);
                }
            }
        };

        fetchUserProfile();
    }, [userRole]);

    useEffect(() => {
        if (notificationsActive && !hasFetchedNotifications.current) {
            fetchNotifications();
        }
    }, [notificationsActive]);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const params = {
                status: 'unread',
                show_by: userRole,
                page: 1,
                limit: 20
            };

            const response = await getNotifications(params);

            if (isMounted.current && response.success) {
                const mappedNotifications = response.data.map(notification => ({
                    id: notification.id || notification._id,
                    icon: getNotificationIcon(notification.type),
                    title: notification.title,
                    text: notification.message,
                    time: formatTime(notification.createdAt || notification.timestamp),
                    unread: true,
                    type: notification.type,
                    data: notification
                }));

                setNotifications(mappedNotifications);
                setUnreadNotifications(response.data.length);
                hasFetchedNotifications.current = true;
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
            if (isMounted.current) {
                setNotifications([]);
            }
        } finally {
            if (isMounted.current) {
                setLoading(false);
            }
        }
    };

    const getNotificationIcon = (type) => {
        const iconMap = {
            booking: 'fas fa-calendar-plus',
            payment: 'fas fa-comment-dollar',
            message: 'fas fa-comment',
            confirmation: 'fas fa-check-circle',
            inquiry: 'fas fa-question-circle',
            review: 'fas fa-star',
            default: 'fas fa-bell'
        };
        return iconMap[type] || iconMap.default;
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return 'Just now';

        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

        if (diffInHours < 1) return 'Just now';
        if (diffInHours === 1) return '1 hour ago';
        if (diffInHours < 24) return `${diffInHours} hours ago`;

        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays === 1) return '';
        return `${diffInDays} days ago`;
    };

    useEffect(() => {
        const handleClickOutside = (e) => {
            // Only close if clicking outside the notification icon and user profile
            if (!e.target.closest('.notification-icon') && !e.target.closest('.user-profile')) {
                setNotificationsActive(false);
                setUserDropdownActive(false);
                setMobileNotificationsActive(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 992) {
                setSidebarActive(false);
                setMobileNotificationsActive(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleLogout = (e) => {
        e.preventDefault();
        e.stopPropagation();
        logout();

        setUserDropdownActive(false);
        setNotificationsActive(false);
        setMobileNotificationsActive(false);

        window.location.href = '/';

    };

    const handleMobileMenuToggle = () => {
        setSidebarActive(!sidebarActive);
        if (!sidebarActive) {
            setMobileNotificationsActive(false);
            setNotificationsActive(false);
        }
    };



    const handleNotificationToggle = async (e) => {
        e.stopPropagation();
        e.preventDefault();

        const newState = !notificationsActive;
        setNotificationsActive(newState);
        setMobileNotificationsActive(newState);
        setUserDropdownActive(false);

        // Reset fetch flag when closing
        if (!newState) {
            hasFetchedNotifications.current = false;
        }
    };

    const handleMobileNotificationToggle = async (e) => {
        e.stopPropagation();
        e.preventDefault();

        const newState = !mobileNotificationsActive;
        setMobileNotificationsActive(newState);
        setNotificationsActive(newState);
        setUserDropdownActive(false);
        setSidebarActive(false); // Close sidebar when opening notifications

        // Reset fetch flag when closing
        if (!newState) {
            hasFetchedNotifications.current = false;
        }
    };

    const handleUserProfileToggle = (e) => {
        e.stopPropagation();
        e.preventDefault();
        setUserDropdownActive(!userDropdownActive);
        setNotificationsActive(false);
        setMobileNotificationsActive(false);
    };

    const handleMarkAllAsRead = async () => {
        try {
            const markAllPromises = notifications
                .filter(notif => notif.unread)
                .map(notif => markNotificationAsRead(notif.id));

            await Promise.all(markAllPromises);

            if (isMounted.current) {
                setUnreadNotifications(0);
                setNotifications(prev =>
                    prev.map(notif => ({ ...notif, unread: false }))
                );
            }

        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const handleNotificationClick = async (notificationId) => {
        try {
            await markNotificationAsRead(notificationId);

            if (isMounted.current) {
                setUnreadNotifications(prev => Math.max(0, prev - 1));
                setNotifications(prev =>
                    prev.map(notif =>
                        notif.id === notificationId
                            ? { ...notif, unread: false }
                            : notif
                    )
                );
            }

        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleMenuClick = (menuId, componentName = null) => {
        setCurrentPage(menuId);

        if (componentName) {
            setActiveComponent(componentName);
        } else {
            setActiveComponent(null);
        }

        // Close mobile menus
        if (window.innerWidth <= 992) {
            setSidebarActive(false);
            setMobileNotificationsActive(false);
            setNotificationsActive(false);
            setUserDropdownActive(false);
        }
    };

    const handleNotificationKeyDown = (id, e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNotificationClick(id);
        }
    };

    const handleUserProfileKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setUserDropdownActive(!userDropdownActive);
        }
    };

    const handleLogoutKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleLogout(e);
        }
    };

    const renderActiveComponent = () => {
        switch (activeComponent) {
            case 'CompanyInfo':
                return <CompanyInfo />;
            case 'VendorMarketplaceGallery':
                return <VendorMarketplaceGallery />;
            case 'ServiceArea':
                return <ServiceArea />;
            case 'NewInquiry':
                return <NewInquiry />;
            case 'PendingInquiry':
                return <PendingInquiry />;
            case 'RejectedInquiry':
                return <RejectedInquiry />;
            case 'ReviewList':
                return <ReviewList />;
            case 'MyProfile':
                return <MyProfile />;
            case 'PersonalDetails':
                return <PersonalDetails />;
            case 'ConfirmedBooking':
                return <ConfirmedBooking />;
            case 'PendingBooking':
                return <PendingBooking />;
            case 'RejectedBooking':
                return <RejectedBooking />;
            case 'PaymentLogs':
                return <PaymentLogs />;
            case 'UserConfirmedBooking':
                return <UserConfirmedBooking />;
            case 'UserPendingBooking':
                return <UserPendingBooking />;
            case 'UserRejectedBooking':
                return <UserRejectedBooking />;
            case 'UserReviewList':
                return <UserReviewList />;
            case 'UserNewInquiry':
                return <UserNewInquiry />;
            case 'UserRejectedInquiry':
                return <UserRejectedInquiry />;
            case 'UserPendingInquiry':
                return <UserPendingInquiry />;
            case 'EventPlanningForm':
                return <EventPlanningForm />;
            case 'TodoList':
                return <TodoList />;
            case 'GuestList':
                return <GuestList />;
            case 'BudgetCalculator':
                return <BudgetCalculator />;
            case 'ClientList':
                return <ClientList />;
            case 'EventConfirmedBooking':
                return <EventConfirmedBooking />;
            case 'EventPendingBooking':
                return <EventPendingBooking />;
            case 'EventRejectedBooking':
                return <EventRejectedBooking />;
            case 'SavedVendorsPage':
                return <SavedVendorsPage />;
            case 'PaymentHistory':
                return <PaymentHistory />;
            case 'WithdrawRequests':
                return <WithdrawRequests />;
            case 'UpgradePlan':
                return <UpgradePlan />;
            case 'PromoteListing':
                return <PromoteListing />;
            case 'GuestListCustomer':
                return <GuestListCustomer />;
            case 'TodoListCustomer':
                return <TodoListCustomer />;
            case 'BudgetCalculatorCustomer':
                return <BudgetCalculatorCustomer />;
            case 'MyProfileCustomer':
                return <MyProfileCustomer />;
            case 'ChangePasswordCustomer':
                return <ChangePasswordCustomer />;
            case 'CustomerProfile':
                return <CustomerProfile />;
            case 'EventProfile':
                return <EventProfile />;
            case 'KYCSetup':
                return <KYCSetup />;
                case 'VendorCalendar':
                return <VendorCalendar />;
            default:
                return children;
        }
    };

    const getPageTitle = () => {
        if (activeComponent === 'CompanyInfo') {
            return 'Business Details';
        }
        if (activeComponent === 'MyProfile') {
            return 'Vendor Dashboard';
        }
        if (activeComponent === 'EventProfile') {
            return 'Event Planner Dashboard';
        }
        if (activeComponent === 'CustomerProfile') {
            return 'Customer Dashboard';
        }
        return dashboardTitle;
    };

    // Function to get initials from name
    const getUserInitials = () => {
        if (!currentUserData.name) return 'U';

        const nameParts = currentUserData.name.trim().split(' ');
        if (nameParts.length === 1) {
            return nameParts[0].charAt(0).toUpperCase();
        }

        // Get first letter of first and last name
        const firstInitial = nameParts[0].charAt(0);
        const lastInitial = nameParts[nameParts.length - 1].charAt(0);
        return (firstInitial + lastInitial).toUpperCase();
    };

    return (
        <div>
            {/* Mobile Header */}
            <div className="mobile-header">
                <div className="mobile-header-content">
                    <div className="mobile-logo">
                        <img
                            src={eventdiaLogoWhite}
                            alt="eventdia Logo"
                        />
                    </div>
                    <div className="mobile-actions">
                        {showNotifications && (
                            <div
                                className="mobile-notification-icon"
                                aria-label="Notifications"
                                onClick={handleMobileNotificationToggle}
                            >
                                <i className="fas fa-bell"></i>
                                {unreadNotifications > 0 && (
                                    <span className="mobile-notification-badge">{unreadNotifications}</span>
                                )}
                            </div>
                        )}
                        <button
                            className="mobile-menu-toggle"
                            aria-label="Toggle Menu"
                            onClick={handleMobileMenuToggle}
                        >
                            <i className="fas fa-bars"></i>
                        </button>
                    </div>
                </div>
            </div>

            <div className="dashboard-container">
                <CommonSidebar
                    userRole={userRole}
                    currentPage={currentPage}
                    onMenuClick={handleMenuClick}
                    sidebarActive={sidebarActive}
                    sidebarCollapsed={sidebarCollapsed}
                    onSidebarToggle={handleSidebarToggle}
                    onMobileClose={handleMobileSidebarClose} // Pass the new prop
                />

                <div className={`main-content ${sidebarCollapsed ? 'expanded' : ''}`}>
                    <div className="dashboard-header">
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <h1 className="dashboard-title">{getPageTitle()}</h1>
                        </div>

                        {showNotifications && (
                            <div className="user-info">
                                <div
                                    className="notification-icon"
                                    aria-label="Notifications"
                                    tabIndex="0"
                                    onClick={handleNotificationToggle}
                                >
                                    <i className="fas fa-bell"></i>
                                    {unreadNotifications > 0 && (
                                        <span className="notification-badge">{unreadNotifications}</span>
                                    )}
                                    <div className={`notifications-panel ${notificationsActive ? 'active' : ''}`}>
                                        <div className="notifications-header">
                                            <div className="notifications-title">Notifications</div>
                                            <button
                                                className="mark-all-read"
                                                onClick={handleMarkAllAsRead}
                                                disabled={loading || unreadNotifications === 0}
                                            >
                                                {loading ? 'Loading...' : 'Mark all as read'}
                                            </button>
                                        </div>
                                        <div className="notifications-content">
                                            {loading ? (
                                                <div className="loading-notifications">Loading...</div>
                                            ) : notifications.length > 0 ? (
                                                notifications.map(notification => (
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
                                                <div className="no-notifications">No notifications</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div
                                    className="user-profile"
                                    tabIndex="0"
                                    onClick={handleUserProfileToggle}
                                    onKeyDown={handleUserProfileKeyDown}
                                >
                                    <div className="user-avatar">
                                        {currentUserData.avatar ? (
                                            <img
                                                src={currentUserData.avatar}
                                                alt={currentUserData.name || 'User'}
                                                loading="lazy"
                                                decoding="async"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    if (isMounted.current) {
                                                        setCurrentUserData(prev => ({
                                                            ...prev,
                                                            avatar: null
                                                        }));
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <div className="avatar-placeholder">
                                                {getUserInitials()}
                                            </div>
                                        )}
                                    </div>
                                    {/* <div className="user-details">
                                        <div className="user-name">{currentUserData.name || 'User'}</div>
                                        <div className="user-id">{currentUserData.id || ''}</div>
                                    </div> */}
                                </div>
                                <div className={`user-dropdown ${userDropdownActive ? 'active' : ''}`}>
                                    <a
                                        href="#"
                                        tabIndex="0"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (userRole === 'customer') {
                                                handleMenuClick('my-profile', 'CustomerProfile');
                                            } else if (userRole === 'event_manager') {
                                                handleMenuClick('my-profile', 'EventProfile');
                                            } else {
                                                handleMenuClick('my-profile', 'MyProfile');
                                            }
                                            setUserDropdownActive(false);
                                        }}
                                    >
                                        <i className="fas fa-user"></i> My Profile
                                    </a>
                                    <a
                                        href="#"
                                        tabIndex="0"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (userRole === 'customer') {
                                                handleMenuClick('account-settings', 'ChangePasswordCustomer');
                                            } else {
                                                handleMenuClick('account-settings', 'ChangePasswordCustomer');
                                            }
                                            setUserDropdownActive(false);
                                        }}
                                    >
                                        <i className="fas fa-cog"></i> Change Password
                                    </a>
                                    <a
                                        href="#"
                                        tabIndex="0"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            navigate('/contact-us');
                                            setUserDropdownActive(false);
                                        }}
                                    >
                                        <i className="fas fa-question-circle"></i> Help & Support
                                    </a>
                                    <a
                                        href="#"
                                        tabIndex="0"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            navigate('/delete-account');
                                            setUserDropdownActive(false);
                                        }}
                                    >
                                        <i className="fas fa-user-slash"></i> Delete Account
                                    </a>
                                    <a
                                        href="#"
                                        tabIndex="0"
                                        onClick={handleLogout}
                                        onKeyDown={handleLogoutKeyDown}
                                    >
                                        <i className="fas fa-sign-out-alt"></i> Logout
                                    </a>

                                </div>
                            </div>
                        )}
                    </div>
                    {renderActiveComponent()}
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;