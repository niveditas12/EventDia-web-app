import React, { useState, useEffect } from 'react';
import '../VendorDashboardComponents/VendorMarketplaceGallery.css';
import {
  uploadVendorListingGallery,
  getVendorGallery,
  deleteVendorGalleryImage,
  reuploadVendorGalleryImage,
  updateListingResubmitStatus
} from '../../api/api';

const VendorMarketplaceGallery = () => {
  const [images, setImages] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    maxLimit: 5,
    maxSize: '5MB'
  });
  const [listingInfo, setListingInfo] = useState({
    title: '',// Default from your UI
    slug: ''
  });
const [lightboxOpen, setLightboxOpen] = useState(false);
const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', icon: '' });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [reuploadingId, setReuploadingId] = useState(null);
  const [resubmittingId, setResubmittingId] = useState(null);

  const listingId = ''; // This should come from props/context/route

  useEffect(() => {
    fetchGalleryData();
  }, [listingId]);

  const fetchGalleryData = async () => {
    setLoading(true);
    try {
      const response = await getVendorGallery(listingId);

      if (response.success && response.data) {
        // Map only the fields needed for UI
        const mappedImages = response.data.images.map(img => ({
          id: img.id,
          url: img.image_full_url,
          filename: img.image_name,
          size: formatFileSize(img.file_size),
          status: img.status,
          feedback: img.admin_feedback ? {
            type: img.status === 'rejected' ? 'error' : 'warning',
            message: img.admin_feedback
          } : null
        }));

        setImages(mappedImages);

        // Update stats - only what UI shows
        setStats({
          total: response.data.counts.total,
          approved: response.data.counts.approved,
          pending: response.data.counts.pending + response.data.counts.on_hold, // Combine pending + hold as per UI
          maxLimit: response.data.limits.max_allowed,
          maxSize: '5MB'
        });

        // Set listing title
        if (response.data.listings && response.data.listings.length > 0) {
          setListingInfo({
            title: response.data.listings[0].title,
            slug: response.data.listings[0].slug  // Add this line to store the slug
          });
        }
      }
    } catch (error) {
      console.error('Error fetching gallery:', error);
      showToast('Failed to load gallery', 'fas fa-exclamation-circle', true);
    } finally {
      setLoading(false);
    }
  };
const openLightbox = (index) => {
  setCurrentImageIndex(index);
  setLightboxOpen(true);
};

const closeLightbox = () => {
  setLightboxOpen(false);
};

const goToPrevious = () => {
  setCurrentImageIndex(prev => 
    prev === 0 ? images.length - 1 : prev - 1
  );
};

const goToNext = () => {
  setCurrentImageIndex(prev => 
    prev === images.length - 1 ? 0 : prev + 1
  );
};

// Handle keyboard navigation
useEffect(() => {
  const handleKeyDown = (e) => {
    if (!lightboxOpen) return;
    
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      goToPrevious();
    } else if (e.key === 'ArrowRight') {
      goToNext();
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  return () => document.removeEventListener('keydown', handleKeyDown);
}, [lightboxOpen, images.length]);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const showToast = (msg, iconClass, isError = false) => {
    setToast({ show: true, message: msg, icon: iconClass, isError });
    setTimeout(() => {
      setToast({ show: false, message: '', icon: '', isError: false });
    }, 3000);
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);

    if (stats.total + files.length > stats.maxLimit) {
      showToast(`Cannot upload ${files.length} files. Only ${stats.maxLimit - stats.total} slots remaining`, 'fas fa-exclamation-triangle', true);
      event.target.value = null;
      return;
    }

    const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      showToast(`${oversizedFiles.length} file(s) exceed 5MB limit`, 'fas fa-exclamation-triangle', true);
      event.target.value = null;
      return;
    }

    setSelectedFiles(files);
    showToast(`${files.length} file(s) selected. Click Save to upload.`, 'fas fa-check');
    event.target.value = null;
  };

  const handleSaveUploads = async () => {
    if (selectedFiles.length === 0) {
      showToast('No files selected', 'fas fa-exclamation-circle', true);
      return;
    }

    setIsUploading(true);
    showToast('Uploading...', 'fas fa-spinner fa-spin');

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append('images', file);
      });
      formData.append('listing_id', listingId);

      const response = await uploadVendorListingGallery(formData);

      // Refresh gallery data after successful upload
      await fetchGalleryData();

      setSelectedFiles([]);
      showToast(`${selectedFiles.length} file(s) uploaded successfully!`, 'fas fa-check-circle');

    } catch (error) {
      console.error('Upload error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Upload failed';
      showToast(errorMsg, 'fas fa-exclamation-circle', true);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (imageId) => {
    // Ask for confirmation
    if (!window.confirm('Are you sure you want to delete this image?')) {
      return;
    }

    try {
      showToast('Deleting image...', 'fas fa-spinner fa-spin');

      const response = await deleteVendorGalleryImage(imageId);

      if (response.success) {
        setImages(prev => prev.filter(img => img.id !== imageId));
        setStats(prev => ({
          ...prev,
          total: prev.total - 1
        }));
        showToast('Image deleted successfully', 'fas fa-check-circle');
      } else {
        showToast(response.message || 'Failed to delete image', 'fas fa-exclamation-circle', true);
      }
    } catch (error) {
      console.error('Delete error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to delete image';
      showToast(errorMsg, 'fas fa-exclamation-circle', true);
    }
  };

  // Handle reupload - opens file picker and uploads new image
  const handleReupload = (imageId) => {
    // Create a hidden file input
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/jpeg,image/png,image/webp,image/jpg';
    fileInput.style.display = 'none';

    // Handle file selection
    fileInput.onchange = async (event) => {
      const file = event.target.files[0];
      if (!file) return;

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        showToast('File exceeds 5MB limit', 'fas fa-exclamation-triangle', true);
        return;
      }

      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        showToast('Only JPEG, PNG, and WebP files are allowed', 'fas fa-exclamation-triangle', true);
        return;
      }

      // Set reuploading state
      setReuploadingId(imageId);

      try {
        showToast('Reuploading...', 'fas fa-spinner fa-spin');

        const response = await reuploadVendorGalleryImage(imageId, file);

        if (response.success) {
          showToast('Image reuploaded successfully!', 'fas fa-check-circle');
          await fetchGalleryData(); // Refresh gallery
        } else {
          showToast(response.message || 'Reupload failed', 'fas fa-exclamation-circle', true);
        }
      } catch (error) {
        console.error('Reupload error:', error);
        const errorMsg = error.response?.data?.message || error.message || 'Reupload failed';
        showToast(errorMsg, 'fas fa-exclamation-circle', true);
      } finally {
        setReuploadingId(null);
      }

      // Clean up
      document.body.removeChild(fileInput);
    };

    // Append to body and trigger click
    document.body.appendChild(fileInput);
    fileInput.click();
  };

  // Handle resubmit - only updates status, no image change
  const handleResubmit = async (imageId) => {
    // Ask for confirmation
    if (!window.confirm('Are you sure you want to resubmit this image for review?')) {
      return;
    }

    setResubmittingId(imageId);

    try {
      showToast('Updating status...', 'fas fa-spinner fa-spin');

      // Call API to update status to "user-resubmit"
      const response = await updateListingResubmitStatus(imageId);

      if (response.success) {
        showToast('Image resubmitted successfully!', 'fas fa-check-circle');

        // Refresh gallery to show updated status
        await fetchGalleryData();
      } else {
        showToast(response.message || 'Failed to resubmit image', 'fas fa-exclamation-circle', true);
      }
    } catch (error) {
      console.error('Resubmit error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to resubmit image';
      showToast(errorMsg, 'fas fa-exclamation-circle', true);
    } finally {
      setResubmittingId(null);
    }
  };
  const handleViewPublic = (e) => {
    e.preventDefault();

    // Get the slug from your listing data
    // You already have it in listingInfo or can get it from the API response
    const slug = listingInfo.slug; // or wherever you store it

    if (slug) {
      const publicUrl = `https://eventdia.in/vendor-details/${slug}`;
      window.open(publicUrl, '_blank'); // Opens in new tab
    } else {
      showToast('Listing slug not available', 'fas fa-exclamation-circle', true);
    }
  };
  const clearSelectedFiles = () => {
    setSelectedFiles([]);
    showToast('Selection cleared', 'fas fa-times');
  };

  const getStatusTag = (status) => {
    switch (status) {
      case 'approved':
        return <span className="ven-status-tag ven-status-approved"><i className="fas fa-check-circle"></i> approved</span>;
      case 'pending':
        return <span className="ven-status-tag ven-status-pending"><i className="fas fa-clock"></i> pending</span>;
      case 'hold':
      case 'on_hold':
        return <span className="ven-status-tag ven-status-hold"><i className="fas fa-pause-circle"></i> on hold</span>;
      case 'rejected':
        return <span className="ven-status-tag ven-status-rejected"><i className="fas fa-ban"></i> rejected</span>;
      case 'resubmit':
        return <span className="ven-status-tag ven-status-pending"><i className="fas fa-rotate-right"></i> resubmit</span>;
      case 'user-resubmit':
        return <span className="ven-status-tag ven-status-pending"><i className="fas fa-check-circle"></i> resubmitted</span>;
      default:
        return null;
    }
  };

  const renderActions = (image) => {
    const isReuploading = reuploadingId === image.id;
    const isResubmitting = resubmittingId === image.id;

    switch (image.status) {
      case 'approved':
        return (
          <>
            <button className="ven-btn" disabled><i className="fas fa-check-circle"></i> approved</button>
            <button className="ven-btn" onClick={() => handleDelete(image.id)}><i className="fas fa-trash"></i> delete</button>
          </>
        );
      case 'pending':
        return (
          <>
            <button className="ven-btn" disabled><i className="fas fa-hourglass"></i> pending</button>
            <button
              className="ven-btn"
              onClick={() => handleReupload(image.id)}
              disabled={isReuploading}
            >
              {isReuploading ? <><i className="fas fa-spinner fa-spin"></i> uploading...</> : <><i className="fas fa-pen"></i> reupload</>}
            </button>
            <button className="ven-btn" onClick={() => handleDelete(image.id)}><i className="fas fa-trash"></i> delete</button>
          </>
        );
      case 'hold':
      case 'on_hold':
        return (
          <>
            <button
              className="ven-btn ven-btn-reupload"
              onClick={() => handleReupload(image.id)}
              disabled={isReuploading}
            >
              {isReuploading ? <><i className="fas fa-spinner fa-spin"></i> uploading...</> : <><i className="fas fa-upload"></i> reupload</>}
            </button>
            <button
              className="ven-btn ven-btn-resubmit"
              onClick={() => handleResubmit(image.id)}
              disabled={isResubmitting}
            >
              {isResubmitting ? <><i className="fas fa-spinner fa-spin"></i> submitting...</> : <><i className="fas fa-rotate-right"></i> resubmit</>}
            </button>
            <button className="ven-btn" onClick={() => handleDelete(image.id)}><i className="fas fa-trash"></i> delete</button>
          </>
        );
      case 'rejected':
        return (
          <>
            <button
              className="ven-btn ven-btn-reupload"
              onClick={() => handleReupload(image.id)}
              disabled={isReuploading}
            >
              {isReuploading ? <><i className="fas fa-spinner fa-spin"></i> uploading...</> : <><i className="fas fa-upload"></i> reupload</>}
            </button>
            <button className="ven-btn" onClick={() => handleDelete(image.id)}><i className="fas fa-trash"></i> delete</button>
          </>
        );
      case 'resubmit':
        return (
          <>
            <button
              className="ven-btn ven-btn-resubmit"
              onClick={() => handleResubmit(image.id)}
              disabled={isResubmitting}
            >
              {isResubmitting ? <><i className="fas fa-spinner fa-spin"></i> submitting...</> : <><i className="fas fa-rotate-right"></i> resubmit</>}
            </button>
            <button className="ven-btn" onClick={() => handleDelete(image.id)}><i className="fas fa-trash"></i> delete</button>
          </>
        );
      case 'user-resubmit':
        return (
          <>
            <button className="ven-btn" disabled><i className="fas fa-check-circle"></i> resubmitted</button>
            <button className="ven-btn" onClick={() => handleDelete(image.id)}><i className="fas fa-trash"></i> delete</button>
          </>
        );
      default:
        return null;
    }
  };

  const getFeedbackClass = (type) => {
    return type === 'warning' ? 'ven-admin-feedback ven-warning' : 'ven-admin-feedback ven-error';
  };

  const getFeedbackIcon = (type) => {
    return type === 'warning' ? 'fas fa-flag' : 'fas fa-exclamation-circle';
  };

  if (loading) {
    return (
      <div className="ven-dashboard">
        <div className="ven-loading">
          <i className="fas fa-spinner fa-spin"></i> Loading gallery...
        </div>
      </div>
    );
  }

  return (
    
    <div className="ven-dashboard">
      {toast.show && (
        <div className={`ven-toast ${toast.isError ? 'ven-toast-error' : ''}`}>
          <i className={toast.icon}></i> {toast.message}
        </div>
      )}
  {lightboxOpen && (
      <div className="ven-lightbox-overlay" onClick={closeLightbox}>
        <div className="ven-lightbox-container" onClick={(e) => e.stopPropagation()}>
          <button className="ven-lightbox-close" onClick={closeLightbox}>
            <i className="fas fa-times"></i>
          </button>
          
          {images.length > 0 && (
            <>
              <button 
                className="ven-lightbox-nav ven-lightbox-prev" 
                onClick={goToPrevious}
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              
              <div className="ven-lightbox-image-container">
                <img 
                  src={images[currentImageIndex]?.url} 
                  alt={images[currentImageIndex]?.filename}
                  className="ven-lightbox-image"
                />
              </div>
              
              <button 
                className="ven-lightbox-nav ven-lightbox-next" 
                onClick={goToNext}
              >
                <i className="fas fa-chevron-right"></i>
              </button>
              
              <div className="ven-lightbox-caption">
                <div className="ven-lightbox-filename">
                  {images[currentImageIndex]?.filename}
                </div>
                <div className="ven-lightbox-counter">
                  {currentImageIndex + 1} / {images.length}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    )}
      <div className="ven-section ven-page-header">
        <div className="ven-vendor-title">
          <h1>
            Gallery Manager
          </h1>
          <span className="ven-badge-limit">
            <i className="fas fa-images"></i> Max {stats.maxLimit} images allowed · {stats.maxSize} each
          </span>
        </div>
        {/* <div className="ven-business-meta">
          <span><i className="fas fa-store"></i> {listingInfo.title}</span>
          <span><i className="fas fa-file-signature"></i> Business Detail Page</span>
        </div> */}
      </div>

      <div className="ven-stats-grid ven-section">
        <div className="ven-stat-card">
          <div className="ven-stat-icon"><i className="fas fa-camera"></i></div>
          <div className="ven-stat-content">
            <h4>Total uploads</h4>
            <div className="ven-value">{stats.total} <small>/{stats.maxLimit}</small></div>
          </div>
        </div>
        <div className="ven-stat-card">
          <div className="ven-stat-icon"><i className="fas fa-check-circle" style={{ color: '#1a8042' }}></i></div>
          <div className="ven-stat-content">
            <h4>Approved</h4>
            <div className="ven-value">{stats.approved} <small>public</small></div>
          </div>
        </div>
        <div className="ven-stat-card">
          <div className="ven-stat-icon">
            <i className="fas fa-hourglass-half" style={{ color: '#d18e1a' }}></i>
          </div>
          <div className="ven-stat-content">
            <h4>Pending / hold</h4>
            <div className="ven-value">{stats.pending}</div>
          </div>
        </div>
      </div>

      {/* UPLOAD CARD */}
      <div className="ven-upload-card">
        <div className="ven-upload-info">
          <div className="ven-icon"><i className="fas fa-cloud-upload-alt"></i></div>
          <div className="ven-upload-text">
            <h3>Add new photos</h3>
            <p><i className="fas fa-check-circle"></i> JPEG, PNG, WebP · 5MB max</p>
          </div>
        </div>

        <div className="ven-upload-right">
          <div className="ven-file-picker">
            <span id="ven-counterDisplay">{stats.total}/{stats.maxLimit} used</span>

            <button
              className="ven-choose-files-btn"
              onClick={() => document.getElementById('ven-gallery-upload').click()}
              disabled={stats.total >= stats.maxLimit || isUploading}
            >
              <i className="fas fa-plus-circle"></i> choose files
            </button>

            <input
              type="file"
              id="ven-gallery-upload"
              multiple
              accept="image/*"
              disabled={stats.total >= stats.maxLimit || isUploading}
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>

          {selectedFiles.length > 0 && (
            <div className="ven-selected-files">
              <div className="ven-selected-files-header">
                <span><i className="fas fa-check-circle" style={{ color: '#2b6ef0' }}></i> {selectedFiles.length} file(s) selected</span>
                <div className="ven-selected-actions">
                  <button
                    className="ven-btn ven-btn-clear"
                    onClick={clearSelectedFiles}
                    disabled={isUploading}
                  >
                    <i className="fas fa-times"></i> clear
                  </button>
                  <button
                    className="ven-btn ven-btn-save"
                    onClick={handleSaveUploads}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> uploading...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save"></i> save {selectedFiles.length} file(s)
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="ven-selected-files-list">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="ven-selected-file-item">
                    <i className="fas fa-file-image"></i>
                    <span className="ven-file-name">{file.name}</span>
                    <span className="ven-file-size">({(file.size / (1024 * 1024)).toFixed(1)} MB)</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stats.total >= stats.maxLimit && (
            <div className="ven-hint">
              <i className="fas fa-info-circle"></i>
              Maximum {stats.maxLimit} images reached — delete one to upload more
            </div>
          )}
        </div>
      </div>

      <div className="ven-section">
        <div className="ven-gallery-header">
          <h2><i className="fas fa-th"></i> Your Gallery</h2>
          <a href="#" className="ven-public-link-btn" onClick={handleViewPublic}>
            <i className="fas fa-eye"></i> View Public Page <i className="fas fa-arrow-up-right-from-square"></i>
          </a>
        </div>

        <div className="ven-image-grid" id="ven-galleryGrid">
         {images.length > 0 ? (
  images.map((image, index) => (
    <div key={image.id} className="ven-media-card">
      <div className="ven-thumb">
        <img 
          src={image.url} 
          alt={image.filename} 
          loading="lazy"
          onClick={() => openLightbox(index)}
          style={{ cursor: 'pointer' }}
        />
        {getStatusTag(image.status)}
        {image.status === 'approved' && (
          <a href="#" className="ven-view-link" onClick={handleViewPublic}>
            <i className="fas fa-eye"></i> visible <i className="fas fa-external-link-alt"></i>
          </a>
        )}
      </div>
                <div className="ven-card-content">
                  <div className="ven-file-details">
                    <span><i className="fas fa-file-image"></i> {image.filename}</span>
                    <span>{image.size}</span>
                  </div>
                  <div className="ven-actions">
                    {renderActions(image)}
                  </div>
                  {image.feedback && (
                    <div className={getFeedbackClass(image.feedback.type)}>
                      <i className={getFeedbackIcon(image.feedback.type)}></i> {image.feedback.message}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="ven-no-images">
              <i className="fas fa-images"></i>
              <p>No images uploaded yet. Click "choose files" to get started.</p>
            </div>
          )}
        </div>

        <div className="ven-legend-box">
          <i className="fas fa-list-ul" style={{ color: '#2b6ef0' }}></i>
          <span>
            <strong>Legend:</strong> approved (public) · pending · on hold · resubmit (click to resubmit) · rejected (reupload) · admin comments
          </span>
        </div>
      </div>
    </div>
  );
};

export default VendorMarketplaceGallery;