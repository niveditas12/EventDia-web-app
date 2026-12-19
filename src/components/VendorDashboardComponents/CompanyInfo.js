import React, { useState, useEffect } from 'react';
import { getUserProfile } from '../../api/api';

const CompanyInfo = () => {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                setLoading(true);
                const response = await getUserProfile();
                setUserData(response.user);
            } catch (err) {
                console.error('Error fetching user profile:', err);
                setError('Failed to load user profile');
            } finally {
                setLoading(false);
            }
        };

        fetchUserProfile();
    }, []);

    if (loading) {
        return (
            <div className="company-table-container">
                <div className="company-table-loading">
                    <div className="loading-spinner-small"></div>
                    {/* <p>Loading company information...</p> */}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="company-table-container">
                <div className="company-table-error">
                    <i className="fas fa-exclamation-triangle error-icon-small"></i>
                    <h3>Error Loading Profile</h3>
                    <p>{error}</p>
                    <button onClick={() => window.location.reload()} className="retry-btn-small">
                        <i className="fas fa-redo"></i> Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!userData) {
        return (
            <div className="company-table-container">
                <div className="no-company-table">
                    <i className="fas fa-building no-company-icon"></i>
                    <h3>No Business Data</h3>
                    <p>No business details found for your profile.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="company-table-container">
            <div className="company-table-header">
                <h1 className="company-table-title">Business Details</h1>
                {/* <div className="header-actions-small">
                    <button onClick={() => window.location.reload()} className="refresh-btn-small">
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button>
                </div> */}
            </div>

            {/* Business Details Table */}
            <div className="company-table-section">
                {/* <h2 className="company-section-title">Business Details</h2> */}
                <div className="company-table-wrapper">
                    <table className="company-info-table">
                        <thead>
                            <tr>
                                <th>Field</th>
                                <th>Value</th>
                                <th>Field</th>
                                <th>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Business Name</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.bussness_name || 'Not provided'}
                                </td>
                                <td className="company-field-name">
                                    <strong>Name</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.vendor_name || 'Not provided'}
                                </td>
                            </tr>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Business Type</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.business_type || 'Not provided'}
                                </td>
                                <td className="company-field-name">
                                    <strong>Experience Since</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.experience || 'Not provided'}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Contact Information Table */}
            <div className="company-table-section">
                <h2 className="company-section-title">Contact Information</h2>
                <div className="company-table-wrapper">
                    <table className="company-info-table">
                        <thead>
                            <tr>
                                <th>Field</th>
                                <th>Value</th>
                                <th>Field</th>
                                <th>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Email</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.email}
                                </td>
                                <td className="company-field-name">
                                    <strong>Phone</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.phone || 'Not provided'}
                                </td>
                            </tr>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Business Website</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.bussness_website || 'Not provided'}
                                </td>
                                <td className="company-field-name">
                                    <strong>GST Number</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.gst_number || 'Not provided'}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Additional Information Table */}
            <div className="company-table-section">
                <h2 className="company-section-title">Additional Information</h2>
                <div className="company-table-wrapper">
                    <table className="company-info-table">
                        <thead>
                            <tr>
                                <th>Field</th>
                                <th>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Business Address</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.bussness_address || 'Not provided'}
                                </td>
                            </tr>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Bio</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.bio || 'Not provided'}
                                </td>
                            </tr>
                            {/* <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Service IDs</strong>
                                </td>
                                <td className="company-field-value">
                                    {userData.service_ids || 'Not provided'}
                                </td>
                            </tr> */}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Account Status Table */}
            <div className="company-table-section">
                <h2 className="company-section-title">Account Status</h2>
                <div className="company-table-wrapper">
                    <table className="company-info-table">
                        <thead>
                            <tr>
                                <th>Field</th>
                                <th>Value</th>
                                <th>Field</th>
                                <th>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Role</strong>
                                </td>
                                <td className="company-field-value">
                                    <span className={`status-badge role-${userData.role}`}>
                                        {userData.role}
                                    </span>
                                </td>
                                <td className="company-field-name">
                                    <strong>Status</strong>
                                </td>
                                <td className="company-field-value">
                                    <span className={`status-badge status-${userData.status}`}>
                                        {userData.status}
                                    </span>
                                </td>
                            </tr>
                            <tr className="company-table-row">
                                <td className="company-field-name">
                                    <strong>Verified</strong>
                                </td>
                                <td className="company-field-value">
                                    <span className={`status-badge verified-${userData.isVerified}`}>
                                        {userData.isVerified ? 'Yes' : 'No'}
                                    </span>
                                </td>
                                <td className="company-field-name">
                                    <strong>Member Since</strong>
                                </td>
                                <td className="company-field-value">
                                    {new Date(userData.createdAt).toLocaleDateString()}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CompanyInfo;