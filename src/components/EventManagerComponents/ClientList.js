import React, { useState, useEffect } from 'react';
import { FaEdit } from 'react-icons/fa';
import '../../components/EventManagerComponents/CommonEventCss.css';
import { getAllClients, createClient, updateClient } from '../../api/api';

const ClientList = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        totalEntries: 0
    });

    const [newClient, setNewClient] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        brandName: '',
        status: 'New'
    });

    const [editClient, setEditClient] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        brandName: '',
        status: 'New'
    });

    const statusOptions = [
        'New',
        'Contacted',
        'Follow-Up',
        'Qualified',
        'Proposal Sent',
        'Negotiation',
        'Converted',
        'Lost'
    ];

    const fetchClients = async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const response = await getAllClients({ page });

            if (response.success) {
                setClients(response.clients || []);
                setPagination({
                    page: response.page || 1,
                    totalPages: response.total_pages || 1,
                    totalEntries: response.total_entries || 0
                });
            } else {
                setError('Failed to fetch clients');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred while fetching clients');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const handlePageChange = (page) => {
        fetchClients(page);
    };

    const handleAddClick = () => {
        setShowAddModal(true);
    };

    const handleEditClick = (client) => {
        setSelectedClient(client);
        setEditClient({
            name: client.name,
            email: client.email,
            phone: client.phone,
            address: client.address,
            city: client.city,
            brandName: client.brandName,
            status: client.status || 'New'
        });
        setShowEditModal(true);
    };

    const handleCloseModal = () => {
        setShowAddModal(false);
        setShowEditModal(false);
        setSelectedClient(null);
        setNewClient({
            name: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            brandName: '',
            status: 'New'
        });
        setEditClient({
            name: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            brandName: '',
            status: 'New'
        });
        setError('');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewClient({
            ...newClient,
            [name]: value
        });
    };

    const handleEditInputChange = (e) => {
        const { name, value } = e.target;
        setEditClient({
            ...editClient,
            [name]: value
        });
    };

    const handleSubmitClient = async (e) => {
        e.preventDefault();
        
        if (!newClient.name.trim()) {
            setError('Name is required');
            return;
        }

        if (!newClient.email.trim()) {
            setError('Email is required');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            
            const response = await createClient(newClient);
            
            if (response.success) {
                if (response.client) {
                    setClients([response.client, ...clients]);
                }
                
                setNewClient({
                    name: '',
                    email: '',
                    phone: '',
                    address: '',
                    city: '',
                    brandName: '',
                    status: 'New'
                });
                setShowAddModal(false);
                
                setError('Client created successfully!');
                setTimeout(() => setError(''), 3000);
                
                fetchClients(pagination.page);
            } else {
                setError(response.message || 'Failed to create client');
            }
            
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create client');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateClient = async (e) => {
        e.preventDefault();
        
        if (!editClient.name.trim()) {
            setError('Name is required');
            return;
        }

        if (!editClient.email.trim()) {
            setError('Email is required');
            return;
        }

        try {
            setUpdating(true);
            setError('');
            
            const response = await updateClient(selectedClient.id, editClient);
            
            if (response.success) {
                setClients(clients.map(client => 
                    client.id === selectedClient.id 
                        ? { ...client, ...editClient, updatedAt: new Date().toISOString() }
                        : client
                ));
                
                setShowEditModal(false);
                setSelectedClient(null);
                
                setError('Client updated successfully!');
                setTimeout(() => setError(''), 3000);
                
                fetchClients(pagination.page);
            } else {
                setError(response.message || 'Failed to update client');
            }
            
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update client');
        } finally {
            setUpdating(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Converted': return 'event-status-completed';
            case 'Lost': return 'event-status-cancelled';
            case 'New': return 'event-status-default';
            case 'Contacted': 
            case 'Follow-Up':
            case 'Qualified':
            case 'Proposal Sent':
            case 'Negotiation':
                return 'event-status-pending';
            default: return 'event-status-default';
        }
    };

    if (loading && clients.length === 0) {
        return (
            <div className="event-todo-container">
                {/* <div className="event-loading">Loading clients...</div> */}
            </div>
        );
    }

    return (
        <div className="event-todo-container">
            <div className="event-todo-header">
                <h1 className="event-todo-title">Clients</h1>
                <button 
                    className="event-add-button"
                    onClick={handleAddClick}
                >
                    + Add Client
                </button>
            </div>

            {error && !showAddModal && !showEditModal && (
                <div className={`event-message ${error.includes('successfully') ? 'event-success-message' : 'event-error-message'}`}>
                    {error}
                </div>
            )}

            {clients.length === 0 && !loading ? (
                <div className="event-no-todos">
                    No clients found.
                    <button 
                        className="event-add-empty-button"
                        onClick={handleAddClick}
                    >
                        + Add Your First Client
                    </button>
                </div>
            ) : (
                <>
                    <table className="event-todo-table">
                        <thead>
                            <tr>
                                <th className="event-table-header">ID</th>
                                <th className="event-table-header">Name</th>
                                <th className="event-table-header">Email</th>
                                <th className="event-table-header">Phone</th>
                                <th className="event-table-header">City</th>
                                <th className="event-table-header">Brand Name</th>
                                <th className="event-table-header">Status</th>
                                <th className="event-table-header">Created Date</th>
                                <th className="event-table-header">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map((client) => (
                                <tr key={client.id} className="event-table-row">
                                    <td className="event-table-cell">{client.id}</td>
                                    <td className="event-table-cell">
                                        <strong>{client.name}</strong>
                                    </td>
                                    <td className="event-table-cell">{client.email}</td>
                                    <td className="event-table-cell">{client.phone}</td>
                                    <td className="event-table-cell">{client.city}</td>
                                    <td className="event-table-cell">{client.brandName}</td>
                                    <td className="event-table-cell">
                                        <span className={`event-status-badge ${getStatusClass(client.status)}`}>
                                            {client.status}
                                        </span>
                                    </td>
                                    <td className="event-table-cell">{formatDate(client.createdAt)}</td>
                                    <td className="event-table-cell event-action-cell">
                                        <div className="event-action-buttons">
                                            <button 
                                                className="event-edit-button"
                                                onClick={() => handleEditClick(client)}
                                                title="Edit Client"
                                                disabled={deleting}
                                            >
                                                <FaEdit className="event-icon-edit" />
                                            </button>
                                           
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {pagination.totalPages > 1 && (
                        <div className="event-pagination">
                            <div className="event-page-info">
                                Showing {clients.length} of {pagination.totalEntries} clients
                            </div>
                            <div className="event-page-buttons">
                                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
                                    <button
                                        key={pageNum}
                                        className={`event-page-button ${pageNum === pagination.page ? 'event-page-button-active' : ''}`}
                                        onClick={() => handlePageChange(pageNum)}
                                    >
                                        {pageNum}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Add Client Modal */}
            {showAddModal && (
                <div className="event-modal-overlay">
                    <div className="event-modal">
                        <div className="event-modal-header">
                            <h3 className="event-modal-title">Add New Client</h3>
                            <button 
                                className="event-modal-close"
                                onClick={handleCloseModal}
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmitClient}>
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="name">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    className="event-form-input"
                                    value={newClient.name}
                                    onChange={handleInputChange}
                                    placeholder="Enter client name"
                                    required
                                    autoFocus
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="email">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className="event-form-input"
                                    value={newClient.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter client email"
                                    required
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="phone">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    className="event-form-input"
                                    value={newClient.phone}
                                    onChange={handleInputChange}
                                    placeholder="Enter client phone"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="address">
                                    Address
                                </label>
                                <input
                                    type="text"
                                    id="address"
                                    name="address"
                                    className="event-form-input"
                                    value={newClient.address}
                                    onChange={handleInputChange}
                                    placeholder="Enter client address"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="city">
                                    City
                                </label>
                                <input
                                    type="text"
                                    id="city"
                                    name="city"
                                    className="event-form-input"
                                    value={newClient.city}
                                    onChange={handleInputChange}
                                    placeholder="Enter client city"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="brandName">
                                    Brand Name
                                </label>
                                <input
                                    type="text"
                                    id="brandName"
                                    name="brandName"
                                    className="event-form-input"
                                    value={newClient.brandName}
                                    onChange={handleInputChange}
                                    placeholder="Enter brand name"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="status">
                                    Status
                                </label>
                                <select
                                    id="status"
                                    name="status"
                                    className="event-form-select"
                                    value={newClient.status}
                                    onChange={handleInputChange}
                                >
                                    {statusOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            {error && showAddModal && (
                                <div className="event-form-error">{error}</div>
                            )}
                            
                            <div className="event-modal-actions">
                                <button
                                    type="button"
                                    className="event-cancel-button"
                                    onClick={handleCloseModal}
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="event-submit-button"
                                    disabled={submitting || !newClient.name.trim() || !newClient.email.trim()}
                                >
                                    {submitting ? 'Creating...' : 'Create Client'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Client Modal */}
            {showEditModal && selectedClient && (
                <div className="event-modal-overlay">
                    <div className="event-modal">
                        <div className="event-modal-header">
                            <h3 className="event-modal-title">Edit Client</h3>
                            <button 
                                className="event-modal-close"
                                onClick={handleCloseModal}
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={handleUpdateClient}>
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="edit-name">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    id="edit-name"
                                    name="name"
                                    className="event-form-input"
                                    value={editClient.name}
                                    onChange={handleEditInputChange}
                                    placeholder="Enter client name"
                                    required
                                    autoFocus
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="edit-email">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    id="edit-email"
                                    name="email"
                                    className="event-form-input"
                                    value={editClient.email}
                                    onChange={handleEditInputChange}
                                    placeholder="Enter client email"
                                    required
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="edit-phone">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    id="edit-phone"
                                    name="phone"
                                    className="event-form-input"
                                    value={editClient.phone}
                                    onChange={handleEditInputChange}
                                    placeholder="Enter client phone"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="edit-address">
                                    Address
                                </label>
                                <input
                                    type="text"
                                    id="edit-address"
                                    name="address"
                                    className="event-form-input"
                                    value={editClient.address}
                                    onChange={handleEditInputChange}
                                    placeholder="Enter client address"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="edit-city">
                                    City
                                </label>
                                <input
                                    type="text"
                                    id="edit-city"
                                    name="city"
                                    className="event-form-input"
                                    value={editClient.city}
                                    onChange={handleEditInputChange}
                                    placeholder="Enter client city"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="edit-brandName">
                                    Brand Name
                                </label>
                                <input
                                    type="text"
                                    id="edit-brandName"
                                    name="brandName"
                                    className="event-form-input"
                                    value={editClient.brandName}
                                    onChange={handleEditInputChange}
                                    placeholder="Enter brand name"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="edit-status">
                                    Status
                                </label>
                                <select
                                    id="edit-status"
                                    name="status"
                                    className="event-form-select"
                                    value={editClient.status}
                                    onChange={handleEditInputChange}
                                >
                                    {statusOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            {error && showEditModal && (
                                <div className="event-form-error">{error}</div>
                            )}
                            
                            <div className="event-modal-actions">
                                <button
                                    type="button"
                                    className="event-cancel-button"
                                    onClick={handleCloseModal}
                                    disabled={updating}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="event-submit-button"
                                    disabled={updating || !editClient.name.trim() || !editClient.email.trim()}
                                >
                                    {updating ? 'Updating...' : 'Save Client'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientList;