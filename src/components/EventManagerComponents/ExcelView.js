import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaDownload, FaPrint } from 'react-icons/fa';
import '../../components/EventManagerComponents/CommonEventCss.css';

const ExcelView = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { excelFile } = location.state || {};
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const rowsPerPage = 20;

    if (!excelFile) {
        return (
            <div className="event-todo-container">
                <div className="event-error-message">
                    No Excel data found. Please go back and select a valid Excel file.
                </div>
                <button 
                    className="event-cancel-button"
                    onClick={() => navigate('/excel-list')}
                    style={{ marginTop: '20px' }}
                >
                    Go Back
                </button>
            </div>
        );
    }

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

    // Get column names from the first row of data
    const getColumnHeaders = () => {
        if (!excelFile.data_json || excelFile.data_json.length === 0) {
            return ['Serial', 'Guest Name', 'Phone', 'Email', 'Address', 'RSVP Status', 'Guest Count', 'Notes'];
        }
        
        const firstRow = excelFile.data_json[0];
        return Object.keys(firstRow).map(key => {
            // Map column names to friendly names
            const columnMapping = {
                'colA': 'Serial',
                'colB': 'Guest Name', 
                'colC': 'Phone',
                'colD': 'Email',
                'colE': 'Address',
                'colF': 'RSVP Status',
                'colG': 'Guest Count',
                'colH': 'Notes',
                'colI': 'Extra Column'
            };
            return columnMapping[key] || key;
        });
    };

    // Filter data based on search term
    const filteredData = excelFile.data_json?.filter(row => {
        if (!searchTerm) return true;
        
        return Object.values(row).some(value => 
            String(value).toLowerCase().includes(searchTerm.toLowerCase())
        );
    }) || [];

    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    const startIndex = (currentPage - 1) * rowsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
    };

    const columnHeaders = getColumnHeaders();

    return (
        <div className="event-todo-container">
            <div className="event-excel-header">
                <button 
                    className="event-back-button"
                    onClick={() => navigate('/excel-list')}
                >
                    <FaArrowLeft /> Back
                </button>
                
                <div className="event-excel-title-section">
                    <h1 className="event-excel-title">{excelFile.title}</h1>
                    <p className="event-excel-description">{excelFile.description}</p>
                    <div className="event-excel-meta">
                        <span className="event-excel-meta-item">
                            Created: {formatDate(excelFile.createdAt)}
                        </span>
                        <span className="event-excel-meta-item">
                            Updated: {formatDate(excelFile.updatedAt)}
                        </span>
                        <span className="event-excel-meta-item">
                            Total Rows: {excelFile.data_json?.length || 0}
                        </span>
                    </div>
                </div>

                <div className="event-excel-actions">
                    <button 
                        className="event-print-button"
                        onClick={handlePrint}
                        title="Print"
                    >
                        <FaPrint /> Print
                    </button>
                    <button 
                        className="event-export-button"
                        onClick={handleExport}
                        title="Export"
                    >
                        <FaDownload /> Export
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="event-search-container">
                <input
                    type="text"
                    className="event-search-input"
                    placeholder="Search in Excel data..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                />
                <span className="event-search-count">
                    {filteredData.length} rows found
                </span>
            </div>

            {/* Excel Data Table */}
            <div className="event-excel-table-container">
                <table className="event-excel-table">
                    <thead>
                        <tr>
                            {columnHeaders.map((header, index) => (
                                <th key={index} className="event-excel-table-header">
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td colSpan={columnHeaders.length} className="event-excel-no-data">
                                    No data found
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map((row, rowIndex) => (
                                <tr key={rowIndex} className="event-excel-table-row">
                                    {Object.values(row).map((cell, cellIndex) => (
                                        <td key={cellIndex} className="event-excel-table-cell">
                                            {cell || '-'}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="event-pagination">
                    <div className="event-page-info">
                        Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredData.length)} 
                        of {filteredData.length} rows
                    </div>
                    <div className="event-page-buttons">
                        <button
                            className="event-page-button"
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
                                    className={`event-page-button ${pageNum === currentPage ? 'event-page-button-active' : ''}`}
                                    onClick={() => setCurrentPage(pageNum)}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                        
                        <button
                            className="event-page-button"
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExcelView;