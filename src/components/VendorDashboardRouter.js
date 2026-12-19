import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../containers/Dashboards/DashboardLayout';
import MyProfileWrapper from './VendorDashboardComponents/MyProfileWrapper';
import KYCSetupWrapper from './VendorDashboardComponents/KYCSetupWrapper';
import VendorDashboard from '../containers/Dashboards/VendorDashboard';

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

const VendorDashboardRouter = () => {
    const [currentComponent, setCurrentComponent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const checkUserStatus = () => {
            try {
                // Get data from localStorage
                const kycStatus = parseInt(localStorage.getItem('kycStatus'));
                const userData = JSON.parse(localStorage.getItem('userData'));
                const token = localStorage.getItem('token');

                console.log('Checking vendor status:', { kycStatus, userData, token });

                // Check if user is logged in
                if (!token || !userData) {
                    console.log('No token or user data, redirecting to login');
                    navigate('/login');
                    return;
                }

                if (userData.role !== 'vendor') {
                    console.log('User is not vendor, redirecting to appropriate dashboard');
                    if (userData.role === 'event_manager') {
                        navigate('/event-manager-dashboard');
                    } else {
                        navigate('/customer-dashboard');
                    }
                    return;
                }

                // kyc_status_form: 2 → KYC page
                // kyc_status_form: 1 → Edit Profile page
                // kyc_status_form: 0 → Vendor Dashboard
                
                if (kycStatus === 2) {
                    console.log('Showing KYC Setup component');
                    setCurrentComponent('kyc');
                    setCurrentPage('kyc-setup');
                } else if (kycStatus === 1) {
                    console.log('Showing MyProfile component');
                    setCurrentComponent('editprofile');
                    setCurrentPage('my-profile');
                } else {
                    console.log('Showing Vendor Dashboard component');
                    setCurrentComponent('dashboard');
                    setCurrentPage('dashboard');
                }
            } catch (error) {
                console.error('Error checking user status:', error);
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };

        checkUserStatus();
    }, [navigate]);

    // Handle menu click from sidebar
    const handleMenuClick = (menuId, componentName) => {
        console.log('Menu clicked:', menuId, componentName);
        setCurrentPage(menuId);
        
        // If it's a component that needs to be rendered, update currentComponent
        if (componentName === 'KYCSetup') {
            setCurrentComponent('kyc');
        } else if (componentName === 'PersonalDetails' || componentName === 'CompanyInfo') {
            setCurrentComponent('editprofile');
        }
    };

    // Render the appropriate component based on currentComponent
    const renderComponent = () => {
        switch (currentComponent) {
            case 'kyc':
                return <KYCSetupWrapper />;
            case 'editprofile':
                return <MyProfileWrapper />;
            case 'dashboard':
            default:
                return <VendorDashboard />;
        }
    };

    // Show loading spinner while checking
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                flexDirection: 'column',
                gap: '20px',
                backgroundColor: '#f8f9fa'
            }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '3px solid #f3f3f3',
                    borderTop: '3px solid #351450',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <p style={{ color: '#666', fontSize: '16px' }}>Loading your dashboard...</p>
            </div>
        );
    }

    // Wrap the component with DashboardLayout to show sidebar
    return (
        <DashboardLayout 
            userRole="vendor" 
            dashboardTitle={
                currentComponent === 'kyc' ? 'KYC Setup' : 
                currentComponent === 'editprofile' ? 'My Profile' : 
                'Vendor Dashboard'
            }
            currentPage={currentPage}
            onMenuClick={handleMenuClick}
        >
            {renderComponent()}
        </DashboardLayout>
    );
};

export default VendorDashboardRouter;