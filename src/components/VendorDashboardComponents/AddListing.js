import React, { useEffect, useState } from 'react';
import { addVendorListing, getAllCategories, getLocations, updateVendorListing } from '../../api/api';

const AddListing = ({ 
    onClose, 
    onSubmit, 
    onSuccess,
    listingData = null,
    isEditMode = false,
    onEdit // Add this prop for edit button click
}) => {
    const [formData, setFormData] = useState({
        category_id: '',
        sub_category_id: '',
        location_id: '',
        features: '',
        title: '',
        short_description: '',
        description: '',
        capacity: '',
        business_hours: '',
        contact_number: '',
        business_email: '',
        starting_price: 0,
        feature_image: null,
        existing_feature_image: null
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [locations, setLocations] = useState([]);

    // Populate form data if in edit mode
    useEffect(() => {
        if (isEditMode && listingData) {
            setFormData({
                category_id: listingData.category_id || '',
                sub_category_id: listingData.sub_category_id || '',
                location_id: listingData.location_id || '',
                features: listingData.features || '',
                title: listingData.title || '',
                short_description: listingData.short_description || '',
                description: listingData.description || '',
                capacity: listingData.capacity || '',
                business_hours: listingData.business_hours || '',
                contact_number: listingData.contact_number || '',
                business_email: listingData.business_email || '',
                starting_price: listingData.starting_price || 0,
                feature_image: null,
                existing_feature_image: listingData.feature_image || null
            });
        }
    }, [isEditMode, listingData]);

    useEffect(() => {
        fetchCategories();
        fetchLocations();
    }, []);

    // Fetch subcategories when category changes in edit mode
    useEffect(() => {
        if (formData.category_id && categories.length > 0) {
            const selectedCategory = categories.find(
                cat => String(cat.id) === String(formData.category_id)
            );
            setSubCategories(selectedCategory?.subcategories || []);
        }
    }, [formData.category_id, categories]);

    const fetchLocations = async () => {
        try {
            const res = await getLocations();
            if (res.success && res.data?.items) {
                setLocations(res.data.items);
            }
        } catch (err) {
            console.error("Location fetch error", err);
        }
    };

    const handleCategoryChange = (e) => {
        const categoryId = e.target.value;

        const selectedCategory = categories.find(
            cat => String(cat.id) === String(categoryId)
        );

        setFormData(prev => ({
            ...prev,
            category_id: categoryId,
            sub_category_id: ''
        }));

        setSubCategories(selectedCategory?.subcategories || []);
    };

    const fetchCategories = async () => {
        try {
            const res = await getAllCategories();
            if (res.success && res.data?.items) {
                setCategories(res.data.items);
            }
        } catch (err) {
            console.error("Category fetch error", err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({
            ...prev,
            feature_image: e.target.files[0]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Create FormData for file upload
            const submitData = new FormData();

            // Append all fields to FormData
            submitData.append('features', formData.features || '');
            submitData.append('category_id', formData.category_id);
            submitData.append('location_id', formData.location_id);
            submitData.append('title', formData.title);
            submitData.append('short_description', formData.short_description || '');
            submitData.append('description', formData.description || '');
            submitData.append('capacity', formData.capacity || '');
            submitData.append('business_hours', formData.business_hours || '');
            submitData.append('contact_number', formData.contact_number || '');
            submitData.append('business_email', formData.business_email || '');
            submitData.append('starting_price', formData.starting_price);
            
            if (formData.sub_category_id) {
                submitData.append('sub_category_id', formData.sub_category_id);
            }

            // Append file if new file is selected
            if (formData.feature_image) {
                submitData.append('feature_image', formData.feature_image);
            }

            let response;
            
            if (isEditMode && listingData?.id) {
                // Update existing listing
                response = await updateVendorListing(listingData.id, submitData);
            } else {
                // Add new listing
                response = await addVendorListing(submitData);
            }

            if (response.success) {
                // Show success message
                alert(isEditMode ? 'Listing updated successfully!' : 'Listing added successfully!');

                // Call onSuccess callback if provided
                if (onSuccess) {
                    onSuccess(response.data);
                }

                // Call onSubmit callback
                onSubmit(formData);

                // Close the modal
                onClose();
            } else {
                setError(response.message || `Failed to ${isEditMode ? 'update' : 'add'} listing`);
            }
        } catch (err) {
            console.error(`Error ${isEditMode ? 'updating' : 'adding'} listing:`, err);
            setError(
                err.response?.data?.message ||
                err.message ||
                `Failed to ${isEditMode ? 'update' : 'add'} listing. Please try again.`
            );
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        if (isEditMode && listingData) {
            // Reset to original data in edit mode
            setFormData({
                category_id: listingData.category_id || '',
                sub_category_id: listingData.sub_category_id || '',
                location_id: listingData.location_id || '',
                features: listingData.features || '',
                title: listingData.title || '',
                short_description: listingData.short_description || '',
                description: listingData.description || '',
                capacity: listingData.capacity || '',
                business_hours: listingData.business_hours || '',
                contact_number: listingData.contact_number || '',
                business_email: listingData.business_email || '',
                starting_price: listingData.starting_price || 0,
                feature_image: null,
                existing_feature_image: listingData.feature_image || null
            });
        } else {
            // Reset to empty in add mode
            setFormData({
                category_id: '',
                sub_category_id: '',
                location_id: '',
                features: '',
                title: '',
                short_description: '',
                description: '',
                capacity: '',
                business_hours: '',
                contact_number: '',
                business_email: '',
                starting_price: 0,
                feature_image: null,
                existing_feature_image: null
            });
        }
        setError('');
    };

    // Handle edit button click
    const handleEditClick = () => {
        if (onEdit && listingData) {
            onEdit(listingData);
        }
    };

    return (
        <div className="marketplace-modal-overlay">
            <div className="marketplace-modal-content">
                <div className="marketplace-modal-header">
                    <h2>{isEditMode ? 'Edit Listing' : 'Add New Listing'}</h2>
                    <button className="marketplace-close-btn" onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {error && (
                    <div className="marketplace-error-message">
                        <i className="fas fa-exclamation-circle"></i> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="marketplace-add-listing-form">
                    <div className="marketplace-form-grid">
                        {/* Title */}
                        <div className="marketplace-form-group">
                            <label>Title <span className="marketplace-required">*</span></label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter listing title"
                                required
                            />
                        </div>
                        
                        {/* Features */}
                        <div className="marketplace-form-group">
                            <label>Features</label>
                            <input
                                type="text"
                                name="features"
                                value={formData.features}
                                onChange={handleChange}
                                placeholder="Enter features"
                            />
                        </div>

                        {/* Category */}
                        <div className="marketplace-form-group">
                            <label>
                                Category <span className="marketplace-required">*</span>
                            </label>
                            <select
                                name="category_id"
                                value={formData.category_id}
                                onChange={handleCategoryChange}
                                required
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.title}
                                    </option>
                                ))}
                            </select>
                            
                            {/* Sub Category */}
                            {subCategories.length > 0 && (
                                <div className="marketplace-form-group" style={{ marginTop: '10px' }}>
                                    <label>Sub Category</label>
                                    <select
                                        name="sub_category_id"
                                        value={formData.sub_category_id}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Sub Category</option>
                                        {subCategories.map(sub => (
                                            <option key={sub.id} value={sub.id}>
                                                {sub.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        {/* Location */}
                        <div className="marketplace-form-group">
                            <label>Location <span className="marketplace-required">*</span></label>
                            <select
                                name="location_id"
                                value={formData.location_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Location</option>
                                {locations.map(loc => (
                                    <option key={loc.id} value={loc.id}>
                                        {loc.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Short Description */}
                        <div className="marketplace-form-group">
                            <label>Short Description</label>
                            <textarea
                                name="short_description"
                                value={formData.short_description}
                                onChange={handleChange}
                                placeholder="Enter short description"
                                rows="2"
                            />
                        </div>

                        {/* Description */}
                        <div className="marketplace-form-group marketplace-full-width">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Enter full description"
                                rows="4"
                            />
                        </div>

                        {/* Capacity */}
                        <div className="marketplace-form-group">
                            <label>Capacity</label>
                            <input
                                type="text"
                                name="capacity"
                                value={formData.capacity}
                                onChange={handleChange}
                                placeholder="Enter capacity"
                            />
                        </div>

                        {/* Business Hours */}
                        <div className="marketplace-form-group">
                            <label>Business Hours</label>
                            <input
                                type="text"
                                name="business_hours"
                                value={formData.business_hours}
                                onChange={handleChange}
                                placeholder="e.g., Mon-Fri 9AM-6PM"
                            />
                        </div>

                        {/* Contact Number */}
                        <div className="marketplace-form-group">
                            <label>Contact Number</label>
                            <input
                                type="tel"
                                name="contact_number"
                                value={formData.contact_number}
                                onChange={handleChange}
                                placeholder="Enter contact number"
                            />
                        </div>

                        {/* Business Email */}
                        <div className="marketplace-form-group">
                            <label>Business Email</label>
                            <input
                                type="email"
                                name="business_email"
                                value={formData.business_email}
                                onChange={handleChange}
                                placeholder="Enter business email"
                            />
                        </div>

                        {/* Starting Price */}
                        <div className="marketplace-form-group">
                            <label>Starting Price (₹)</label>
                            <input
                                type="number"
                                name="starting_price"
                                value={formData.starting_price}
                                onChange={handleChange}
                                placeholder="Enter starting price"
                                min="0"
                                step="0.01"
                            />
                        </div>

                     

                        {/* Feature Image */}
                        <div className="marketplace-form-group marketplace-full-width">
                            <label>Feature Image</label>
                            
                            {/* Show existing image in edit mode */}
                            {isEditMode && formData.existing_feature_image && (
                                <div className="marketplace-existing-image">
                                    <img 
                                        src={formData.existing_feature_image} 
                                        alt="Current feature" 
                                        style={{
                                            maxWidth: '200px',
                                            maxHeight: '150px',
                                            marginBottom: '10px',
                                            borderRadius: '4px'
                                        }}
                                    />
                                    <p style={{ fontSize: '12px', color: '#666' }}>
                                        Current image (upload new one to replace)
                                    </p>
                                </div>
                            )}
                            
                            <input
                                type="file"
                                name="feature_image"
                                onChange={handleFileChange}
                                accept="image/*"
                            />
                            {formData.feature_image && (
                                <div className="marketplace-file-name">
                                    New file selected: {formData.feature_image.name}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* EDIT BUTTON - Yeh wapas add kiya */}
                    {!isEditMode && (
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'flex-end', 
                            marginBottom: '15px',
                            padding: '10px',
                            borderTop: '1px solid #eee',
                            borderBottom: '1px solid #eee'
                        }}>
                            <button
                                type="button"
                                className="marketplace-edit-btn"
                                onClick={handleEditClick}
                                style={{
                                    backgroundColor: '#4CAF50',
                                    color: 'white',
                                    padding: '10px 20px',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    transition: 'background-color 0.3s'
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#4CAF50'}
                            >
                                <i className="fas fa-edit"></i> Edit Listing
                            </button>
                        </div>
                    )}

                    <div className="marketplace-form-actions">
                        <button
                            type="button"
                            className="marketplace-reset-btn"
                            onClick={handleReset}
                            disabled={loading}
                        >
                            <i className="fas fa-undo"></i> Reset
                        </button>
                        <button
                            type="button"
                            className="marketplace-cancel-btn"
                            onClick={onClose}
                            disabled={loading}
                        >
                            <i className="fas fa-times"></i> Cancel
                        </button>
                        <button
                            type="submit"
                            className={`marketplace-submit-btn ${loading ? 'loading' : ''}`}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i> 
                                    {isEditMode ? ' Updating...' : ' Adding...'}
                                </>
                            ) : (
                                <>
                                    <i className={`fas fa-${isEditMode ? 'save' : 'plus'}`}></i> 
                                    {isEditMode ? ' Update Listing' : ' Add Listing'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddListing;