import React, { useState, useEffect, useRef } from 'react';
import { FaEye, FaDownload, FaTimes, FaTrash, FaPlus, FaFileExcel, FaCloudUploadAlt } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import '../../components/EventManagerComponents/CommonEventCss.css';
import { deleteUserExcel, listUserExcel, uploadUserExcel } from '../../api/api';

const GuestListCustomer = () => {
    const [excelFiles, setExcelFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [uploadTitle, setUploadTitle] = useState('');
    const [uploadDescription, setUploadDescription] = useState('');
    const [uploadFile, setUploadFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const fileInputRef = useRef(null);
    const rowsPerPage = 10;
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        totalEntries: 0
    });

    const fetchExcelFiles = async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const params = { page };
            const response = await listUserExcel(params);

            if (response.success) {
                setExcelFiles(response.entries || []);
                setPagination({
                    page: response.page || 1,
                    totalPages: response.total_pages || 1,
                    totalEntries: response.total_entries || 0
                });
            } else {
                setError('Failed to fetch Excel files');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred while fetching Excel files');
            console.error('Error fetching Excel files:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExcelFiles();
    }, []);

    const handlePageChange = (page) => {
        fetchExcelFiles(page);
    };

    const handleViewClick = (excelFile) => {
        setSelectedFile(excelFile);
        setShowViewModal(true);
        setCurrentPage(1);
        setSearchTerm('');
    };

    const handleCloseModal = () => {
        setShowViewModal(false);
        setSelectedFile(null);
        setCurrentPage(1);
        setSearchTerm('');
    };

    const handleOpenUploadModal = () => {
        setShowUploadModal(true);
        setUploadTitle('');
        setUploadDescription('');
        setUploadFile(null);
        setUploadError('');
    };

    const handleCloseUploadModal = () => {
        setShowUploadModal(false);
        setUploadTitle('');
        setUploadDescription('');
        setUploadFile(null);
        setUploadError('');
        setUploading(false);
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check if it's an Excel file
            const validTypes = [
                'application/vnd.ms-excel',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                '.xls',
                '.xlsx'
            ];
            
            const fileExtension = file.name.split('.').pop().toLowerCase();
            const isValidType = validTypes.includes(file.type) || 
                                file.type === '' || 
                                ['.xls', '.xlsx'].includes(`.${fileExtension}`);
            
            if (isValidType) {
                setUploadFile(file);
                setUploadError('');
                
                // Auto-fill title from filename if not set
                if (!uploadTitle) {
                    const fileName = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
                    setUploadTitle(fileName);
                }
            } else {
                setUploadError('Please select a valid Excel file (.xls or .xlsx)');
                setUploadFile(null);
            }
        }
    };

    const handleUploadSubmit = async () => {
        // Validate inputs
        if (!uploadTitle.trim()) {
            setUploadError('Please enter a title for your guest list');
            return;
        }

        if (!uploadFile) {
            setUploadError('Please select an Excel file to upload');
            return;
        }

        try {
            setUploading(true);
            setUploadError('');

            // Create FormData for file upload
            const formData = new FormData();
            formData.append('title', uploadTitle);
            formData.append('description', uploadDescription);
            formData.append('file', uploadFile);

            const response = await uploadUserExcel(formData);

            if (response.success) {
                // Show success message
                setError('Excel file uploaded successfully!');
                
                // Close modal after 2 seconds
                setTimeout(() => {
                    handleCloseUploadModal();
                    // Refresh the list
                    fetchExcelFiles();
                    setError('');
                }, 2000);
            } else {
                setUploadError(response.message || 'Failed to upload Excel file');
                setUploading(false);
            }
        } catch (err) {
            console.error('Error uploading Excel:', err);
            setUploadError(err.response?.data?.message || 'An error occurred while uploading the file');
            setUploading(false);
        }
    };

    const handleDeleteClick = async (excelId, excelTitle) => {
        if (window.confirm(`Are you sure you want to delete "${excelTitle}"?`)) {
            try {
                const response = await deleteUserExcel(excelId);

                if (response.success) {
                    setExcelFiles(excelFiles.filter(file => file.id !== excelId));
                    setError('Guest list deleted successfully!');
                    setTimeout(() => setError(''), 3000);
                } else {
                    setError(response.message || 'Failed to delete guest list');
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete guest list');
            }
        }
    };

    const handleDownloadSample = () => {
        // Create sample data in the exact format
        const sampleData = [
            ["Serial", "Guest Name", "Phone", "Email", "Address", "RSVP Status", "Guest Count", "Notes"],
            ["1", "John Doe", "1234567890", "john@example.com", "123 Main Street, New York", "Confirmed", "2", "Vegetarian, Room 101"],
            ["2", "Jane Smith", "0987654321", "jane@example.com", "456 Oak Avenue, Los Angeles", "Pending", "3", "VIP Guest, Arriving at 5 PM"],
            ["3", "Robert Johnson", "5551234567", "robert@example.com", "789 Pine Road, Chicago", "Confirmed", "1", "Allergic to nuts"],
            ["4", "Emily Williams", "4449876543", "emily@example.com", "321 Elm Street, Houston", "Declined", "0", "Out of town"],
            ["5", "Michael Brown", "3334567890", "michael@example.com", "654 Maple Drive, Phoenix", "Pending", "4", "Family with 2 kids"],
            ["6", "Sarah Davis", "2227894561", "sarah@example.com", "987 Cedar Lane, Philadelphia", "Confirmed", "2", "Vegetarian, Plus one"],
            ["7", "David Wilson", "1116549872", "david@example.com", "147 Birch Court, San Antonio", "Confirmed", "1", "Business associate"],
            ["8", "Lisa Miller", "9993216547", "lisa@example.com", "258 Walnut Street, San Diego", "Pending", "2", "Arriving late"],
            ["9", "James Taylor", "8884561239", "james@example.com", "369 Chestnut Avenue, Dallas", "Confirmed", "3", "VIP, Table near stage"],
            ["10", "Jennifer Anderson", "7771237894", "jennifer@example.com", "741 Spruce Boulevard, San Jose", "Declined", "0", "Will attend virtually"]
        ];

        // Create workbook and worksheet
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(sampleData);

        // Set column widths
        const colWidths = [
            { wch: 8 },   // Serial
            { wch: 20 },  // Guest Name
            { wch: 15 },  // Phone
            { wch: 25 },  // Email
            { wch: 30 },  // Address
            { wch: 15 },  // RSVP Status
            { wch: 12 },  // Guest Count
            { wch: 25 }   // Notes
        ];
        worksheet['!cols'] = colWidths;

        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Guest List');

        // Generate Excel file
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });

        // Create download link
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'Sample_Guest_List_Format.xlsx');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up
        setTimeout(() => URL.revokeObjectURL(url), 100);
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

    const getColumnHeaders = () => {
        if (!selectedFile?.data_json || selectedFile.data_json.length === 0) {
            return ['Serial', 'Guest Name', 'Phone', 'Email', 'Address', 'RSVP Status', 'Guest Count', 'Notes'];
        }

        const firstRow = selectedFile.data_json[0];
        return Object.keys(firstRow).map(key => {
            const columnMapping = {
                'colA': 'Serial',
                'colB': 'Guest Name',
                'colC': 'Phone',
                'colD': 'Email',
                'colE': 'Address',
                'colF': 'RSVP Status',
                'colG': 'Guest Count',
                'colH': 'Notes',
            };
            return columnMapping[key] || key;
        });
    };

    const getFilteredData = () => {
        if (!selectedFile?.data_json) return [];

        if (!searchTerm) return selectedFile.data_json;

        return selectedFile.data_json.filter(row =>
            Object.values(row).some(value =>
                String(value).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );
    };

    const filteredData = getFilteredData();
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    const startIndex = (currentPage - 1) * rowsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);
    const columnHeaders = getColumnHeaders();

    const handleExportPDF = () => {
        if (!selectedFile) return;

        const doc = new jsPDF('landscape');

        doc.setFontSize(18);
        doc.text(selectedFile.title, 14, 15);

        doc.setFontSize(10);
        doc.text(`Description: ${selectedFile.description}`, 14, 25);
        doc.text(`Created: ${formatDate(selectedFile.createdAt)}`, 14, 30);
        const tableData = filteredData.map(row => Object.values(row));

        autoTable(doc, {
            head: [columnHeaders],
            body: tableData,
            startY: 40,
            theme: 'striped',
            headStyles: { fillColor: [88, 50, 120] },
            styles: { fontSize: 8, cellPadding: 2 },
            columnStyles: {
                0: { cellWidth: 20 },
                1: { cellWidth: 40 },
                2: { cellWidth: 30 },
                3: { cellWidth: 40 },
                4: { cellWidth: 40 },
                5: { cellWidth: 25 },
                6: { cellWidth: 25 },
                7: { cellWidth: 40 }
            }
        });

        doc.save(`${selectedFile.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    if (loading && excelFiles.length === 0) {
        return (
            <div className="event-todo-container">
                <div className="event-loading">Loading Guest Lists...</div>
            </div>
        );
    }

    return (
        <div className="event-todo-container">
            <div className="event-todo-header">
                <h1 className="event-todo-title">Guest Lists</h1>
                <button 
                    className="event-add-button"
                    onClick={handleOpenUploadModal}
                >
                    <FaPlus /> Upload Excel
                </button>
            </div>

            {error && (
                <div className={`event-message ${error.includes('successfully') ? 'event-success-message' : 'event-error-message'}`}>
                    {error}
                </div>
            )}

            {excelFiles.length === 0 && !loading ? (
                <div className="event-no-todos">
                    No guest lists found. Start by uploading your first Excel file!
                    <button 
                        className="event-add-empty-button"
                        onClick={handleOpenUploadModal}
                    >
                        <FaCloudUploadAlt /> Upload Excel File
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
                                <th className="event-table-header">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {excelFiles.map((file) => (
                                <tr key={file.id} className="event-table-row">
                                    <td className="event-table-cell">
                                        <strong className="event-todo-title-text">{file.title}</strong>
                                    </td>
                                    <td className="event-table-cell event-todo-description">
                                        {file.description}
                                    </td>
                                    <td className="event-table-cell event-todo-created">
                                        {formatDate(file.createdAt)}
                                    </td>
                                    <td className="event-table-cell event-todo-updated">
                                        {formatDate(file.updatedAt)}
                                    </td>
                                    <td className="event-table-cell event-action-cell">
                                        <div className="event-action-buttons">
                                            <button
                                                className="event-view-button"
                                                onClick={() => handleViewClick(file)}
                                                title="View Guest List"
                                            >
                                                <FaEye className="event-icon-view" />
                                            </button>
                                            <button
                                                className="event-delete-button"
                                                onClick={() => handleDeleteClick(file.id, file.title)}
                                                title="Delete Guest List"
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
                                Showing {excelFiles.length} of {pagination.totalEntries} files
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

            {/* Upload Excel Modal */}
            {showUploadModal && (
                <div className="event-modal-overlay event-upload-modal-overlay">
                    <div className="event-modal event-upload-modal">
                        <div className="event-upload-modal-header">
                            <h3 className="event-upload-modal-title">
                                <FaFileExcel className="event-excel-icon" /> Upload Guest List
                            </h3>
                            <button
                                className="event-modal-close"
                                onClick={handleCloseUploadModal}
                                title="Close"
                                disabled={uploading}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="event-upload-modal-content">
                            <div className="event-upload-sample-section">
                                <div className="event-upload-sample-info">
                                    <h4>Download Sample Excel </h4>
                                   
                                </div>
                                <button
                                    type="button"
                                    className="event-download-sample-button"
                                    onClick={handleDownloadSample}
                                    disabled={uploading}
                                >
                                    <FaDownload /> Download Sample
                                </button>
                            </div>

                            <div className="event-upload-form-section">
                                <div className="event-upload-input-group">
                                    <label htmlFor="upload-title" className="event-upload-label">
                                        Guest List Title <span className="event-required">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="upload-title"
                                        className="event-upload-input"
                                        value={uploadTitle}
                                        onChange={(e) => setUploadTitle(e.target.value)}
                                        placeholder="Enter guest list title"
                                        disabled={uploading}
                                        required
                                    />
                                </div>

                                <div className="event-upload-input-group">
                                    <label htmlFor="upload-description" className="event-upload-label">
                                        Description
                                    </label>
                                    <textarea
                                        id="upload-description"
                                        className="event-upload-textarea"
                                        value={uploadDescription}
                                        onChange={(e) => setUploadDescription(e.target.value)}
                                        placeholder="Enter description (optional)"
                                        rows="3"
                                        disabled={uploading}
                                    />
                                </div>

                                <div className="event-upload-input-group">
                                    <label htmlFor="upload-file" className="event-upload-label">
                                        Excel File <span className="event-required">*</span>
                                    </label>
                                    <div className="event-upload-file-area">
                                        <input
                                            type="file"
                                            id="upload-file"
                                            ref={fileInputRef}
                                            className="event-upload-file-input"
                                            accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                            onChange={handleFileSelect}
                                            disabled={uploading}
                                        />
                                        <div className="event-upload-file-drop">
                                            {uploadFile ? (
                                                <div className="event-upload-file-selected">
                                                    <FaFileExcel className="event-file-icon" />
                                                    <div className="event-upload-file-info">
                                                        <span className="event-upload-file-name">{uploadFile.name}</span>
                                                        <span className="event-upload-file-size">
                                                            {(uploadFile.size / 1024).toFixed(2)} KB
                                                        </span>
                                                    </div>
                                                    {!uploading && (
                                                        <button
                                                            type="button"
                                                            className="event-upload-file-remove"
                                                            onClick={() => {
                                                                setUploadFile(null);
                                                                if (fileInputRef.current) {
                                                                    fileInputRef.current.value = '';
                                                                }
                                                            }}
                                                        >
                                                            <FaTimes />
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <>
                                                    <FaCloudUploadAlt className="event-upload-icon" />
                                                    <p className="event-upload-file-text">
                                                        Click to browse or drag & drop Excel file
                                                    </p>
                                                    <p className="event-upload-file-types">
                                                        Supports .xls, .xlsx (Max 10MB)
                                                    </p>
                                                    <button
                                                        type="button"
                                                        className="event-upload-browse-button"
                                                        onClick={() => fileInputRef.current?.click()}
                                                        disabled={uploading}
                                                    >
                                                        Browse Files
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {uploadError && (
                                    <div className="event-upload-error-message">
                                        {uploadError}
                                    </div>
                                )}
                            </div>

                            <div className="event-upload-actions">
                                <button
                                    type="button"
                                    className="event-upload-cancel-button"
                                    onClick={handleCloseUploadModal}
                                    disabled={uploading}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="event-upload-submit-button"
                                    onClick={handleUploadSubmit}
                                    disabled={uploading || !uploadTitle.trim() || !uploadFile}
                                >
                                    {uploading ? (
                                        <>
                                            <span className="event-upload-spinner"></span>
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <FaCloudUploadAlt /> Upload Guest List
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Excel Modal */}
            {showViewModal && selectedFile && (
                <div className="event-modal-overlay event-excel-modal-overlay">
                    <div className="event-modal event-excel-modal">
                        <div className="event-excel-modal-header">
                            <div className="event-excel-header-left">
                                <button
                                    className="event-excel-export-button"
                                    onClick={handleExportPDF}
                                    title="Export as PDF"
                                >
                                    <FaDownload /> Export PDF
                                </button>
                            </div>
                            <div className="event-excel-header-right">
                                <button
                                    className="event-modal-close"
                                    onClick={handleCloseModal}
                                    title="Close"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        </div>

                        <div className="event-excel-modal-content">
                            <div className="event-excel-search-container">
                                <input
                                    type="text"
                                    className="event-excel-search-input"
                                    placeholder="Search guests..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                                <span className="event-excel-search-count">
                                    {filteredData.length} guests found
                                </span>
                            </div>

                            <div className="event-excel-table-wrapper">
                                <table className="event-excel-modal-table">
                                    <thead>
                                        <tr>
                                            {columnHeaders.map((header, index) => (
                                                <th key={index} className="event-excel-modal-table-header">
                                                    {header}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedData.length === 0 ? (
                                            <tr>
                                                <td colSpan={columnHeaders.length} className="event-excel-modal-no-data">
                                                    No guests found
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedData.map((row, rowIndex) => (
                                                <tr key={rowIndex} className="event-excel-modal-table-row">
                                                    {Object.values(row).map((cell, cellIndex) => (
                                                        <td key={cellIndex} className="event-excel-modal-table-cell">
                                                            {cell || '-'}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {totalPages > 1 && (
                                <div className="event-excel-modal-pagination">
                                    <div className="event-excel-page-info">
                                        Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredData.length)}
                                        of {filteredData.length} guests
                                    </div>
                                    <div className="event-excel-page-buttons">
                                        <button
                                            className="event-excel-page-button"
                                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                            disabled={currentPage === 1}
                                        >
                                            Previous
                                        </button>

                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            let pageNum;
                                            if (totalPages <= 5) {
                                                pageNum = i + 1;
                                            } else if (currentPage <= 3) {
                                                pageNum = i + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + i;
                                            } else {
                                                pageNum = currentPage - 2 + i;
                                            }

                                            return (
                                                <button
                                                    key={pageNum}
                                                    className={`event-excel-page-button ${pageNum === currentPage ? 'event-excel-page-button-active' : ''}`}
                                                    onClick={() => setCurrentPage(pageNum)}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}

                                        <button
                                            className="event-excel-page-button"
                                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                            disabled={currentPage === totalPages}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GuestListCustomer;