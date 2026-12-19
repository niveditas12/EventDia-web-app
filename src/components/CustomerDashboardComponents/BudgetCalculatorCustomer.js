import React, { useState, useEffect } from 'react';
import { FaEye, FaEdit, FaTrash, FaPlus, FaRupeeSign, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../../components/EventManagerComponents/CommonEventCss.css';
import { listUserBudgets, createUserBudget, updateUserBudget, deleteUserBudget } from '../../api/api';

const BudgetCalculatorCustomer = () => {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCalculator, setShowCalculator] = useState(false);
    const [calculatorTitle, setCalculatorTitle] = useState('');
    const [calculatorDescription, setCalculatorDescription] = useState('');
    const [calculatorItems, setCalculatorItems] = useState([
        { item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }
    ]);
    const [editingBudgetId, setEditingBudgetId] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        totalEntries: 0
    });
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    const fetchBudgets = async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const params = { page };
            const response = await listUserBudgets(params);

            if (response.success) {
                setBudgets(response.budgets || []);
                setPagination({
                    page: response.page || 1,
                    totalPages: response.total_pages || 1,
                    totalEntries: response.total_entries || 0
                });
            } else {
                setError('Failed to fetch budgets');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred while fetching budgets');
            console.error('Error fetching budgets:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBudgets();
    }, []);

    const handlePageChange = (page) => {
        fetchBudgets(page);
    };

    const handleViewClick = (budget) => {
        navigate(`/budgets/view/${budget.id}`, { state: { budget } });
    };

    const handleEditClick = (budget) => {
        // Set editing mode
        setEditingBudgetId(budget.id);
        setCalculatorTitle(budget.title);
        setCalculatorDescription(budget.description || '');

        // Convert budget items to calculator format
        if (budget.items && budget.items.length > 0) {
            const items = budget.items.map(item => ({
                item_name: item.item_name || '',
                description: item.item_description || '',
                unit_price: item.unit_price || '',
                quantity: item.quantity || '1',
                amount: item.total_price || '0'
            }));
            setCalculatorItems(items);
        } else {
            setCalculatorItems([
                { item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }
            ]);
        }

        setShowCalculator(true);
    };

    const handleDeleteClick = async (budgetId, budgetTitle) => {
        if (window.confirm(`Are you sure you want to delete "${budgetTitle}"`)) {
            try {
                setLoading(true);
                setError('');

                const response = await deleteUserBudget(budgetId);

                if (response.success) {
                    // Remove the deleted budget from state
                    setBudgets(budgets.filter(budget => budget.id !== budgetId));

                    // Update pagination if needed
                    const remainingBudgets = budgets.length - 1;
                    setPagination(prev => ({
                        ...prev,
                        totalEntries: prev.totalEntries - 1
                    }));

                    // Show success message
                    setError('Budget deleted successfully!');
                    setTimeout(() => setError(''), 3000);

                    // If this was the last item on the page and page > 1, go to previous page
                    if (remainingBudgets === 0 && pagination.page > 1) {
                        fetchBudgets(pagination.page - 1);
                    } else {
                        // Refresh the current page to show updated list
                        fetchBudgets(pagination.page);
                    }
                } else {
                    setError(response.message || 'Failed to delete budget');
                    setLoading(false);
                }
            } catch (err) {
                console.error('Error deleting budget:', err);
                setError(err.response?.data?.message || 'An error occurred while deleting the budget');
                setLoading(false);
            }
        }
    };

    const handleAddClick = () => {
        setEditingBudgetId(null);
        setCalculatorTitle('');
        setCalculatorDescription('');
        setShowCalculator(true);
        setCalculatorItems([
            { item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }
        ]);
    };

    const handleCalculatorClose = () => {
        setShowCalculator(false);
        setEditingBudgetId(null);
        setCalculatorTitle('');
        setCalculatorDescription('');
        setCalculatorItems([
            { item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }
        ]);
        setSaving(false);
    };

    const handleCalculatorItemChange = (index, field, value) => {
        const updatedItems = [...calculatorItems];
        updatedItems[index][field] = value;

        // Calculate amount if unit_price or quantity changes
        if (field === 'unit_price' || field === 'quantity') {
            const unitPrice = parseFloat(updatedItems[index].unit_price) || 0;
            const quantity = parseFloat(updatedItems[index].quantity) || 0;
            updatedItems[index].amount = (unitPrice * quantity).toFixed(2);
        }

        setCalculatorItems(updatedItems);
    };

    const addCalculatorItem = () => {
        setCalculatorItems([
            ...calculatorItems,
            { item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }
        ]);
    };

    const removeCalculatorItem = (index) => {
        if (calculatorItems.length > 1) {
            const updatedItems = [...calculatorItems];
            updatedItems.splice(index, 1);
            setCalculatorItems(updatedItems);
        }
    };

    const calculateSubtotal = () => {
        return calculatorItems.reduce(
            (sum, item) => sum + (parseFloat(item.amount) || 0),
            0
        );
    };

    const calculateGrandTotal = () => {
        return calculateSubtotal();
    };

    const handleCalculatorSubmit = async () => {
        // Validate title
        if (!calculatorTitle.trim()) {
            setError('Please enter a title for your budget');
            setTimeout(() => setError(''), 3000);
            return;
        }

        // Validate items
        const validItems = calculatorItems.filter(item =>
            item.item_name.trim() &&
            parseFloat(item.unit_price) > 0 &&
            parseInt(item.quantity) > 0
        );

        if (validItems.length === 0) {
            setError('Please add at least one valid budget item');
            setTimeout(() => setError(''), 3000);
            return;
        }

        try {
            setSaving(true);
            setError('');

            // Prepare budget data for API
            const budgetData = {
                title: calculatorTitle,
                description: calculatorDescription || '',
                status: 'draft',
                items: validItems.map(item => ({
                    item_name: item.item_name,
                    item_description: item.description || '',
                    quantity: parseInt(item.quantity),
                    unit_price: parseFloat(item.unit_price),
                    total_price: parseFloat(item.amount)
                }))
            };

            let response;
            if (editingBudgetId) {
                response = await updateUserBudget(editingBudgetId, budgetData);
            } else {
                response = await createUserBudget(budgetData);
            }

            if (response.success) {
                setError(editingBudgetId ? 'Budget updated successfully!' : 'Budget saved successfully!');
                setTimeout(() => {
                    handleCalculatorClose();
                    fetchBudgets();
                    setError('');
                }, 2000);
            } else {
                setError(response.message || `Failed to ${editingBudgetId ? 'update' : 'save'} budget`);
                setSaving(false);
            }
        } catch (err) {
            console.error('Error saving budget:', err);
            setError(err.response?.data?.message || `An error occurred while ${editingBudgetId ? 'updating' : 'saving'} budget`);
            setSaving(false);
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

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };

    const getStatusClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved': return 'event-status-approved';
            case 'pending': return 'event-status-pending';
            case 'draft': return 'event-status-draft';
            case 'rejected': return 'event-status-rejected';
            default: return 'event-status-default';
        }
    };

    const getStatusLabel = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved': return 'Approved';
            case 'pending': return 'Pending';
            case 'draft': return 'Draft';
            case 'rejected': return 'Rejected';
            default: return status || 'Draft';
        }
    };

    const calculateItemsCount = (items) => {
        return items?.length || 0;
    };

    const calculateItemsTotal = (items) => {
        if (!items || items.length === 0) return 0;
        return items.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
    };

    const subtotal = calculateSubtotal();
    const grandTotal = calculateGrandTotal();

    if (loading && budgets.length === 0) {
        return (
            <div className="event-todo-container">
                <div className="event-loading">Loading Budgets...</div>
            </div>
        );
    }

    return (
        <div className="event-todo-container">
            <div className="event-todo-header">
                <h1 className="event-todo-title">Budget Plans</h1>
                <button
                    className="event-add-button"
                    onClick={handleAddClick}
                >
                    <FaPlus /> Budget Calculator
                </button>
            </div>

            {error && (
                <div className={`event-message ${error.includes('successfully') ? 'event-success-message' : 'event-error-message'}`}>
                    {error}
                </div>
            )}

            {budgets.length === 0 && !loading ? (
                <div className="event-no-todos">
                    No budgets found. Start by creating your first budget plan!
                    <button
                        className="event-add-empty-button"
                        onClick={handleAddClick}
                    >
                        <FaPlus /> Use Budget Calculator
                    </button>
                </div>
            ) : (
                <>
                    <table className="event-todo-table">
                        <thead>
                            <tr>
                                <th className="event-table-header">Title</th>
                                <th className="event-table-header">Description</th>
                                <th className="event-table-header">Total Amount</th>
                                <th className="event-table-header">Items</th>
                                <th className="event-table-header">Status</th>
                                <th className="event-table-header">Created</th>
                                <th className="event-table-header">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {budgets.map((budget) => (
                                <tr key={budget.id} className="event-table-row">
                                    <td className="event-table-cell">
                                        <strong className="event-todo-title-text">{budget.title}</strong>
                                    </td>
                                    <td className="event-table-cell event-todo-description">
                                        {budget.description || 'No description'}
                                    </td>
                                    <td className="event-table-cell">
                                        <div className="event-budget-amount">
                                            <FaRupeeSign className="event-currency-icon" />
                                            <strong>{formatCurrency(budget.total_amount || calculateItemsTotal(budget.items))}</strong>
                                        </div>
                                    </td>
                                    <td className="event-table-cell">
                                        <span className="event-budget-items-count">
                                            {calculateItemsCount(budget.items)} items
                                        </span>
                                    </td>
                                    <td className="event-table-cell">
                                        <span className={`event-status-badge ${getStatusClass(budget.status)}`}>
                                            {getStatusLabel(budget.status)}
                                        </span>
                                    </td>
                                    <td className="event-table-cell event-todo-created">
                                        {formatDate(budget.createdAt)}
                                    </td>
                                    <td className="event-table-cell event-action-cell">
                                        <div className="event-action-buttons">
                                            <button
                                                className="event-view-button"
                                                onClick={() => handleViewClick(budget)}
                                                title="View Budget"
                                            >
                                            </button>
                                            <button
                                                className="event-edit-button"
                                                onClick={() => handleEditClick(budget)}
                                                title="Edit Budget"
                                            >
                                                <FaEdit className="event-icon-edit" />
                                            </button>
                                            <button
                                                className="event-delete-button"
                                                onClick={() => handleDeleteClick(budget.id, budget.title)}
                                                title="Delete Budget"
                                                disabled={loading}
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
                                Showing {budgets.length} of {pagination.totalEntries} budgets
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

            {/* Budget Calculator Popup */}
            {showCalculator && (
                <div className="event-modal-overlay event-calculator-overlay">
                    <div className="event-modal event-calculator-modal">
                        <div className="event-calculator-header">
                            <h3 className="event-calculator-title">
                                {editingBudgetId ? 'Edit Budget' : 'Budget Calculator'}
                            </h3>
                            <button
                                className="event-modal-close"
                                onClick={handleCalculatorClose}
                                title="Close"
                                disabled={saving}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="event-calculator-content">
                            {/* Title and Description Inputs */}
                            <div className="event-calculator-metadata">
                                <div className="event-calculator-input-group">
                                    <label htmlFor="budget-title" className="event-calculator-label">
                                        Budget Title <span className="event-required">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="budget-title"
                                        className="event-calculator-metadata-input"
                                        value={calculatorTitle}
                                        onChange={(e) => setCalculatorTitle(e.target.value)}
                                        placeholder="Enter budget title (e.g., Wedding Budget, Corporate Event)"
                                        disabled={saving}
                                        required
                                    />
                                </div>
                                <div className="event-calculator-input-group">
                                    <label htmlFor="budget-description" className="event-calculator-label">
                                        Description
                                    </label>
                                    <textarea
                                        id="budget-description"
                                        className="event-calculator-metadata-textarea"
                                        value={calculatorDescription}
                                        onChange={(e) => setCalculatorDescription(e.target.value)}
                                        placeholder="Enter budget description (optional)"
                                        rows="3"
                                        disabled={saving}
                                    />
                                </div>
                            </div>

                            <div className="event-calculator-items">
                                <table className="event-calculator-table">
                                    <thead>
                                        <tr>
                                            <th>Item Name</th>
                                            <th>Description</th>
                                            <th>Unit Cost</th>
                                            <th>Qty</th>
                                            <th>Amount</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {calculatorItems.map((item, index) => (
                                            <tr key={index} className="event-calculator-row">
                                                <td>
                                                    <input
                                                        type="text"
                                                        className="event-calculator-input"
                                                        value={item.item_name}
                                                        onChange={(e) => handleCalculatorItemChange(index, 'item_name', e.target.value)}
                                                        placeholder="Enter item name"
                                                        disabled={saving}
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="text"
                                                        className="event-calculator-input"
                                                        value={item.description}
                                                        onChange={(e) => handleCalculatorItemChange(index, 'description', e.target.value)}
                                                        placeholder="Enter description"
                                                        disabled={saving}
                                                    />
                                                </td>
                                                <td>
                                                    <div className="event-currency-input">
                                                        <input
                                                            type="number"
                                                            className="event-calculator-input"
                                                            value={item.unit_price}
                                                            onChange={(e) => handleCalculatorItemChange(index, 'unit_price', e.target.value)}
                                                            placeholder="0.00"
                                                            min="0"
                                                            step="0.01"
                                                            disabled={saving}
                                                        />
                                                    </div>
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className="event-calculator-input"
                                                        value={item.quantity}
                                                        onChange={(e) => handleCalculatorItemChange(index, 'quantity', e.target.value)}
                                                        placeholder="1"
                                                        min="1"
                                                        step="1"
                                                        disabled={saving}
                                                    />
                                                </td>
                                                <td>
                                                    <div className="event-item-amount">
                                                        <input
                                                            type="text"
                                                            className="event-calculator-input event-calculator-total"
                                                            value={parseFloat(item.amount || 0).toFixed(2)}
                                                            readOnly
                                                            disabled
                                                        />
                                                    </div>
                                                </td>
                                                <td>
                                                    {calculatorItems.length > 1 && !saving && (
                                                        <button
                                                            type="button"
                                                            className="event-calculator-remove-button"
                                                            onClick={() => removeCalculatorItem(index)}
                                                            title="Remove Item"
                                                            disabled={saving}
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {!saving && (
                                    <button
                                        type="button"
                                        className="event-calculator-add-button"
                                        onClick={addCalculatorItem}
                                    >
                                        <FaPlus /> Add New Row
                                    </button>
                                )}
                            </div>

                            <div className="event-calculator-totals">
                                <div className="event-calculator-total-row">
                                    <div className="event-calculator-total-label">Subtotal:</div>
                                    <div className="event-calculator-total-value">
                                        <FaRupeeSign className="event-currency-icon" />
                                        {subtotal.toFixed(2)}
                                    </div>
                                </div>
                                <div className="event-calculator-total-row">
                                    <div className="event-calculator-total-label">Grand Total:</div>
                                    <div className="event-calculator-total-value event-calculator-grand-total">
                                        <FaRupeeSign className="event-currency-icon" />
                                        {grandTotal.toFixed(2)}
                                    </div>
                                </div>
                            </div>

                            <div className="event-calculator-actions">
                                <button
                                    type="button"
                                    className="event-calculator-cancel-button"
                                    onClick={handleCalculatorClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="event-calculator-submit-button"
                                    onClick={handleCalculatorSubmit}
                                    disabled={saving || !calculatorTitle.trim()}
                                >
                                    {saving ? 'Saving...' : (editingBudgetId ? 'Update Budget' : 'Save Budget')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BudgetCalculatorCustomer;