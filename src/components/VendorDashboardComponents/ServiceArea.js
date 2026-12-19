import React, { useState, useEffect } from 'react';
import {
    getServicesCategoryDetails,
    createListingPackage,
    getListingPackages,
    updateListingPackage,
    deleteListingPackage  // Add this import
} from '../../api/api';
import toast, { Toaster } from 'react-hot-toast';

// Delete Confirmation Modal Component
const DeleteConfirmationModal = ({
    showDeleteModal,
    handleCloseDeleteModal,
    handleConfirmDelete,
    isDeleting,
    packageName
}) => {
    if (!showDeleteModal) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1100
        }} onClick={handleCloseDeleteModal}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '24px',
                maxWidth: '400px',
                width: '90%'
            }} onClick={e => e.stopPropagation()}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px'
                }}>
                    <h2 style={{ color: '#573276', margin: 0 }}>
                        Confirm Delete
                    </h2>
                    <button
                        onClick={handleCloseDeleteModal}
                        style={{
                            background: 'none',
                            border: 'none',
                            fontSize: '24px',
                            cursor: 'pointer',
                            color: '#666'
                        }}
                        disabled={isDeleting}
                    >
                        ×
                    </button>
                </div>

                <div style={{ marginBottom: '24px', textAlign: 'center' }}>
                    <i className="fas fa-exclamation-triangle" style={{
                        fontSize: '48px',
                        color: '#ff4444',
                        marginBottom: '16px',
                        display: 'block'
                    }}></i>
                    <p style={{ fontSize: '16px', color: '#333', marginBottom: '8px' }}>
                        Are you sure you want to delete this package?
                    </p>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#573276' }}>
                        "{packageName}"
                    </p>
                    <p style={{ fontSize: '14px', color: '#666', marginTop: '16px' }}>
                        This action cannot be undone.
                    </p>
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '10px'
                }}>
                    <button
                        onClick={handleCloseDeleteModal}
                        style={{
                            padding: '10px 20px',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            background: 'white',
                            cursor: isDeleting ? 'not-allowed' : 'pointer',
                            opacity: isDeleting ? 0.5 : 1
                        }}
                        disabled={isDeleting}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirmDelete}
                        disabled={isDeleting}
                        style={{
                            padding: '10px 24px',
                            backgroundColor: '#ff4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: isDeleting ? 'not-allowed' : 'pointer',
                            opacity: isDeleting ? 0.7 : 1,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        {isDeleting ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i> Deleting...
                            </>
                        ) : (
                            'Yes, Delete'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Package Modal Component (unchanged from previous implementation)
const PackageModal = ({
    showModal,
    handleCloseModal,
    modalPackages,
    updateModalPackage,
    updateModalFeature,
    deleteModalFeature,
    addModalFeature,
    addModalPackage,
    removeModalPackage,
    handleSavePackages,
    isSaving,
    isEditMode = false,
    editingPackageId = null
}) => {
    if (!showModal) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }} onClick={handleCloseModal}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '24px',
                maxWidth: '900px',
                width: '95%',
                maxHeight: '90vh',
                overflowY: 'auto',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
            }} onClick={e => e.stopPropagation()}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px'
                }}>
                    <h2 style={{ color: '#573276', margin: 0 }}>
                        {isEditMode ? 'Edit Package' : `Add New Packages (${modalPackages.length}/3)`}
                    </h2>
                    <button
                        onClick={handleCloseModal}
                        style={{
                            background: 'none',
                            border: 'none',
                            fontSize: '24px',
                            cursor: 'pointer',
                            color: '#666'
                        }}
                    >
                        ×
                    </button>
                </div>

                {/* Render all packages in modal */}
                {modalPackages.map((pkg, packageIndex) => (
                    <div key={pkg.id} className="s-package-details-card" style={{
                        marginBottom: packageIndex < modalPackages.length - 1 ? '20px' : 0,
                        border: '1px solid #e0e0e0',
                        borderRadius: '8px',
                        padding: '15px',
                        position: 'relative'
                    }}>
                        {/* Package Header with Delete Button */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '10px'
                        }}>
                            <h3 className="s-package-title" style={{ margin: 0 }}>
                                {isEditMode ? 'Edit Package' : `Package ${packageIndex + 1}`}
                                {isEditMode && pkg.originalId && (
                                    <span style={{
                                        fontSize: '12px',
                                        backgroundColor: '#e0e0e0',
                                        padding: '2px 8px',
                                        borderRadius: '12px',
                                        marginLeft: '10px'
                                    }}>
                                        ID: {pkg.originalId}
                                    </span>
                                )}
                            </h3>
                            {!isEditMode && modalPackages.length > 1 && (
                                <button
                                    onClick={() => removeModalPackage(packageIndex)}
                                    style={{
                                        background: '#ff4444',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        padding: '4px 8px',
                                        cursor: 'pointer',
                                        fontSize: '12px'
                                    }}
                                    disabled={isSaving}
                                >
                                    Delete Package
                                </button>
                            )}
                        </div>

                        {/* Package Form Fields */}
                        <div className="s-package-form-grid">
                            <div className="s-form-group">
                                <label>Package Name</label>
                                <input
                                    type="text"
                                    placeholder="Wedding Venue"
                                    value={pkg.packageName}
                                    onChange={(e) => updateModalPackage(packageIndex, 'packageName', e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #ddd',
                                        borderRadius: '8px'
                                    }}
                                    disabled={isSaving}
                                />
                            </div>

                            <div className="s-form-row" style={{ display: 'flex', gap: '15px' }}>
                                <div className="s-form-group" style={{ flex: 1 }}>
                                    <label>Price (₹)</label>
                                    <input
                                        type="number"
                                        placeholder="150000"
                                        value={pkg.price}
                                        onChange={(e) => updateModalPackage(packageIndex, 'price', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #ddd',
                                            borderRadius: '8px'
                                        }}
                                        disabled={isSaving}
                                    />
                                </div>

                                <div className="s-form-group" style={{ flex: 1 }}>
                                    <label>Price Label</label>
                                    <input
                                        type="text"
                                        value="Onwards"
                                        readOnly
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #ddd',
                                            borderRadius: '8px',
                                            backgroundColor: '#f5f5f5',
                                            cursor: 'not-allowed',
                                            color: '#666'
                                        }}
                                        disabled={isSaving}
                                    />
                                </div>
                            </div>

                            <div className="s-form-group">
                                <label>Package Type</label>
                                <select
                                    value={pkg.packageType}
                                    onChange={(e) => updateModalPackage(packageIndex, 'packageType', e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #ddd',
                                        borderRadius: '8px'
                                    }}
                                    disabled={isSaving}
                                >
                                    <option>Essential</option>
                                    <option>Premium</option>
                                    <option>Luxury</option>
                                </select>
                            </div>
                        </div>

                        {/* Features Section */}
                        <div className="s-feature-section" style={{ marginTop: '20px' }}>
                            <label>Features / Inclusions (Max 5)</label>

                            {pkg.features.map((feature, featureIndex) => (
                                <div className="s-feature-item" key={featureIndex} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginTop: '10px',
                                    gap: '10px'
                                }}>
                                    <input
                                        type="text"
                                        value={feature}
                                        onChange={(e) => updateModalFeature(packageIndex, featureIndex, e.target.value)}
                                        placeholder={`Feature ${featureIndex + 1}`}
                                        style={{
                                            flex: 1,
                                            padding: '10px',
                                            border: '1px solid #ddd',
                                            borderRadius: '8px'
                                        }}
                                        disabled={isSaving}
                                    />
                                    <span
                                        onClick={() => !isSaving && deleteModalFeature(packageIndex, featureIndex)}
                                        style={{
                                            cursor: isSaving ? 'not-allowed' : 'pointer',
                                            color: '#ff4444',
                                            fontSize: '18px',
                                            opacity: isSaving ? 0.5 : 1
                                        }}
                                    >
                                        🗑
                                    </span>
                                </div>
                            ))}

                            {pkg.features.length < 5 && (
                                <button
                                    className="s-add-feature-btn"
                                    onClick={() => addModalFeature(packageIndex)}
                                    style={{
                                        marginTop: '15px',
                                        width: '100%',
                                        border: '1px dashed #7c3aed',
                                        background: 'transparent',
                                        color: '#7c3aed',
                                        padding: '10px',
                                        borderRadius: '8px',
                                        cursor: isSaving ? 'not-allowed' : 'pointer',
                                        fontSize: '14px',
                                        opacity: isSaving ? 0.5 : 1
                                    }}
                                    disabled={isSaving}
                                >
                                    + Add Feature ({pkg.features.length}/5)
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {/* Add Another Package Button - Only for create mode */}
                {!isEditMode && modalPackages.length < 3 && (
                    <button
                        onClick={addModalPackage}
                        style={{
                            marginTop: '20px',
                            padding: '12px',
                            backgroundColor: 'transparent',
                            color: '#28a745',
                            border: '2px dashed #28a745',
                            borderRadius: '8px',
                            cursor: isSaving ? 'not-allowed' : 'pointer',
                            width: '100%',
                            fontSize: '14px',
                            fontWeight: '500',
                            opacity: isSaving ? 0.5 : 1
                        }}
                        disabled={isSaving}
                    >
                        + Add Another Package ({modalPackages.length}/3)
                    </button>
                )}

                {/* Modal Actions */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    marginTop: '24px'
                }}>
                    <button
                        onClick={handleCloseModal}
                        style={{
                            padding: '10px 20px',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            background: 'white',
                            cursor: 'pointer'
                        }}
                        disabled={isSaving}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSavePackages}
                        disabled={isSaving}
                        style={{
                            padding: '10px 24px',
                            backgroundColor: '#573276',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: isSaving ? 'not-allowed' : 'pointer',
                            opacity: isSaving ? 0.7 : 1,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        {isSaving ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i>
                                {isEditMode ? 'Updating...' : 'Saving...'}
                            </>
                        ) : (
                            isEditMode ? 'Update Package' : 'Save All Packages'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ServiceArea = () => {
    const [serviceData, setServiceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [packagesLoading, setPackagesLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [fetchedPackages, setFetchedPackages] = useState([]);
    const [showModal, setShowModal] = useState(false);

    // State for edit mode
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingPackageId, setEditingPackageId] = useState(null);

    // State for delete modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [packageToDelete, setPackageToDelete] = useState(null);

    // Modal state for multiple packages (max 3)
    const [modalPackages, setModalPackages] = useState([
        {
            id: Date.now(),
            packageName: "",
            price: "",
            priceLabel: "Onwards",
            packageType: "Standard",
            features: [""]
        }
    ]);

    // Fetch packages from API on component mount
    useEffect(() => {
        fetchPackages();
        fetchServiceCategoryDetails();
    }, []);

    // Fetch packages from API
    const fetchPackages = async () => {
        try {
            setPackagesLoading(true);
            const response = await getListingPackages({});

            if (response.success && response.data && response.data.length > 0) {
                setFetchedPackages(response.data);
                console.log("Fetched packages:", response.data);
            } else {
                setFetchedPackages([]);
            }
        } catch (error) {
            console.error("Error fetching packages:", error);
            setFetchedPackages([]);
        } finally {
            setPackagesLoading(false);
        }
    };

    // Open modal for adding new packages
    const handleAddNewClick = () => {
        setIsEditMode(false);
        setEditingPackageId(null);
        setModalPackages([{
            id: Date.now(),
            packageName: "",
            price: "",
            priceLabel: "Onwards",
            packageType: "Standard",
            features: [""]
        }]);
        setShowModal(true);
    };

    // Open modal for editing a package
    const handleEditClick = (packageItem) => {
        setIsEditMode(true);
        setEditingPackageId(packageItem.id);

        setModalPackages([{
            id: Date.now(),
            originalId: packageItem.id,
            packageName: packageItem.name || packageItem.title || "",
            price: packageItem.price || packageItem.amount || "",
            priceLabel: packageItem.price_label || "Onwards",
            packageType: packageItem.package_type || "Standard",
            features: packageItem.features && packageItem.features.length > 0
                ? packageItem.features
                : [""]
        }]);

        setShowModal(true);
    };

    // Open delete confirmation modal
    const handleDeleteClick = (packageItem) => {
        setPackageToDelete(packageItem);
        setShowDeleteModal(true);
    };

    // Close delete modal
    const handleCloseDeleteModal = () => {
        setShowDeleteModal(false);
        setPackageToDelete(null);
    };

    // Confirm delete
    const handleConfirmDelete = async () => {
        if (!packageToDelete) return;

        try {
            setIsDeleting(true);

            console.log("Deleting package:", packageToDelete.id);

            const response = await deleteListingPackage(packageToDelete.id);

            if (response.success) {
                toast.success("Package deleted successfully!");
                fetchPackages(); // Refresh list
                handleCloseDeleteModal();
            } else {
                toast.error(response.message || "Failed to delete package");
            }
        } catch (error) {
            console.error("Error deleting package:", error);
            toast.error(error.response?.data?.message || "Failed to delete package. Please try again.");
        } finally {
            setIsDeleting(false);
        }
    };

    // Close modal
    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setEditingPackageId(null);
    };

    // Add new package in modal (max 3) - only for create mode
    const addModalPackage = () => {
        if (!isEditMode && modalPackages.length < 3) {
            setModalPackages([
                ...modalPackages,
                {
                    id: Date.now() + Math.random(),
                    packageName: "",
                    price: "",
                    priceLabel: "Onwards",
                    packageType: "Standard",
                    features: [""]
                }
            ]);
        } else {
            toast.error("Maximum 3 packages allowed!");
        }
    };

    // Remove package from modal - only for create mode
    const removeModalPackage = (index) => {
        if (!isEditMode && modalPackages.length > 1) {
            const updated = modalPackages.filter((_, i) => i !== index);
            setModalPackages(updated);
        } else {
            toast.error("At least one package is required!");
        }
    };

    // Update package field in modal
    const updateModalPackage = (index, field, value) => {
        const updated = [...modalPackages];
        updated[index][field] = value;
        setModalPackages(updated);
    };

    // Add feature to a package in modal (max 5)
    const addModalFeature = (packageIndex) => {
        const updated = [...modalPackages];
        if (updated[packageIndex].features.length < 5) {
            updated[packageIndex].features.push("");
            setModalPackages(updated);
        } else {
            toast.error("Maximum 5 features per package!");
        }
    };

    // Update feature in modal
    const updateModalFeature = (packageIndex, featureIndex, value) => {
        const updated = [...modalPackages];
        updated[packageIndex].features[featureIndex] = value;
        setModalPackages(updated);
    };

    // Delete feature in modal
    const deleteModalFeature = (packageIndex, featureIndex) => {
        const updated = [...modalPackages];
        updated[packageIndex].features = updated[packageIndex].features.filter((_, i) => i !== featureIndex);

        // Ensure at least one empty feature field remains
        if (updated[packageIndex].features.length === 0) {
            updated[packageIndex].features = [""];
        }

        setModalPackages(updated);
    };

    // Save all packages from modal (Create or Update)
    const handleSavePackages = async () => {
        // Validate all packages
        for (let i = 0; i < modalPackages.length; i++) {
            const pkg = modalPackages[i];

            if (!pkg.packageName.trim()) {
                toast.error(`Package ${i + 1}: Package name is required`);
                return;
            }

            if (!pkg.price) {
                toast.error(`Package ${i + 1}: Price is required`);
                return;
            }

            const hasValidFeature = pkg.features.some(f => f.trim() !== "");
            if (!hasValidFeature) {
                toast.error(`Package ${i + 1}: At least one feature is required`);
                return;
            }
        }

        try {
            setIsSaving(true);

            if (isEditMode && editingPackageId) {
                // Update existing package
                const pkg = modalPackages[0]; // Only one package in edit mode

                const requestBody = {
                    name: pkg.packageName,
                    price: parseInt(pkg.price) || 0,
                    price_label: "Onwards",
                    package_type: pkg.packageType,
                    features: pkg.features.filter(f => f.trim() !== "")
                };

                console.log("Updating package:", { packageId: editingPackageId, data: requestBody });

                const response = await updateListingPackage(editingPackageId, requestBody);

                if (response.success) {
                    toast.success("Package updated successfully!");
                    fetchPackages(); // Refresh list
                    handleCloseModal();
                } else {
                    toast.error(response.message || "Failed to update package");
                }
            } else {
                // Create new packages
                const requestBody = {
                    packages: modalPackages.map(pkg => ({
                        name: pkg.packageName,
                        price: parseInt(pkg.price) || 0,
                        price_label: "Onwards",
                        package_type: pkg.packageType,
                        features: pkg.features.filter(f => f.trim() !== "")
                    }))
                };

                console.log("Saving packages:", requestBody);

                const response = await createListingPackage(requestBody);

                if (response.success) {
                    toast.success("Packages saved successfully!");
                    fetchPackages(); // Refresh list
                    handleCloseModal();
                } else {
                    toast.error(response.message || "Failed to save packages");
                }
            }
        } catch (error) {
            console.error("Error saving packages:", error);
            toast.error(error.response?.data?.message || "Failed to save packages. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const fetchServiceCategoryDetails = async () => {
        try {
            setLoading(true);
            const response = await getServicesCategoryDetails();

            if (response.success) {
                setServiceData(response);
            } else {
                setError('Failed to fetch service details');
            }
        } catch (err) {
            console.error('Error fetching service category details:', err);
            setError('Failed to load service information');
        } finally {
            setLoading(false);
        }
    };

    if (loading || packagesLoading) {
        return (
            <div style={{ padding: '20px', textAlign: 'center' }}>
                <p>Loading service details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '20px', textAlign: 'center' }}>
                <p style={{ color: 'red' }}>{error}</p>
                <button
                    onClick={fetchServiceCategoryDetails}
                    style={{
                        marginTop: '10px',
                        padding: '8px 16px',
                        backgroundColor: '#573276',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!serviceData) {
        return (
            <div style={{ padding: '20px', textAlign: 'center' }}>
                <p>No service data found</p>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', maxWidth: '100%', margin: '0 auto' }}>
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#363636',
                        color: '#fff',
                    },
                    success: {
                        duration: 3000,
                        style: {
                            background: '#10B981',
                        },
                    },
                    error: {
                        duration: 3000,
                        style: {
                            background: '#EF4444',
                        },
                    },
                }}
            />

            {/* Package Modal */}
            <PackageModal
                showModal={showModal}
                handleCloseModal={handleCloseModal}
                modalPackages={modalPackages}
                updateModalPackage={updateModalPackage}
                updateModalFeature={updateModalFeature}
                deleteModalFeature={deleteModalFeature}
                addModalFeature={addModalFeature}
                addModalPackage={addModalPackage}
                removeModalPackage={removeModalPackage}
                handleSavePackages={handleSavePackages}
                isSaving={isSaving}
                isEditMode={isEditMode}
                editingPackageId={editingPackageId}
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                showDeleteModal={showDeleteModal}
                handleCloseDeleteModal={handleCloseDeleteModal}
                handleConfirmDelete={handleConfirmDelete}
                isDeleting={isDeleting}
                packageName={packageToDelete?.name || packageToDelete?.title || ''}
            />

            {/* Header */}
            <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                <h1 style={{ color: '#573276', marginBottom: '8px' }}>Service Area</h1>
                <p style={{ color: '#666', marginBottom: '10px' }}>Your services and coverage areas</p>
            </div>

            {/* Content Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                {/* Services */}
                <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '15px' }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '15px',
                        borderBottom: '1px solid #eee',
                        paddingBottom: '8px'
                    }}>
                        <h3 style={{ color: '#573276', margin: 0 }}>
                            Services ({fetchedPackages.length})
                        </h3>
                        <button
                            onClick={handleAddNewClick}
                            style={{
                                padding: '6px 12px',
                                backgroundColor: '#28a745',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '13px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px'
                            }}
                        >
                            <i className="fas fa-plus"></i> Add New
                        </button>
                    </div>

                    <div>
                        {serviceData.selected_services && serviceData.selected_services.length > 0 ? (
                            serviceData.selected_services.map((service) => (
                                <div key={service.id} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '8px',
                                    marginBottom: '8px',
                                    backgroundColor: '#f9f9f9',
                                    borderRadius: '4px'
                                }}>
                                    <img
                                        src={service.small_image_url}
                                        alt={service.title}
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '4px',
                                            marginRight: '10px',
                                            objectFit: 'cover'
                                        }}
                                        onError={(e) => {
                                            e.target.src = 'https://via.placeholder.com/40x40?text=No+Img';
                                        }}
                                    />
                                    <div>
                                        <div style={{ fontWeight: '500' }}>{service.title}</div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div>
                                {fetchedPackages.length === 0 ? (
                                    <div style={{
                                        textAlign: 'center',
                                        padding: '30px 20px',
                                        backgroundColor: '#f9f9f9',
                                        borderRadius: '8px',
                                        marginBottom: '20px'
                                    }}>
                                        <i className="fas fa-box-open" style={{ fontSize: '48px', color: '#573276', marginBottom: '15px', display: 'block' }}></i>
                                        <h3 style={{ color: '#573276', marginBottom: '10px' }}>No Packages Found</h3>
                                        <p style={{ color: '#666', marginBottom: '20px' }}>Click "Add New" button to create your first package</p>
                                    </div>
                                ) : (
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{
                                            width: '100%',
                                            borderCollapse: 'collapse',
                                            fontSize: '14px'
                                        }}>
                                            <thead>
                                                <tr style={{
                                                    backgroundColor: '#f5f5f5',
                                                    borderBottom: '2px solid #ddd'
                                                }}>
                                                    <th style={{ padding: '12px 8px', textAlign: 'left' }}>Package Name</th>
                                                    <th style={{ padding: '12px 8px', textAlign: 'left' }}>Price</th>
                                                    <th style={{ padding: '12px 8px', textAlign: 'left' }}>Type</th>
                                                    <th style={{ padding: '12px 8px', textAlign: 'left' }}>Features</th>
                                                    <th style={{ padding: '12px 8px', textAlign: 'left' }}>Status</th>
                                                    <th style={{ padding: '12px 8px', textAlign: 'center' }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {fetchedPackages.map((pkg) => (
                                                    <tr key={pkg.id} style={{
                                                        borderBottom: '1px solid #eee'
                                                    }}>
                                                        <td style={{ padding: '12px 8px', fontWeight: '500' }}>
                                                            {pkg.name || pkg.title}
                                                        </td>
                                                        <td style={{ padding: '12px 8px' }}>
                                                            ₹{pkg.price || pkg.amount?.toLocaleString('en-IN')}
                                                        </td>
                                                        <td style={{ padding: '12px 8px' }}>
                                                            {pkg.package_type || 'Standard'}
                                                        </td>
                                                        <td style={{ padding: '12px 8px' }}>
                                                            {pkg.features?.slice(0, 2).join(', ')}
                                                            {pkg.features?.length > 2 && ` +${pkg.features.length - 2} more`}
                                                        </td>
                                                        <td style={{ padding: '12px 8px' }}>
                                                            <span style={{
                                                                backgroundColor: '#e6f7e6',
                                                                color: '#2e7d32',
                                                                padding: '4px 8px',
                                                                borderRadius: '12px',
                                                                fontSize: '12px',
                                                                display: 'inline-block'
                                                            }}>
                                                                {pkg.status}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                                                            <button
                                                                onClick={() => handleEditClick(pkg)}
                                                                style={{
                                                                    border: 'none',
                                                                    background: 'transparent',
                                                                    cursor: 'pointer',
                                                                    margin: '0 5px',
                                                                    fontSize: '16px',
                                                                    color: '#573276'
                                                                }}
                                                                title="Edit Package"
                                                            >
                                                                <i className="fas fa-edit"></i>
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteClick(pkg)}
                                                                style={{
                                                                    border: 'none',
                                                                    background: 'transparent',
                                                                    cursor: 'pointer',
                                                                    margin: '0 5px',
                                                                    fontSize: '16px',
                                                                    color: '#ff4444',
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    opacity: isDeleting ? 0.5 : 1
                                                                }}
                                                                title="Delete Package"
                                                                disabled={isDeleting}
                                                            >
                                                                <i className="fas fa-trash-alt"></i>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Categories and Locations */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Categories */}
                    <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '15px' }}>
                        <h3 style={{ color: '#573276', marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
                            Categories ({serviceData.selected_categories?.length || 0})
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {serviceData.selected_categories && serviceData.selected_categories.length > 0 ? (
                                serviceData.selected_categories.map((category) => (
                                    <span
                                        key={category.id}
                                        style={{
                                            backgroundColor: '#573276',
                                            color: 'white',
                                            padding: '4px 8px',
                                            borderRadius: '12px',
                                            fontSize: '12px'
                                        }}
                                    >
                                        {category.title}
                                    </span>
                                ))
                            ) : (
                                <p style={{ color: '#888' }}>No categories selected</p>
                            )}
                        </div>
                    </div>

                    {/* Locations */}
                    <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '15px' }}>
                        <h3 style={{ color: '#573276', marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
                            Locations ({serviceData.selected_locations?.length || 0})
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '8px' }}>
                            {serviceData.selected_locations && serviceData.selected_locations.length > 0 ? (
                                serviceData.selected_locations.map((location) => (
                                    <div
                                        key={location.id}
                                        style={{
                                            backgroundColor: '#f0e6ff',
                                            color: '#573276',
                                            padding: '6px 8px',
                                            borderRadius: '4px',
                                            textAlign: 'center',
                                            fontSize: '12px',
                                            border: '1px solid #e6d6ff'
                                        }}
                                    >
                                        {location.title}
                                    </div>
                                ))
                            ) : (
                                <p style={{ color: '#888' }}>No locations selected</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '15px',
                backgroundColor: '#f9f9f9'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#573276' }}>
                        {fetchedPackages.length}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Services</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#573276' }}>
                        {serviceData.selected_categories?.length || 0}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Categories</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#573276' }}>
                        {serviceData.selected_locations?.length || 0}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Locations</div>
                </div>
            </div>
        </div>
    );
};

export default ServiceArea;