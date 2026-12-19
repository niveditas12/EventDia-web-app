import React, { useState, useEffect } from 'react';
import eventdiaLogoWhite from "../../assets/images/img/eventdiaLogo_white.png";
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const CommonSidebar = ({
    userRole,
    currentPage,
    onMenuClick,
    sidebarActive,
    sidebarCollapsed,
    onSidebarToggle,
    onMobileClose 
}) => {
    const [activeSubmenus, setActiveSubmenus] = useState({});
    const [kycStatus, setKycStatus] = useState(null);
    const navigate = useNavigate();

    // Get KYC status from localStorage on component mount and when it changes
    useEffect(() => {
        const status = parseInt(localStorage.getItem('kycStatus'));
        setKycStatus(status);
        
        // Listen for storage changes (in case KYC status updates in another tab)
        const handleStorageChange = () => {
            const newStatus = parseInt(localStorage.getItem('kycStatus'));
            setKycStatus(newStatus);
        };
        
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const allMenuItems = {
        vendor: [
            {
                id: 'dashboard',
                label: 'Dashboard Overview',
                icon: 'fas fa-tachometer-alt',
                hasSubmenu: false,
                requiresKyc: false // Always accessible
            },
            {
                id: 'profile',
                label: 'Profile Management',
                icon: 'fas fa-store',
                hasSubmenu: true,
                requiresKyc: false, // Profile management should be accessible for KYC=1
                submenu: [
                    {
                        id: 'company-info',
                        label: 'Business Details',
                        component: 'CompanyInfo',
                        requiresKyc: false
                    },
                    { 
                        id: 'marketplace-gallery', 
                        label: 'Marketplace Gallery & Videos', 
                        component: 'VendorMarketplaceGallery',
                        requiresKyc: true // Requires KYC completed
                    },
                    { 
                        id: 'service-areas', 
                        label: 'Service Areas', 
                        component: 'ServiceArea',
                        requiresKyc: true // Requires KYC completed
                    },
                    { 
                        id: 'availability-calendar', 
                        label: 'My Schedule', 
                        component: 'VendorCalendar',
                        requiresKyc: true // Requires KYC completed
                    }
                ]
            },
            {
                id: 'inquiries',
                label: 'Enquiry Management',
                icon: 'fas fa-envelope',
                hasSubmenu: true,
                requiresKyc: true, // Requires KYC completed
                submenu: [
                    { 
                        id: 'new-inquiries', 
                        label: 'New Enquiries', 
                        component: 'NewInquiry',
                        requiresKyc: true
                    },
                    { 
                        id: 'pending-inquiries', 
                        label: 'Pending Enquiries', 
                        component: 'PendingInquiry',
                        requiresKyc: true
                    },
                    { 
                        id: 'rejected-inquiries', 
                        label: 'Rejected Enquiries', 
                        component: 'RejectedInquiry',
                        requiresKyc: true
                    }
                ]
            },
            {
                id: 'bookings',
                label: 'Booking Management',
                icon: 'fas fa-clipboard-list',
                hasSubmenu: true,
                requiresKyc: true, // Requires KYC completed
                submenu: [
                    { 
                        id: 'confirmed-bookings', 
                        label: 'Confirmed Bookings', 
                        component: 'ConfirmedBooking',
                        requiresKyc: true
                    },
                    { 
                        id: 'pending-bookings', 
                        label: 'Pending Bookings', 
                        component: 'PendingBooking',
                        requiresKyc: true
                    },
                    { 
                        id: 'rejected-bookings', 
                        label: 'Rejected Bookings', 
                        component: 'RejectedBooking',
                        requiresKyc: true
                    },
                    { 
                        id: 'payment-logs', 
                        label: 'Payment Logs', 
                        component: 'PaymentLogs',
                        requiresKyc: true
                    },
                ]
            },
            {
                id: 'reviews',
                label: 'Reviews & Ratings',
                icon: 'fas fa-star',
                hasSubmenu: true,
                requiresKyc: true, // Requires KYC completed
                submenu: [
                    { 
                        id: 'view-feedback', 
                        label: 'View Feedback', 
                        component: 'ReviewList',
                        requiresKyc: true
                    },
                ]
            },
            {
                id: 'settings',
                label: 'Profile Settings',
                icon: 'fas fa-user-cog',
                hasSubmenu: true,
                requiresKyc: false, // Settings always accessible
                submenu: [
                    { 
                        id: 'personal-details', 
                        label: 'Personal & Business Details', 
                        component: 'PersonalDetails',
                        requiresKyc: false
                    },
                    { 
                        id: 'kyc-setup', 
                        label: 'KYC Setup', 
                        component: 'KYCSetup',
                        requiresKyc: false // KYC setup always accessible
                    },
                ]
            }
        ],
        customer: [
            {
                id: 'dashboard',
                label: 'Dashboard Overview',
                icon: 'fas fa-tachometer-alt',
                hasSubmenu: false
            },
            {
                id: 'events',
                label: 'My Events',
                icon: 'fas fa-calendar-alt',
                hasSubmenu: true,
                submenu: [
                    { id: 'create-event', label: 'Create New Event', component: 'EventPlanningForm' },
                ]
            },
            {
                id: 'search',
                label: 'Enquiry Management',
                icon: 'fas fa-search',
                hasSubmenu: true,
                submenu: [
                    { id: 'new-inquiries', label: 'New Enquiries', component: 'UserNewInquiry' },
                    { id: 'pending-inquiries', label: 'Pending Enquiries', component: 'UserPendingInquiry' },
                    { id: 'rejected-inquiries', label: 'Rejected Enquiries', component: 'UserRejectedInquiry' }
                ]
            },
            {
                id: 'bookings',
                label: 'Booking Management',
                icon: 'fas fa-clipboard-list',
                hasSubmenu: true,
                submenu: [
                    { id: 'confirmed-bookings', label: 'Confirmed Bookings', component: 'UserConfirmedBooking' },
                    { id: 'pending-bookings', label: 'Pending Bookings', component: 'UserPendingBooking' },
                    { id: 'rejected-bookings', label: 'Rejected Bookings', component: 'UserRejectedBooking' },
                ]
            },
            {
                id: 'guests',
                label: 'Guest List Manager',
                icon: 'fas fa-users',
                hasSubmenu: true,
                submenu: [
                    { id: 'add-guests', label: 'Add/Import Guests', component: 'GuestListCustomer' },
                ]
            },
            {
                id: 'todo',
                label: 'To Do List',
                icon: 'fas fa-tasks',
                hasSubmenu: true,
                submenu: [
                    { id: 'custom-tasks', label: 'Custom Tasks per Event', component: 'TodoListCustomer' },
                ]
            },
            {
                id: 'budget',
                label: 'Budget Calculator',
                icon: 'fas fa-calculator',
                hasSubmenu: true,
                submenu: [
                    { id: 'custom-breakdown', label: 'Custom Breakdown per Category', component: 'BudgetCalculatorCustomer' },
                ]
            },
            {
                id: 'saved-vendors',
                label: 'Saved Vendors / Favorites',
                icon: 'fas fa-heart',
                hasSubmenu: false,
                component: 'SavedVendorsPage'
            },
            {
                id: 'reviews',
                label: 'Reviews & Ratings',
                icon: 'fas fa-star',
                hasSubmenu: true,
                submenu: [
                    { id: 'review-vendors', label: 'View Feedback', component: 'UserReviewList' },
                ]
            },
            {
                id: 'profile',
                label: 'Profile Settings',
                icon: 'fas fa-user-cog',
                hasSubmenu: true,
                submenu: [
                    { id: 'edit-profile', label: 'Edit Profile', component: 'MyProfileCustomer' },
                    { id: 'change-password', label: 'Change Password', component: 'ChangePasswordCustomer' }
                ]
            }
        ],
        event_manager: [
            {
                id: 'dashboard',
                label: 'Dashboard Overview',
                icon: 'fas fa-tachometer-alt',
                hasSubmenu: false
            },
            {
                id: 'portfolio',
                label: 'Event Portfolio',
                icon: 'fas fa-briefcase',
                hasSubmenu: true,
                submenu: [
                    { id: 'create-events', label: 'Create & Manage Events', component: 'EventPlanningForm' },
                    { id: 'confirm-booking', label: 'Confirmed Booking', component: 'EventConfirmedBooking' },
                    { id: 'pending-booking', label: 'Pending Booking', component: 'EventPendingBooking' },
                    { id: 'rejected-booking', label: 'Rejected Booking', component: 'EventRejectedBooking' }
                ]
            },
            {
                id: 'clients',
                label: 'Client Management',
                icon: 'fas fa-users',
                hasSubmenu: true,
                submenu: [
                    { id: 'client-list', label: 'Client List', component: 'ClientList' },
                    { id: 'communication-logs', label: 'Communication Logs' },
                    { id: 'status-tracking', label: 'Status Tracking' }
                ]
            },
            {
                id: 'vendors',
                label: 'Vendor Coordination',
                icon: 'fas fa-handshake',
                hasSubmenu: true,
                submenu: [
                    { id: 'vendor-selection', label: 'Vendor Selection' },
                    { id: 'quotation-comparison', label: 'Quotation & Comparison' },
                    { id: 'booking-flow', label: 'Booking Flow Tracking' }
                ]
            },
            {
                id: 'tools',
                label: 'Tools & Utilities',
                icon: 'fas fa-tools',
                hasSubmenu: true,
                submenu: [
                    { id: 'todo-lists', label: 'Todo Lists & Checklists', component: 'TodoList' },
                    { id: 'budget-calculators', label: 'Budget Calculators', component: 'BudgetCalculator' },
                    { id: 'guest-list-management', label: 'Guest List Management', component: 'GuestList' }
                ]
            },
            {
                id: 'revenue',
                label: 'Revenue & Reports',
                icon: 'fas fa-chart-line',
                hasSubmenu: true,
                submenu: [
                    { id: 'revenue-insights', label: 'Revenue Insights' },
                    { id: 'commission-tracking', label: 'Commission Tracking' },
                    { id: 'export-reports', label: 'Export Reports' }
                ]
            },
            {
                id: 'settings',
                label: 'Profile Settings',
                icon: 'fas fa-user-cog',
                hasSubmenu: true,
                submenu: [
                    { id: 'personal-info', label: 'Personal Information' },
                    { id: 'account-settings', label: 'Account Settings' },
                    { id: 'preferences', label: 'Preferences' }
                ]
            }
        ]
    };

    // Check if menu item should be disabled based on KYC status
    const isMenuItemDisabled = (menuItem) => {
        // Only apply restrictions for vendor role
        if (userRole !== 'vendor') return false;
        
        // If KYC status is 0 (completed), no restrictions
        if (kycStatus === 0) return false;
        console.log("kycStatus:_________",kycStatus)
        // ALWAYS ALLOW access to Settings menu and its submenus
        if (menuItem.id === 'settings') return false;
        
        // If KYC status is 1 or 2, check if menu item requires KYC
        return menuItem.requiresKyc === true;
    };

    // Check if submenu item should be disabled
    const isSubmenuItemDisabled = (subItem) => {
        // Only apply restrictions for vendor role
        if (userRole !== 'vendor') return false;
        
        // If KYC status is 0 (completed), no restrictions
        if (kycStatus === 0) return false;
        
        // ALWAYS ALLOW access to these specific components
        const alwaysAllowedComponents = ['KYCSetup', 'PersonalDetails', 'CompanyInfo'];
        if (alwaysAllowedComponents.includes(subItem.component)) {
            return false;
        }
        
        // If KYC status is 1 or 2, check if submenu item requires KYC
        return subItem.requiresKyc === true;
    };

    // Show toast message for disabled items
    const showKycToast = () => {
        if (kycStatus === 2) {
            toast.warning('Please complete KYC setup first to access this feature', {
                position: "top-right",
                autoClose: 4000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        } else if (kycStatus === 1) {
            toast.warning('Please complete your profile update first to access this feature', {
                position: "top-right",
                autoClose: 4000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        }
    };

    const handleMenuClick = (menuId, componentName = null, e) => {
        e.preventDefault();

        const menuItem = menuItems.find(item => item.id === menuId);
        
        // Check if menu item is disabled
        if (menuItem && isMenuItemDisabled(menuItem)) {
            showKycToast();
            return;
        }

        if (menuItem && menuItem.hasSubmenu) {
            setActiveSubmenus(prev => ({
                ...prev,
                [menuId]: !prev[menuId]
            }));
            return;
        }

        const componentToLoad = componentName || (menuItem ? menuItem.component : null);

        if (onMenuClick) {
            onMenuClick(menuId, componentToLoad);
        }
    };

    const handleSubmenuItemClick = (subItem, e) => {
        e.preventDefault();
        e.stopPropagation();
        
        // Check if submenu item is disabled
        if (isSubmenuItemDisabled(subItem)) {
            showKycToast();
            return;
        }
        
        if (onMenuClick) {
            onMenuClick(subItem.id, subItem.component);
        }
    };

    const menuItems = allMenuItems[userRole] || [];

    // Add disabled class to menu items that are restricted
    const getMenuItemClass = (menuItem) => {
        let className = '';
        if (menuItem.hasSubmenu) {
            className += 'has-submenu ';
        }
        if (currentPage === menuItem.id) {
            className += 'active ';
        }
        if (isMenuItemDisabled(menuItem)) {
            className += 'kyc-disabled ';
        }
        return className.trim();
    };

    // Add disabled class to submenu items
    const getSubmenuItemClass = (subItem) => {
        let className = '';
        if (currentPage === subItem.id) {
            className += 'active ';
        }
        if (isSubmenuItemDisabled(subItem)) {
            className += 'kyc-disabled ';
        }
        return className.trim();
    };

    return (
        <>
            <div
                className={`mobile-overlay ${sidebarActive ? 'active' : ''}`}
                onClick={() => {
                    if (onMobileClose) {
                        onMobileClose();
                    } else {
                        onSidebarToggle(false);
                    }
                }}
            ></div>

            <div
                className={`sidebar ${sidebarActive ? 'active' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}
                aria-label="Sidebar Navigation"
            >
                <div className="sidebar-header" style={{ textAlign: "left" }}>
                    <div className="sidebar-logo">
                        <a href="/" onClick={(e) => {
                            e.preventDefault();
                            navigate('/');
                        }}>
                            <img
                                src={eventdiaLogoWhite}
                                alt="eventdia Logo"
                            />
                        </a>
                    </div>
                    <button
                        className="toggle-sidebar"
                        aria-label="Toggle Sidebar"
                        onClick={() => {
                            if (window.innerWidth <= 992) {
                                onSidebarToggle(false);
                            } else {
                                // Handle desktop toggle if needed
                            }
                        }}
                    >
                        <i className={`fas ${sidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
                    </button>
                </div>
                
                {/* Show KYC status message for vendor */}
                {userRole === 'vendor' && kycStatus !== 0 && (
                    <div className="kyc-status-message" style={{
                        padding: '10px 15px',
                        margin: '10px',
                        background: kycStatus === 2 ? '#fff3cd' : '#cce5ff',
                        border: kycStatus === 2 ? '1px solid #ffeeba' : '1px solid #b8daff',
                        borderRadius: '5px',
                        color: kycStatus === 2 ? '#856404' : '#004085',
                        fontSize: '13px'
                    }}>
                        <i className={`fas ${kycStatus === 2 ? 'fa-exclamation-triangle' : 'fa-info-circle'}`} style={{ marginRight: '8px' }}></i>
                        {kycStatus === 2 
                            ? 'Please complete KYC setup to access all features. You can access Profile Settings now.' 
                            : 'Please complete your profile update to access all features. You can access Profile Settings now.'}
                    </div>
                )}
                
                <ul className="sidebar-menu">
                    {menuItems.map((menuItem) => (
                        <li key={menuItem.id}>
                            <a
                                href="#"
                                className={getMenuItemClass(menuItem)}
                                data-page={menuItem.id}
                                onClick={(e) => handleMenuClick(menuItem.id, null, e)}
                                tabIndex="0"
                                style={isMenuItemDisabled(menuItem) ? { 
                                    opacity: 0.6, 
                                    cursor: 'not-allowed',
                                    pointerEvents: 'auto' // Keep pointer events to show toast
                                } : {}}
                            >
                                <i className={menuItem.icon}></i>
                                <span>{menuItem.label}</span>
                                {menuItem.hasSubmenu && (
                                    <i
                                        className={`fas fa-chevron-right menu-arrow ${activeSubmenus[menuItem.id] ? 'rotated' : ''}`}
                                    ></i>
                                )}
                            </a>
                            {menuItem.hasSubmenu && (
                                <ul className={`sidebar-submenu ${activeSubmenus[menuItem.id] ? 'active' : ''}`}>
                                    {menuItem.submenu.map((subItem) => (
                                        <li key={subItem.id}>
                                            <a
                                                href="#"
                                                data-page={subItem.id}
                                                onClick={(e) => handleSubmenuItemClick(subItem, e)}
                                                tabIndex="0"
                                                className={getSubmenuItemClass(subItem)}
                                                style={isSubmenuItemDisabled(subItem) ? { 
                                                    opacity: 0.6, 
                                                    cursor: 'not-allowed',
                                                    pointerEvents: 'auto'
                                                } : {}}
                                            >
                                                {subItem.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
};

export default CommonSidebar;