import React, { useState, useEffect } from 'react';
import { getUserProfile } from '../../api/api';
import '../../../src/components/VendorDashboardComponents/CommonCustomCssSidebar.css';

const PersonalDetails = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await getUserProfile();
      setUserData(response.user);
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="pd-loading">Loading...</div>;
  if (error) return <div className="pd-error"><p>{error}</p><button onClick={fetchUserProfile}>Try Again</button></div>;
  if (!userData) return <div className="pd-error">No data found</div>;

  return (
    <div className="personal-details">
      <div className="pd-header">
        <h2>Personal Details</h2>
        {/* <button onClick={fetchUserProfile} className="pd-refresh">Refresh</button> */}
      </div>

      <div className="pd-section">
        <h3>Basic Info</h3>
        <div className="pd-grid">
          <div className="pd-item">
            <label>Name</label>
            <p>{userData.name || '-'}</p>
          </div>
          <div className="pd-item">
            <label>Email</label>
            <p>{userData.email || '-'}</p>
          </div>
          <div className="pd-item">
            <label>Phone</label>
            <p>{userData.phone ? `${userData.country_code || ''} ${userData.phone}` : '-'}</p>
          </div>
          <div className="pd-item">
            <label>Role</label>
            <p className="pd-badge">{userData.role || '-'}</p>
          </div>
          <div className="pd-item">
            <label>Status</label>
            <p className={`pd-badge ${userData.status}`}>{userData.status || '-'}</p>
          </div>
          <div className="pd-item">
            <label>Verified</label>
            <p className={`pd-badge ${userData.isVerified ? 'verified' : 'not-verified'}`}>
              {userData.isVerified ? 'Yes' : 'No'}
            </p>
          </div>
        </div>
      </div>

      <div className="pd-section">
        <h3>Business Info</h3>
        <div className="pd-grid">
          <div className="pd-item">
            <label>Business Name</label>
            <p>{userData.bussness_name || '-'}</p>
          </div>
          <div className="pd-item">
            <label>Name</label>
            <p>{userData.vendor_name || '-'}</p>
          </div>
          <div className="pd-item">
            <label>Business Type</label>
            <p>{userData.business_type || '-'}</p>
          </div>
          <div className="pd-item">
            <label>Experience</label>
            <p>{userData.experience || '-'}</p>
          </div>
          <div className="pd-item full">
            <label>Address</label>
            <p>{userData.bussness_address || '-'}</p>
          </div>
          <div className="pd-item full">
            <label>Website</label>
            <p>
              {userData.bussness_website ? 
                <a href={userData.bussness_website} target="_blank" rel="noopener noreferrer">{userData.bussness_website}</a> 
                : '-'
              }
            </p>
          </div>
          <div className="pd-item full">
            <label>Bio</label>
            <p>{userData.bio || '-'}</p>
          </div>
        </div>
      </div>

      <div className="pd-section">
        <h3>Tax Info</h3>
        <div className="pd-grid">
          <div className="pd-item">
            <label>GST Number</label>
            <p>{userData.gst_number || '-'}</p>
          </div>
        </div>
      </div>

      {userData.vendorProfile && (
        <div className="pd-section">
          <h3>Vendor Profile</h3>
          <div className="pd-grid">
            <div className="pd-item">
              <label>Company Type</label>
              <p>{userData.vendorProfile.company_type || '-'}</p>
            </div>
            <div className="pd-item">
              <label>Website</label>
              <p>
                {userData.vendorProfile.company_website ? 
                  <a href={userData.vendorProfile.company_website} target="_blank" rel="noopener noreferrer">{userData.vendorProfile.company_website}</a> 
                  : '-'
                }
              </p>
            </div>
            <div className="pd-item full">
              <label>Company Bio</label>
              <p>{userData.vendorProfile.company_bio || '-'}</p>
            </div>
            <div className="pd-item full">
              <label>Street Address</label>
              <p>{userData.vendorProfile.street_address || '-'}</p>
            </div>
            <div className="pd-item">
              <label>City</label>
              <p>{userData.vendorProfile.city || '-'}</p>
            </div>
            <div className="pd-item">
              <label>State</label>
              <p>{userData.vendorProfile.state || '-'}</p>
            </div>
            <div className="pd-item">
              <label>ZIP Code</label>
              <p>{userData.vendorProfile.zip_code || '-'}</p>
            </div>
            <div className="pd-item">
              <label>Country</label>
              <p>{userData.vendorProfile.country || '-'}</p>
            </div>
            <div className="pd-item">
              <label>Tax ID</label>
              <p>{userData.vendorProfile.tax_id || '-'}</p>
            </div>
            <div className="pd-item">
              <label>Payout Method</label>
              <p>{userData.vendorProfile.payout_method || '-'}</p>
            </div>
          </div>
        </div>
      )}

      <div className="pd-section">
        <h3>Account Info</h3>
        <div className="pd-grid">
          <div className="pd-item">
            <label>Member Since</label>
            <p>{userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : '-'}</p>
          </div>
          <div className="pd-item">
            <label>Last Updated</label>
            <p>{userData.updatedAt ? new Date(userData.updatedAt).toLocaleDateString() : '-'}</p>
          </div>
          <div className="pd-item">
            <label>User ID</label>
            <p className="pd-id">{userData.id || '-'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalDetails;