import React, { useState, useRef, useEffect } from "react";
import '../../containers/BugReport/BugReport.css';
import { submitBugReport } from "../../api/api";

const BugReport = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        bugType: "",
        description: "",
        url: "",
        browser: ""
    });
    
    const [files, setFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [errors, setErrors] = useState({});
    
    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);

    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ""
            }));
        }
    };

    // Handle file selection
    const handleFileSelect = (e) => {
        const selectedFiles = Array.from(e.target.files);
        addFiles(selectedFiles);
    };

    // Add files to state
    const addFiles = (newFiles) => {
        const validFiles = newFiles.filter(file => {
            // Validate file type
            if (!file.type.match("image.*")) {
                alert(`File "${file.name}" is not an image. Please upload only image files.`);
                return false;
            }
            
            // Validate file size (5MB max)
            if (file.size > 5 * 1024 * 1024) {
                alert(`File "${file.name}" is too large. Maximum file size is 5MB.`);
                return false;
            }
            
            return true;
        });
        
        // Limit to 5 files
        const totalFiles = files.length + validFiles.length;
        if (totalFiles > 5) {
            alert("Maximum 5 files allowed. Please remove some files before adding more.");
            return;
        }
        
        setFiles(prev => [...prev, ...validFiles]);
    };

    // Remove file
    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Format file size
    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + " bytes";
        else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
        else return (bytes / 1048576).toFixed(1) + " MB";
    };

    // Handle drag and drop events
    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        
        const droppedFiles = Array.from(e.dataTransfer.files);
        addFiles(droppedFiles);
    };

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = (textareaRef.current.scrollHeight) + "px";
        }
    }, [formData.description]);

    // Form validation
    const validateForm = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formData.name.trim()) newErrors.name = "Please enter your name";
        if (!emailRegex.test(formData.email)) newErrors.email = "Please enter a valid email address";
        if (!formData.subject.trim()) newErrors.subject = "Please provide a brief summary";
        if (!formData.bugType) newErrors.bugType = "Please select a bug type";
        if (!formData.description.trim()) newErrors.description = "Please provide a detailed description";
        if (files.length === 0) newErrors.files = "Please upload at least one screenshot";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            // Create FormData object for file upload
            const formDataToSend = new FormData();
            
            // Add form data according to API requirements
            formDataToSend.append("name", formData.name.trim());
            formDataToSend.append("email", formData.email.trim());
            formDataToSend.append("summary", formData.subject.trim());
            formDataToSend.append("bug_type", formData.bugType);
            formDataToSend.append("description", formData.description.trim());
            
            // Add optional fields if they exist
            if (formData.url.trim()) {
                formDataToSend.append("page_url", formData.url.trim());
            } else {
                formDataToSend.append("page_url", "");
            }
            
            if (formData.browser.trim()) {
                formDataToSend.append("browser_version", formData.browser.trim());
            } else {
                formDataToSend.append("browser_version", "");
            }
            
            // Add files as screenshots array
            files.forEach((file) => {
                formDataToSend.append("screenshots[]", file);
            });

            // Call the API function
            const response = await submitBugReport(formDataToSend);
            
            // Show success message
            setShowSuccess(true);
            
            // Reset form after 3 seconds
            setTimeout(() => {
                setFormData({
                    name: "",
                    email: "",
                    subject: "",
                    bugType: "",
                    description: "",
                    url: "",
                    browser: ""
                });
                setFiles([]);
                setShowSuccess(false);
                setIsSubmitting(false);
            }, 3000);

        } catch (error) {
            console.error("Error submitting bug report:", error);
            
            // Show specific error message if available from API
            if (error.response?.data?.message) {
                alert(`Error: ${error.response.data.message}`);
            } else if (error.response?.data?.errors) {
                // Handle validation errors from Laravel
                const errorMessages = Object.values(error.response.data.errors).flat();
                alert(`Please fix the following errors:\n\n${errorMessages.join('\n')}`);
            } else {
                alert("There was an error submitting your bug report. Please try again.");
            }
            
            setIsSubmitting(false);
        }
    };

    return (
        <div className="eventdia-bug-report-reset">
            <style>{`
                .eventdia-bug-report-optional {
                    color: #7f8c8d;
                    font-weight: normal;
                    font-size: 0.9em;
                }
            `}</style>
            
            <main className="eventdia-bug-report-container">
                <div className="eventdia-bug-report-page-title">
                    <h2 className="eventdia-bug-report-title">Report a Bug</h2>
                    <p className="eventdia-bug-report-subtitle">
                        Found an issue with Eventdia? Let us know! Your feedback helps us improve the platform for everyone.
                    </p>
                </div>
                
                <div className="eventdia-bug-report-layout">
                    <div className="eventdia-bug-report-form-section">
                        <div className="eventdia-bug-report-form-header">
                            <i className="fas fa-bug eventdia-bug-report-form-icon"></i>
                            <h3 className="eventdia-bug-report-form-title">Bug Report Form</h3>
                        </div>
                        
                        <form onSubmit={handleSubmit} id="eventdiaBugReportForm">
                            {/* Name and Email */}
                            <div className="eventdia-bug-report-form-row">
                                <div className="eventdia-bug-report-form-group">
                                    <label htmlFor="name" className="eventdia-bug-report-label eventdia-bug-report-required">
                                        Your Name
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        className="eventdia-bug-report-input"
                                        placeholder="Enter your full name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        disabled={isSubmitting}
                                    />
                                    {errors.name && (
                                        <div className="eventdia-bug-report-error" style={{ display: "block" }}>
                                            {errors.name}
                                        </div>
                                    )}
                                </div>
                                
                                <div className="eventdia-bug-report-form-group">
                                    <label htmlFor="email" className="eventdia-bug-report-label eventdia-bug-report-required">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        className="eventdia-bug-report-input"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        disabled={isSubmitting}
                                    />
                                    {errors.email && (
                                        <div className="eventdia-bug-report-error" style={{ display: "block" }}>
                                            {errors.email}
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Bug Summary */}
                            <div className="eventdia-bug-report-form-group">
                                <label htmlFor="subject" className="eventdia-bug-report-label eventdia-bug-report-required">
                                    Bug Summary
                                </label>
                                <input
                                    type="text"
                                    id="subject"
                                    name="subject"
                                    className="eventdia-bug-report-input"
                                    placeholder="Briefly describe the issue"
                                    value={formData.subject}
                                    onChange={handleInputChange}
                                    disabled={isSubmitting}
                                />
                                {errors.subject && (
                                    <div className="eventdia-bug-report-error" style={{ display: "block" }}>
                                        {errors.subject}
                                    </div>
                                )}
                            </div>
                            
                            {/* Bug Type - Map to API field values */}
                            <div className="eventdia-bug-report-form-group">
                                <label htmlFor="bugType" className="eventdia-bug-report-label eventdia-bug-report-required">
                                    Bug Type
                                </label>
                                <select
                                    id="bugType"
                                    name="bugType"
                                    className="eventdia-bug-report-select"
                                    value={formData.bugType}
                                    onChange={handleInputChange}
                                    disabled={isSubmitting}
                                >
                                    <option value="">Select bug type</option>
                                    <option value="functional">Functional Issue</option>
                                    <option value="ui">User Interface Problem</option>
                                    <option value="performance">Performance Problem</option>
                                    <option value="other">Other</option>
                                </select>
                                {errors.bugType && (
                                    <div className="eventdia-bug-report-error" style={{ display: "block" }}>
                                        {errors.bugType}
                                    </div>
                                )}
                            </div>
                            
                            {/* Bug Description */}
                            <div className="eventdia-bug-report-form-group">
                                <label htmlFor="description" className="eventdia-bug-report-label eventdia-bug-report-required">
                                    Detailed Description
                                </label>
                                <textarea
                                    ref={textareaRef}
                                    id="description"
                                    name="description"
                                    className="eventdia-bug-report-textarea"
                                    placeholder="Please provide detailed steps to reproduce the bug, what you expected to happen, and what actually happened."
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    disabled={isSubmitting}
                                />
                                {errors.description && (
                                    <div className="eventdia-bug-report-error" style={{ display: "block" }}>
                                        {errors.description}
                                    </div>
                                )}
                            </div>
                            
                            {/* Screenshot Upload */}
                            <div className="eventdia-bug-report-form-group">
                                <label className="eventdia-bug-report-label eventdia-bug-report-required">
                                    Screenshots
                                </label>
                                <div
                                    className={`eventdia-bug-report-file-upload ${isDragging ? "drag-over" : ""}`}
                                    onDragEnter={handleDragEnter}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <i className="fas fa-cloud-upload-alt eventdia-bug-report-file-upload-icon"></i>
                                    <p className="eventdia-bug-report-file-upload-text">
                                        Drag and drop your screenshots here or click to browse
                                    </p>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        id="eventdiaFileInput"
                                        className="eventdia-bug-report-file-input"
                                        accept="image/*"
                                        multiple
                                        onChange={handleFileSelect}
                                        disabled={isSubmitting}
                                    />
                                    <label htmlFor="eventdiaFileInput" className="eventdia-bug-report-file-btn">
                                        Choose Files
                                    </label>
                                    <p className="eventdia-bug-report-file-upload-text">
                                        Upload at least one screenshot (Max 5 files, 5MB each)
                                    </p>
                                </div>
                                {errors.files && (
                                    <div className="eventdia-bug-report-error" style={{ display: "block" }}>
                                        {errors.files}
                                    </div>
                                )}
                                <div className="eventdia-bug-report-file-list">
                                    {files.map((file, index) => (
                                        <div key={index} className="eventdia-bug-report-file-item">
                                            <div className="eventdia-bug-report-file-info">
                                                <i className="fas fa-file-image eventdia-bug-report-file-icon"></i>
                                                <span className="eventdia-bug-report-file-name">{file.name}</span>
                                                <span className="eventdia-bug-report-file-size">
                                                    {formatFileSize(file.size)}
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                className="eventdia-bug-report-file-remove"
                                                onClick={() => removeFile(index)}
                                                disabled={isSubmitting}
                                            >
                                                <i className="fas fa-times"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Optional Fields */}
                            <div className="eventdia-bug-report-form-row">
                                <div className="eventdia-bug-report-form-group">
                                    <label htmlFor="url" className="eventdia-bug-report-label">
                                        URL/Page where bug occurred <span className="eventdia-bug-report-optional">(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="url"
                                        name="url"
                                        className="eventdia-bug-report-input"
                                        placeholder="https://example.com/page"
                                        value={formData.url}
                                        onChange={handleInputChange}
                                        disabled={isSubmitting}
                                    />
                                </div>
                                
                                <div className="eventdia-bug-report-form-group">
                                    <label htmlFor="browser" className="eventdia-bug-report-label">
                                        Browser & Version <span className="eventdia-bug-report-optional">(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="browser"
                                        name="browser"
                                        className="eventdia-bug-report-input"
                                        placeholder="e.g., Chrome 114, Firefox 102"
                                        value={formData.browser}
                                        onChange={handleInputChange}
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>
                            
                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="eventdia-bug-report-submit-btn"
                                disabled={isSubmitting}
                            >
                                <i className="fas fa-paper-plane"></i>
                                {isSubmitting ? "Submitting..." : "Submit Bug Report"}
                            </button>
                            
                            {/* Success Message */}
                            {showSuccess && (
                                <div className="eventdia-bug-report-success-message" style={{ display: "block" }}>
                                    <i className="fas fa-check-circle eventdia-bug-report-success-icon"></i>
                                    <h3>Bug Report Submitted Successfully!</h3>
                                    <p>Thank you for helping us improve Eventdia. We've received your report and our team will review it shortly.</p>
                                    <p>You'll receive a confirmation email at the address you provided.</p>
                                </div>
                            )}
                        </form>
                    </div>
                    
                    {/* Info Sidebar */}
                    <div className="eventdia-bug-report-info-sidebar">
                        <div className="eventdia-bug-report-info-box">
                            <h4 className="eventdia-bug-report-info-title">
                                <i className="fas fa-lightbulb eventdia-bug-report-info-icon"></i>
                                Before Reporting
                            </h4>
                            <p className="eventdia-bug-report-info-text">
                                Make sure you're using the latest version of Eventdia.
                            </p>
                        </div>
                        
                        <div className="eventdia-bug-report-info-box">
                            <h4 className="eventdia-bug-report-info-title">
                                <i className="fas fa-list-check eventdia-bug-report-info-icon"></i>
                                What to Include
                            </h4>
                            <ul className="eventdia-bug-report-info-list">
                                <li className="eventdia-bug-report-info-item">
                                    <i className="fas fa-check eventdia-bug-report-info-item-icon"></i>
                                    Steps to reproduce the bug
                                </li>
                                <li className="eventdia-bug-report-info-item">
                                    <i className="fas fa-check eventdia-bug-report-info-item-icon"></i>
                                    Expected vs actual results
                                </li>
                                <li className="eventdia-bug-report-info-item">
                                    <i className="fas fa-check eventdia-bug-report-info-item-icon"></i>
                                    Screenshots if possible
                                </li>
                                <li className="eventdia-bug-report-info-item">
                                    <i className="fas fa-check eventdia-bug-report-info-item-icon"></i>
                                    Browser and device details
                                </li>
                            </ul>
                        </div>
                        
                        <div className="eventdia-bug-report-info-box">
                            <h4 className="eventdia-bug-report-info-title">
                                <i className="fas fa-clock eventdia-bug-report-info-icon"></i>
                                Response Time
                            </h4>
                            <p className="eventdia-bug-report-info-text">
                                Our team typically responds to bug reports within 2-3 business days. Critical issues are prioritized for faster resolution.
                            </p>
                        </div>
                        
                        <div className="eventdia-bug-report-info-box">
                            <h4 className="eventdia-bug-report-info-title">
                                <i className="fas fa-headset eventdia-bug-report-info-icon"></i>
                                Need Immediate Help?
                            </h4>
                            <p className="eventdia-bug-report-info-text">
                                If you're experiencing a critical issue preventing you from using Eventdia, please contact our support team directly for immediate assistance.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default BugReport;