import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import '../../components/EventManagerComponents/CommonEventCss.css';
import { getUserTodos, createUserTodo, updateUserTodo, deleteUserTodo } from '../../api/api';

const TodoListCustomer = () => {
    const [todos, setTodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [selectedTodo, setSelectedTodo] = useState(null);
    const [newTodo, setNewTodo] = useState({
        title: '',
        description: ''
    });
    const [updateTodo, setUpdateTodo] = useState({
        title: '',
        description: '',
        status: 'pending' 
    });
    const [submitting, setSubmitting] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        totalEntries: 0
    });

    const fetchTodos = async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const params = { page };
            const response = await getUserTodos(params);

            if (response.success) {
                setTodos(response.todos || []);
                setPagination({
                    page: response.page || 1,
                    totalPages: response.total_pages || 1,
                    totalEntries: response.total_entries || 0
                });
            } else {
                setError('Failed to fetch todos');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred while fetching todos');
            console.error('Error fetching todos:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTodos();
    }, []);

    const handlePageChange = (page) => {
        fetchTodos(page);
    };

    const handleAddClick = () => {
        setShowAddModal(true);
    };

    const handleCloseModal = () => {
        setShowAddModal(false);
        setShowUpdateModal(false);
        setSelectedTodo(null);
        setNewTodo({
            title: '',
            description: ''
        });
        setUpdateTodo({
            title: '',
            description: '',
            status: 'pending'
        });
        setError('');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewTodo({
            ...newTodo,
            [name]: value
        });
    };

    const handleUpdateInputChange = (e) => {
        const { name, value } = e.target;
        setUpdateTodo({
            ...updateTodo,
            [name]: value
        });
    };

    const handleEditClick = (todo) => {
        setSelectedTodo(todo);
        setUpdateTodo({
            title: todo.title,
            description: todo.description,
            status: todo.status || 'pending' 
        });
        setShowUpdateModal(true);
    };

    const handleDeleteClick = async (todoId) => {
        if (window.confirm('Are you sure you want to delete this todo?')) {
            try {
                setDeleting(true);
                
                const response = await deleteUserTodo(todoId);
                
                if (response.success) {
                    setTodos(todos.filter(todo => todo.id !== todoId));
                    setError('Todo deleted successfully!');
                    setTimeout(() => setError(''), 3000);
                } else {
                    setError(response.message || 'Failed to delete todo');
                }
                
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete todo');
            } finally {
                setDeleting(false);
            }
        }
    };

    const handleSubmitTodo = async (e) => {
        e.preventDefault();
        
        if (!newTodo.title.trim()) {
            setError('Title is required');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            
            const response = await createUserTodo(newTodo);
            
            if (response.success) {
                if (response.todo) {
                    setTodos([response.todo, ...todos]);
                }
                
                setNewTodo({
                    title: '',
                    description: ''
                });
                setShowAddModal(false);
                
                setError('Todo created successfully!');
                setTimeout(() => setError(''), 3000);
                
                fetchTodos(pagination.page);
            } else {
                setError(response.message || 'Failed to create to Do');
            }
            
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create to Do');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateTodo = async (e) => {
        e.preventDefault();
        
        if (!updateTodo.title.trim()) {
            setError('Title is required');
            return;
        }

        try {
            setUpdating(true);
            setError('');
            
            const response = await updateUserTodo(selectedTodo.id, updateTodo);
            
            if (response.success) {
                setTodos(todos.map(todo => 
                    todo.id === selectedTodo.id 
                        ? { ...todo, ...updateTodo, updatedAt: new Date().toISOString() }
                        : todo
                ));
                
                setShowUpdateModal(false);
                setSelectedTodo(null);
                
                setError('Todo updated successfully!');
                setTimeout(() => setError(''), 3000);
                
                fetchTodos(pagination.page);
            } else {
                setError(response.message || 'Failed to update todo');
            }
            
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update todo');
        } finally {
            setUpdating(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'completed': return 'event-status-completed';
            case 'in-progress': return 'event-status-inprogress';
            // case 'draft': return 'event-status-draft';
            case 'cancelled': return 'event-status-cancelled';
            default: return 'event-status-default';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'completed': return 'Completed';
            case 'in-progress': return 'In Progress';
            // case 'draft': return 'Draft';
            case 'cancelled': return 'Cancelled';
            default: return status;
        }
    };

    if (loading && todos.length === 0) {
        return (
            <div className="event-todo-container">
                <div className="event-loading">Loading todos...</div>
            </div>
        );
    }

    return (
        <div className="event-todo-container">
            <div className="event-todo-header">
                <h1 className="event-todo-title">My To Do List</h1>
                <button 
                    className="event-add-button"
                    onClick={handleAddClick}
                >
                    + Add To Do
                </button>
            </div>

            {error && !showAddModal && !showUpdateModal && (
                <div className={`event-message ${error.includes('successfully') ? 'event-success-message' : 'event-error-message'}`}>
                    {error}
                </div>
            )}

            {todos.length === 0 && !loading ? (
                <div className="event-no-todos">
                    No To Do found. Start by creating your first task!
                    <button 
                        className="event-add-empty-button"
                        onClick={handleAddClick}
                    >
                        + Add Your First To Do
                    </button>
                </div>
            ) : (
                <>
                    <table className="event-todo-table">
                        <thead>
                            <tr>
                                <th className="event-table-header">Title</th>
                                <th className="event-table-header">Description</th>
                                <th className="event-table-header">Created</th>
                                <th className="event-table-header">Last Updated</th>
                                <th className="event-table-header">Status</th>
                                <th className="event-table-header">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todos.map((todo) => (
                                <tr
                                    key={todo.id}
                                    className={`event-table-row ${todo.status === 'completed' ? 'event-completed-row' : ''}`}
                                >
                                    <td className="event-table-cell">
                                        <strong className="event-todo-title-text">{todo.title}</strong>
                                    </td>
                                    <td className="event-table-cell event-todo-description">{todo.description}</td>
                                    <td className="event-table-cell event-todo-created">{formatDate(todo.createdAt)}</td>
                                    <td className="event-table-cell event-todo-updated">{formatDate(todo.updatedAt)}</td>
                                    <td className="event-table-cell">
                                        <span className={`event-status-badge ${getStatusClass(todo.status)}`}>
                                            {getStatusLabel(todo.status)}
                                        </span>
                                    </td>
                                    <td className="event-table-cell event-action-cell">
                                        <div className="event-action-buttons">
                                            <button 
                                                className="event-edit-button"
                                                onClick={() => handleEditClick(todo)}
                                                title="Edit Todo"
                                                disabled={deleting}
                                            >
                                                <FaEdit className="event-icon-edit" />
                                            </button>
                                            <button 
                                                className="event-delete-button"
                                                onClick={() => handleDeleteClick(todo.id)}
                                                title="Delete Todo"
                                                disabled={deleting}
                                            >
                                                <FaTrash className="event-icon-delete" />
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
                                Showing {todos.length} of {pagination.totalEntries} todos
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

            {/* Add Todo Modal */}
            {showAddModal && (
                <div className="event-modal-overlay">
                    <div className="event-modal">
                        <div className="event-modal-header">
                            <h3 className="event-modal-title">Add New To Do</h3>
                            <button 
                                className="event-modal-close"
                                onClick={handleCloseModal}
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmitTodo}>
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="title">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    className="event-form-input"
                                    value={newTodo.title}
                                    onChange={handleInputChange}
                                    placeholder="Enter To Do title"
                                    required
                                    autoFocus
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="description">
                                    Description
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    className="event-form-textarea"
                                    value={newTodo.description}
                                    onChange={handleInputChange}
                                    placeholder="Enter To Do description"
                                    rows="3"
                                />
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
                                    disabled={submitting || !newTodo.title.trim()}
                                >
                                    {submitting ? 'Creating...' : 'Create To Do'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Update Todo Modal */}
            {showUpdateModal && selectedTodo && (
                <div className="event-modal-overlay">
                    <div className="event-modal">
                        <div className="event-modal-header">
                            <h3 className="event-modal-title">Update To Do</h3>
                            <button 
                                className="event-modal-close"
                                onClick={handleCloseModal}
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={handleUpdateTodo}>
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="update-title">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    id="update-title"
                                    name="title"
                                    className="event-form-input"
                                    value={updateTodo.title}
                                    onChange={handleUpdateInputChange}
                                    placeholder="Enter To Do title"
                                    required
                                    autoFocus
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="update-description">
                                    Description
                                </label>
                                <textarea
                                    id="update-description"
                                    name="description"
                                    className="event-form-textarea"
                                    value={updateTodo.description}
                                    onChange={handleUpdateInputChange}
                                    placeholder="Enter To Do description"
                                    rows="3"
                                />
                            </div>
                            
                            <div className="event-form-group">
                                <label className="event-form-label" htmlFor="update-status">
                                    Status
                                </label>
                                <select
                                    id="update-status"
                                    name="status"
                                    className="event-form-select"
                                    value={updateTodo.status}
                                    onChange={handleUpdateInputChange}
                                >
                                    {/* <option value="draft">Draft</option> */}
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            
                            {error && showUpdateModal && (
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
                                    disabled={updating || !updateTodo.title.trim()}
                                >
                                    {updating ? 'Updating...' : 'Update Todo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TodoListCustomer;