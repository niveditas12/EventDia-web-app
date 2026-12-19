// import React, { useState, useEffect } from "react";
// import '../../src/containers/Planner/Planner.css';
// import { getAllCategories, getLocations, getMarketplaceListings, submitEventPlanning } from "../api/api";
// import { getUser, getToken } from "../utils/auth";

// const EventPlanningForm = () => {
//     const [currentStep, setCurrentStep] = useState(0);
//     const [formData, setFormData] = useState({
//         userType: '',
//         eventType: '',
//         eventDate: '',
//         guestCount: '',
//         budget: '',
//         location: '',
//         specialRequirements: '',
//         vendorCategories: [],
//         otherServicesDetails: '',
//         preferredVendors: [],
//         contactName: '',
//         contactEmail: '',
//         contactPhone: '',
//         contactCompany: ''
//     });
//     const [searchTerm, setSearchTerm] = useState('');
//     const [selectedUserType, setSelectedUserType] = useState('');
//     const [selectedCategories, setSelectedCategories] = useState([]);
//     const [selectedVendors, setSelectedVendors] = useState([]);
//     const [showOtherServices, setShowOtherServices] = useState(false);
//     const [locations, setLocations] = useState([]);
//     const [locationsLoading, setLocationsLoading] = useState(true);
//     const [selectedLocation, setSelectedLocation] = useState("");
//     const [categories, setCategories] = useState([]);
//     const [categoriesLoading, setCategoriesLoading] = useState(true);
//     const [selectedTab, setSelectedTab] = useState('all');
//     const [vendors, setVendors] = useState([]);
//     const [vendorsLoading, setVendorsLoading] = useState(false);
//     const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [validationErrors, setValidationErrors] = useState({});

//     useEffect(() => {
//         const userData = getUser();
//         if (userData) {
//             setIsUserLoggedIn(true);
//             setFormData(prev => ({
//                 ...prev,
//                 contactName: userData.name || '',
//                 contactEmail: userData.email || '',
//                 contactPhone: userData.phone || ''
//             }));
//         }
//     }, []);

//     const fetchCategories = async () => {
//         try {
//             setCategoriesLoading(true);
//             const response = await getAllCategories();

//             if (response.success && response.data && response.data.items) {
//                 setCategories(response.data.items);
//             } else {
//                 setCategories([]);
//             }
//         } catch (error) {
//             console.error("Error fetching categories:", error);
//             setCategories([]);
//         } finally {
//             setCategoriesLoading(false);
//         }
//     };

//     const fetchVendors = async () => {
//         try {
//             setVendorsLoading(true);
//             const response = await getMarketplaceListings();

//             if (response.status && response.items) {
//                 const transformedVendors = response.items.map(vendor => ({
//                     id: vendor.id,
//                     name: vendor.user.bussness_name,
//                     category: vendor.category_ids,
//                     rating: vendor.avgRating || 4.0,
//                     title: vendor.title,
//                     short_description: vendor.short_description,
//                     feature_image_url: vendor.feature_image_url,
//                     starting_price: vendor.starting_price,
//                     location: vendor.location?.title,
//                     originalData: vendor
//                 }));
//                 setVendors(transformedVendors);
//             } else {
//                 setVendors([]);
//             }
//         } catch (error) {
//             console.error("Error fetching vendors:", error);
//             setVendors([]);
//         } finally {
//             setVendorsLoading(false);
//         }
//     };

//     const fetchLocations = async () => {
//         try {
//             setLocationsLoading(true);
//             const response = await getLocations();

//             if (response.success && response.data && response.data.items) {
//                 setLocations(response.data.items);
//             } else {
//                 setLocations([]);
//             }
//         } catch (error) {
//             console.error("Error fetching locations:", error);
//             setLocations([]);
//         } finally {
//             setLocationsLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchCategories();
//         fetchVendors();
//         fetchLocations();
//     }, []);

//     useEffect(() => {
//         updateProgressBar();
//     }, [currentStep]);

//     useEffect(() => {
//         setShowOtherServices(selectedCategories.includes('other'));
//     }, [selectedCategories]);

//     const updateProgressBar = () => {
//     };

//     const handleNextStep = () => {
//         setValidationErrors({});
//         if (validateStep(currentStep)) {
//             setCurrentStep(prev => Math.min(prev + 1, 4));
//         }
//     };

//     const handlePrevStep = () => {
//         setValidationErrors({});
//         setCurrentStep(prev => Math.max(prev - 1, 0));
//     };

//     const validateStep = (step) => {
//         let isValid = true;
//         const errors = {};

//         switch (step) {
//             case 0:
//                 if (!selectedUserType) {
//                     errors.userType = "Please select a user type";
//                     isValid = false;
//                 }
//                 break;
//             case 1:
//                 if (!formData.eventType) errors.eventType = "Please select an event type";
//                 if (!formData.eventDate) errors.eventDate = "Please select an event date";
//                 if (!formData.guestCount) errors.guestCount = "Please enter the number of guests";
//                 if (!formData.budget) errors.budget = "Please select a budget range";
//                 if (!formData.location) errors.location = "Please select a location";
//                 isValid = Object.keys(errors).length === 0;
//                 break;
//             case 2:
//                 if (selectedCategories.length === 0) {
//                     errors.vendorCategories = "Please select at least one vendor category";
//                     isValid = false;
//                 }
//                 break;
//             case 3:
//                 if (selectedVendors.length === 0) {
//                     errors.preferredVendors = "Please select at least one vendor";
//                     isValid = false;
//                 }
//                 break;
//             case 4:
//                 if (!formData.contactName) errors.contactName = "Please enter your name";
//                 if (!formData.contactEmail) errors.contactEmail = "Please enter your email";
//                 if (!formData.contactPhone) errors.contactPhone = "Please enter your phone number";
//                 isValid = Object.keys(errors).length === 0;
//                 break;
//             default:
//                 break;
//         }

//         setValidationErrors(errors);
//         return isValid;
//     };
//     const handleUserTypeSelect = (userType) => {
//         setSelectedUserType(userType);
//         setFormData(prev => ({ ...prev, userType }));

//         // Clear userType validation error
//         if (validationErrors.userType) {
//             setValidationErrors(prev => {
//                 const newErrors = { ...prev };
//                 delete newErrors.userType;
//                 return newErrors;
//             });
//         }
//     };

//     const handleInputChange = (e) => {
//         const { name, value } = e.target;
//         setFormData(prev => ({ ...prev, [name]: value }));

//         // Clear validation error for this field when user starts typing
//         if (validationErrors[name]) {
//             setValidationErrors(prev => {
//                 const newErrors = { ...prev };
//                 delete newErrors[name];
//                 return newErrors;
//             });
//         }
//     };
//     const handleCategoryToggle = (category) => {
//         setSelectedCategories(prev => {
//             let newCategories;
//             if (prev.includes(category)) {
//                 newCategories = prev.filter(c => c !== category);
//             } else {
//                 newCategories = [...prev, category];
//             }
//             setFormData(prevData => ({ ...prevData, vendorCategories: newCategories }));

//             // Clear vendorCategories validation error when at least one category is selected
//             if (newCategories.length > 0 && validationErrors.vendorCategories) {
//                 setValidationErrors(prev => {
//                     const newErrors = { ...prev };
//                     delete newErrors.vendorCategories;
//                     return newErrors;
//                 });
//             }

//             return newCategories;
//         });
//     };

//     const handleVendorToggle = (vendor) => {
//         setSelectedVendors(prev => {
//             let newVendors;
//             if (prev.find(v => v.id === vendor.id)) {
//                 newVendors = prev.filter(v => v.id !== vendor.id);
//             } else {
//                 newVendors = [...prev, vendor];
//             }
//             setFormData(prevData => ({ ...prevData, preferredVendors: newVendors }));

//             // Clear preferredVendors validation error when at least one vendor is selected
//             if (newVendors.length > 0 && validationErrors.preferredVendors) {
//                 setValidationErrors(prev => {
//                     const newErrors = { ...prev };
//                     delete newErrors.preferredVendors;
//                     return newErrors;
//                 });
//             }

//             return newVendors;
//         });
//     };


//     const handleLocationChange = (e) => {
//         const { name, value } = e.target;
//         setSelectedLocation(value);
//         setFormData(prev => ({ ...prev, [name]: value }));

//         // Clear location validation error
//         if (validationErrors.location) {
//             setValidationErrors(prev => {
//                 const newErrors = { ...prev };
//                 delete newErrors.location;
//                 return newErrors;
//             });
//         }
//     };
//     const eventTypes = [
//         { value: "wedding", label: "Wedding" },
//         { value: "corporate", label: "Corporate Event" },
//         { value: "birthday", label: "Birthday Party" },
//         { value: "anniversary", label: "Anniversary" },
//         { value: "conference", label: "Conference" },
//         { value: "exhibition", label: "Exhibition" },
//         { value: "social", label: "Social Gathering" },
//         { value: "engagement", label: "Engagement" },
//         { value: "baby-shower", label: "Baby Shower" },
//         { value: "reunion", label: "Reunion" },
//         { value: "product-launch", label: "Product Launch" },
//         { value: "seminar", label: "Seminar" },
//         { value: "workshop", label: "Workshop" },
//         { value: "fashion-show", label: "Fashion Show" },
//         { value: "charity-event", label: "Charity Event" },
//         { value: "award-ceremony", label: "Award Ceremony" }
//     ];

//     const sortedEventTypes = [...eventTypes].sort((a, b) =>
//         b.label.localeCompare(a.label)
//     );


//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setValidationErrors({});
//         if (!validateStep(4)) {
//             return;
//         }

//         setIsSubmitting(true);

//         try {
//             console.log("Vendor object:", formData.preferredVendors[0]);
//             const submissionData = {
//                 user_type: formData.userType,
//                 event_type: formData.eventType,
//                 event_date: formData.eventDate,
//                 guest_count: parseInt(formData.guestCount),
//                 budget: formData.budget,
//                 location: formData.location,
//                 special_requirements: formData.specialRequirements,

//                 vendor_categories: formData.vendorCategories,
//                 other_services_details: formData.otherServicesDetails,
//                 preferred_vendors: formData.preferredVendors.map(
//                     vendor => vendor.originalData?.user_id
//                 ).filter(Boolean),

//                 contact_name: formData.contactName,
//                 contact_email: formData.contactEmail,
//                 contact_phone: formData.contactPhone,
//                 contact_company: formData.contactCompany,

//                 submission_date: new Date().toISOString(),
//                 user_id: getUser()?.id || null,
//                 user_logged_in: isUserLoggedIn,
//                 status: 'submitted'
//             };

//             const response = await submitEventPlanning(submissionData);

//             if (response.success) {
//                 alert('Thank you for your event planning request! We will contact you soon.');

//                 setCurrentStep(0);
//                 setFormData({
//                     userType: '',
//                     eventType: '',
//                     eventDate: '',
//                     guestCount: '',
//                     budget: '',
//                     location: '',
//                     specialRequirements: '',
//                     vendorCategories: [],
//                     otherServicesDetails: '',
//                     preferredVendors: [],
//                     contactName: '',
//                     contactEmail: '',
//                     contactPhone: '',
//                     contactCompany: ''
//                 });
//                 setSelectedUserType('');
//                 setSelectedCategories([]);
//                 setSelectedVendors([]);
//                 setValidationErrors({});
//             } else {
//                 throw new Error(response.message || 'Failed to submit event');
//             }

//         } catch (error) {
//             console.error('Error submitting event:', error);
//             let errorMessage = 'Sorry, there was an error submitting your event request. Please try again.';

//             if (error.response?.data?.message) {
//                 errorMessage = error.response.data.message;
//             } else if (error.message) {
//                 errorMessage = error.message;
//             }

//             alert(errorMessage);
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     const renderStepIndicator = (stepNumber, title) => (
//         <div className={`steps ${currentStep >= stepNumber ? 'active' : ''}`} id={`step-${stepNumber}-indicator`}>
//             <div className="step-numbers">{stepNumber + 1}</div>
//             <div className="step-title">{title}</div>
//         </div>
//     );

//     const renderUserTypeOption = (type, icon, title, description) => (
//         <div
//             className={`user-type-option ${selectedUserType === type ? 'selected' : ''}`}
//             data-user-type={type}
//             onClick={() => handleUserTypeSelect(type)}
//         >
//             <i className={icon}></i>
//             <h4>{title}</h4>
//             <p>{description}</p>
//         </div>
//     );

//     const renderVendorCategory = (id, category, icon, label) => (
//         <div
//             className={`planner-vendor-category ${selectedCategories.includes(category) ? 'selected' : ''}`}
//             data-category={category}
//             onClick={() => handleCategoryToggle(category)}
//         >
//             <input
//                 type="checkbox"
//                 id={id}
//                 name="vendor-categories"
//                 value={category}
//                 checked={selectedCategories.includes(category)}
//                 readOnly
//                 className="vendor-category-checkbox"
//             />
//             <i className={`${icon} planner-vendor-category-icon`}></i>
//             <label htmlFor={id}>{label}</label>
//         </div>
//     );

//     const renderVendorGrid = () => {
//         if (vendorsLoading) {
//             return (
//                 <div className="text-center py-4">
//                     {/* <div className="text-sm text-gray-500">Loading vendors...</div> */}
//                 </div>
//             );
//         }

//         const filteredVendors = vendors.filter(vendor => {
//             const categoryMatch = selectedTab === 'all' ? true :
//                 selectedTab === 'other' ? vendor?.category === 'other' :
//                     vendor?.category === selectedTab;

//             const searchMatch = searchTerm === '' ? true :
//                 (vendor?.name && vendor.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
//                 (vendor?.short_description && vendor.short_description.toLowerCase().includes(searchTerm.toLowerCase())) ||
//                 (vendor?.title && vendor.title.toLowerCase().includes(searchTerm.toLowerCase()));

//             return categoryMatch && searchMatch;
//         });

//         if (filteredVendors.length === 0) {
//             return (
//                 <div className="text-center py-4">
//                     <div className="text-sm text-gray-500">No vendors found in this category</div>
//                 </div>
//             );
//         }

//         return (
//             <div className="vendor-grid" id="vendor-list">
//                 {filteredVendors.map(vendor => {
//                     const vendorCategory = categories.find(cat => cat.id.toString() === vendor.category);
//                     return (
//                         <div
//                             key={vendor.id}
//                             className={`planner-vendor-card ${selectedVendors.find(v => v.id === vendor.id) ? 'selected' : ''}`}
//                             onClick={() => handleVendorToggle(vendor)}
//                         >
//                             {vendor.feature_image_url && (
//                                 <div className="planner-vendor-image">
//                                     <img src={vendor.feature_image_url} alt={vendor.name} loading="lazy"
//                                         decoding="async" />
//                                 </div>
//                             )}
//                             <div className="planner-vendor-info">
//                                 <h5>{vendor.name}</h5>
//                                 <p className="planner-vendor-category">
//                                     {vendorCategory ? vendorCategory.title : 'Other Services'}
//                                 </p>
//                                 <div className="vendor-rating">
//                                     <i className="fas fa-star"></i>
//                                     <span>{vendor.rating}</span>
//                                 </div>
//                                 {vendor.short_description && (
//                                     <p className="vendor-description">{vendor.short_description}</p>
//                                 )}
//                                 {vendor.starting_price && (
//                                     <p className="planner-vendor-price">Starting from ₹{vendor.starting_price.toLocaleString()}</p>
//                                 )}
//                             </div>
//                         </div>
//                     );
//                 })}
//             </div>
//         );
//     };

//     return (
//         <section className="event-planner" id="event-planner">
//             <div className="container">
//                 <h2 className="section-title" style={{ textAlign: "center" }}>From Dream to Reality</h2>
//                 <p className="section-intro">
//                     Transform your event vision from dream to reality with a simple, guided process that helps you define your needs, explore trusted vendor options, and connect directly with professionals who ensure every detail is thoughtfully handled to create impact.
//                 </p>

//                 <div className="form-container" data-aos="fade-up">
//                     <div className="form-header">
//                         <h3>Event Planning Form</h3>
//                         <p>Fill in the following details and get a verified team of event professionals. </p>
//                     </div>

//                     <div className="progress-container">
//                         <div className="progress">
//                             <div
//                                 className="progress-bar"
//                                 id="progress-bar"
//                                 style={{ width: `${((currentStep + 1) / 5) * 100}%` }}
//                             ></div>
//                         </div>
//                         <div className="step-indicators">
//                             {renderStepIndicator(0, "User Type")}
//                             {renderStepIndicator(1, "Event Details")}
//                             {renderStepIndicator(2, "Vendor Categories")}
//                             {renderStepIndicator(3, "Preferred Vendors")}
//                             {renderStepIndicator(4, "Review & Submit")}
//                         </div>
//                     </div>

//                     <form id="event-planning-form" onSubmit={handleSubmit} style={{ textAlign: "left" }}>
//                         {/* Step 0: User Type */}
//                         <div className={`form-step ${currentStep === 0 ? 'active' : ''}`} id="step-0">
//                             <div className="user-type-selection">
//                                 <h3>Welcome to Eventdia Event Planning</h3>
//                                 <p>Our event planning services are designed to make your special occasions unforgettable. Please select your user type to get started with personalized event planning.</p>

//                                 {validationErrors.userType && (
//                                     <div className="validation-error">
//                                         <i className="fas fa-exclamation-circle"></i> {validationErrors.userType}
//                                     </div>
//                                 )}

//                                 <label className="form-label required">Select User Type</label>

//                                 <div className="user-type-options">
//                                     {renderUserTypeOption("individual", "fas fa-user", "Individual", "Planning your special moments like weddings, birthdays, and anniversaries, etc.")}
//                                     {renderUserTypeOption("corporate", "fas fa-building", "Corporate", "Organising business events, conferences, or product launches.")}
//                                     {renderUserTypeOption("event-planner", "fas fa-calendar-check", "Event Planner", "Professional event organisers seeking vendor partnerships.")}
//                                 </div>
//                             </div>

//                             <div className="form-actions">
//                                 <div></div>
//                                 <button type="button" className="btn btn-primary" onClick={handleNextStep}>
//                                     Next <i className="fas fa-arrow-right ml-2"></i>
//                                 </button>
//                             </div>
//                         </div>

//                         {/* Step 1: Event Details */}
//                         <div className={`form-step ${currentStep === 1 ? 'active' : ''}`} id="step-1">
//                             <div className="form-row">
//                                 <div className={`form-group ${validationErrors.eventType ? 'has-error' : ''}`}>
//                                     <label className="form-label required" htmlFor="event-type">Event Type</label>
//                                     <select
//                                         className="form-select"
//                                         id="event-type"
//                                         name="eventType"
//                                         value={formData.eventType}
//                                         onChange={handleInputChange}
//                                         required
//                                     >
//                                         <option value="" disabled>
//                                             Select Event Type
//                                         </option>

//                                         {sortedEventTypes.map(type => (
//                                             <option key={type.value} value={type.value}>
//                                                 {type.label}
//                                             </option>
//                                         ))}
//                                     </select>

//                                     {validationErrors.eventType && <div className="error-text">{validationErrors.eventType}</div>}
//                                 </div>

//                                 <div className={`form-group ${validationErrors.eventDate ? 'has-error' : ''}`}>
//                                     <label className="form-label required" htmlFor="event-date">
//                                         Event Date
//                                     </label>

//                                     <input
//                                         type="date"
//                                         className="form-control"
//                                         id="event-date"
//                                         name="eventDate"
//                                         value={formData.eventDate}
//                                         min={new Date().toISOString().split('T')[0]}
//                                         onChange={handleInputChange}
//                                         required
//                                     />

//                                     {validationErrors.eventDate && (
//                                         <div className="error-text">{validationErrors.eventDate}</div>
//                                     )}
//                                 </div>

//                             </div>

//                             <div className="form-row">
//                                 <div className={`form-group ${validationErrors.guestCount ? 'has-error' : ''}`}>
//                                     <label className="form-label required" htmlFor="guest-count">Number of Guests</label>
//                                     <input
//                                         type="number"
//                                         className="form-control"
//                                         id="guest-count"
//                                         name="guestCount"
//                                         min="1"
//                                         value={formData.guestCount}
//                                         onChange={handleInputChange}
//                                         placeholder="Approximate number of guests"
//                                         required
//                                     />
//                                     {validationErrors.guestCount && <div className="error-text">{validationErrors.guestCount}</div>}
//                                 </div>

//                                 <div className={`form-group ${validationErrors.budget ? 'has-error' : ''}`}>
//                                     <label className="form-label required" htmlFor="budget">Budget Range</label>
//                                     <select
//                                         className="form-select"
//                                         id="budget"
//                                         name="budget"
//                                         value={formData.budget}
//                                         onChange={handleInputChange}
//                                         required
//                                     >
//                                         <option value="" disabled>
//                                             Select Budget Range
//                                         </option>

//                                         <option value="500000">Under ₹5 Lacs</option>
//                                         <option value="500000-1000000">₹5 Lacs - ₹10 Lacs</option>
//                                         <option value="1000000-2500000">₹10 Lacs - ₹25 Lacs</option>
//                                         <option value="2500000-5000000">₹25 Lacs - ₹50 Lacs</option>
//                                         <option value="5000000-10000000">₹50 Lacs - ₹1 Cr</option>
//                                         <option value="10000000-50000000">₹1 Cr - ₹5 Crs</option>
//                                         <option value="50000000+">₹5 Crs+</option>
//                                     </select>
//                                     {validationErrors.budget && <div className="error-text">{validationErrors.budget}</div>}
//                                 </div>
//                             </div>

//                             <div className={`form-group ${validationErrors.location ? 'has-error' : ''}`}>
//                                 <label className="form-label required" htmlFor="location">Event Location</label>
//                                 {locationsLoading ? (
//                                     <div className="text-center py-2">
//                                         <div className="text-sm text-gray-500">Loading locations...</div>
//                                     </div>
//                                 ) : (
//                                     <select
//                                         className="form-select"
//                                         id="location"
//                                         name="location"
//                                         value={formData.location}
//                                         onChange={handleInputChange}
//                                         required
//                                     >
//                                         <option value="" disabled>
//                                             Select Location
//                                         </option>

//                                         {locations.map((location) => (
//                                             <option key={location.id} value={location.title.toLowerCase()}>
//                                                 {location.title}
//                                             </option>
//                                         ))}
//                                     </select>
//                                 )}
//                                 {validationErrors.location && <div className="error-text">{validationErrors.location}</div>}
//                             </div>

//                             <div className="form-group">
//                                 <label className="form-label" htmlFor="special-requirements">Special Requirements</label>
//                                 <textarea
//                                     className="form-control"
//                                     id="special-requirements"
//                                     name="specialRequirements"
//                                     rows="3"
//                                     value={formData.specialRequirements}
//                                     onChange={handleInputChange}
//                                     placeholder="Any special requirements or preferences for your event"
//                                 ></textarea>
//                             </div>

//                             <div className="form-actions">
//                                 <button type="button" className="btn btn-outline" onClick={handlePrevStep}>
//                                     <i className="fas fa-arrow-left mr-2"></i> Previous
//                                 </button>
//                                 <button type="button" className="btn btn-primary" onClick={handleNextStep}>
//                                     Next <i className="fas fa-arrow-right ml-2"></i>
//                                 </button>
//                             </div>
//                         </div>

//                         {/* Step 2: Vendor Categories */}
//                         <div className={`form-step ${currentStep === 2 ? 'active' : ''}`} id="step-2">
//                             <div className="form-group">
//                                 <label className="form-label required">Select Vendor Categories You Need</label>
//                                 <p className="text-muted">Choose all the services you require for your event</p>

//                                 {validationErrors.vendorCategories && (
//                                     <div className="validation-error">
//                                         <i className="fas fa-exclamation-circle"></i> {validationErrors.vendorCategories}
//                                     </div>
//                                 )}

//                                 {categoriesLoading ? (
//                                     <div className="text-center py-4">
//                                         {/* <div className="text-sm text-gray-500">Loading categories...</div> */}
//                                     </div>
//                                 ) : (
//                                     <div className="vendor-categories">
//                                         {categories.map((category) => (
//                                             <div
//                                                 key={category.id}
//                                                 className={`planner-vendor-category ${selectedCategories.includes(category.id.toString()) ? 'selected' : ''}`}
//                                                 onClick={() => handleCategoryToggle(category.id.toString())}
//                                             >
//                                                 <input
//                                                     type="checkbox"
//                                                     id={`category-${category.id}`}
//                                                     name="vendor-categories"
//                                                     value={category.id}
//                                                     checked={selectedCategories.includes(category.id.toString())}
//                                                     readOnly
//                                                     className="vendor-category-checkbox"
//                                                 />
//                                                 <i className="fas fa-building planner-vendor-category-icon"></i>
//                                                 <label htmlFor={`category-${category.id}`}>
//                                                     {category.title}
//                                                 </label>
//                                             </div>
//                                         ))}

//                                         {renderVendorCategory("category-other", "other", "fas fa-ellipsis-h", "Other Services")}
//                                     </div>
//                                 )}

//                                 <div className="form-group" id="other-services-container" style={{ display: showOtherServices ? 'block' : 'none' }}>
//                                     <label className="form-label" htmlFor="other-services-details">Other Services Details</label>
//                                     <textarea
//                                         className="form-control"
//                                         id="other-services-details"
//                                         name="otherServicesDetails"
//                                         rows="3"
//                                         value={formData.otherServicesDetails}
//                                         onChange={handleInputChange}
//                                         placeholder="Please describe the other services you need for your event"
//                                     ></textarea>
//                                 </div>
//                             </div>

//                             <div className="selection-summary">
//                                 <h4><i className="fas fa-check-circle"></i> Selected Categories</h4>
//                                 <div className="selection-summary-content" id="selected-categories-list">
//                                     {selectedCategories.length > 0 ? (
//                                         <div className="vendor-chips">
//                                             {selectedCategories.map(categoryId => {
//                                                 const category = categories.find(cat => cat.id.toString() === categoryId);
//                                                 return (
//                                                     <span key={categoryId} className="vendor-chip">
//                                                         {category ? category.title : 'Other Services'}
//                                                     </span>
//                                                 );
//                                             })}
//                                         </div>
//                                     ) : (
//                                         <p className="text-muted">No categories selected</p>
//                                     )}
//                                 </div>
//                             </div>

//                             <div className="form-actions">
//                                 <button type="button" className="btn btn-outline" onClick={handlePrevStep}>
//                                     <i className="fas fa-arrow-left mr-2"></i> Previous
//                                 </button>
//                                 <button type="button" className="btn btn-primary" onClick={handleNextStep}>
//                                     Next <i className="fas fa-arrow-right ml-2"></i>
//                                 </button>
//                             </div>
//                         </div>

//                         {/* Step 3: Preferred Vendors */}
//                         <div className={`form-step ${currentStep === 3 ? 'active' : ''}`} id="step-3">
//                             <div className="form-group">
//                                 <label className="form-label required">Select Preferred Vendors</label>
//                                 <p className="text-muted">Select at least one vendor from the categories you chose. We'll show you vendors based on your selected categories.</p>

//                                 {validationErrors.preferredVendors && (
//                                     <div className="validation-error">
//                                         <i className="fas fa-exclamation-circle"></i> {validationErrors.preferredVendors}
//                                     </div>
//                                 )}

//                                 <div className="vendor-search">
//                                     <i className="fas fa-search"></i>
//                                     <input
//                                         type="text"
//                                         className="form-control"
//                                         id="vendor-search"
//                                         placeholder="Search for vendors..."
//                                         value={searchTerm}
//                                         onChange={(e) => setSearchTerm(e.target.value)}
//                                     />
//                                 </div>

//                                 <div className="vendor-form-tabs-container">
//                                     <div className="vendor-form-tabs" id="vendor-tabs">
//                                         <div
//                                             className={`vendor-form-tab ${selectedTab === 'all' ? 'active' : ''}`}
//                                             data-category="all"
//                                             onClick={() => setSelectedTab('all')}
//                                         >
//                                             All Vendors
//                                         </div>
//                                         {categories.map(category => (
//                                             <div
//                                                 key={category.id}
//                                                 className={`vendor-form-tab ${selectedTab === category.id.toString() ? 'active' : ''}`}
//                                                 data-category={category.id}
//                                                 onClick={() => setSelectedTab(category.id.toString())}
//                                             >
//                                                 {category.title}
//                                             </div>
//                                         ))}
//                                         <div
//                                             className={`vendor-form-tab ${selectedTab === 'other' ? 'active' : ''}`}
//                                             data-category="other"
//                                             onClick={() => setSelectedTab('other')}
//                                         >
//                                             Other Services
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {renderVendorGrid()}
//                             </div>

//                             <div className="selection-summary">
//                                 <h4><i className="fas fa-user-check"></i> Selected Vendors</h4>
//                                 <div className="selection-summary-content" id="selected-vendors-list">
//                                     {selectedVendors.length > 0 ? (
//                                         <div className="vendor-chips">
//                                             {selectedVendors.map(vendor => (
//                                                 <span key={vendor.id} className="vendor-chip">{vendor.name}</span>
//                                             ))}
//                                         </div>
//                                     ) : (
//                                         <p className="text-muted">No vendors selected</p>
//                                     )}
//                                 </div>
//                             </div>

//                             <div className="form-actions">
//                                 <button type="button" className="btn btn-outline" onClick={handlePrevStep}>
//                                     <i className="fas fa-arrow-left mr-2"></i> Previous
//                                 </button>
//                                 <button type="button" className="btn btn-primary" onClick={handleNextStep}>
//                                     Next <i className="fas fa-arrow-right ml-2"></i>
//                                 </button>
//                             </div>
//                         </div>

//                         {/* Step 4: Review & Submit */}
//                         <div className={`form-step ${currentStep === 4 ? 'active' : ''}`} id="step-4">
//                             <div className="form-group">
//                                 <label className="form-label">Review Your Event Details</label>
//                                 <p className="text-muted">Please review your event details before submitting. You can go back to make any changes.</p>

//                                 <div className="review-section">
//                                     <h4><i className="fas fa-calendar-alt"></i> Event Information</h4>
//                                     <div className="review-grid">
//                                         <div className="review-card">
//                                             <h5>Event Type</h5>
//                                             <p id="review-event-type">{formData.eventType || '-'}</p>
//                                         </div>
//                                         <div className="review-card">
//                                             <h5>Event Date</h5>
//                                             <p id="review-event-date">{formData.eventDate || '-'}</p>
//                                         </div>
//                                         <div className="review-card">
//                                             <h5>Number of Guests</h5>
//                                             <p id="review-guest-count">{formData.guestCount || '-'}</p>
//                                         </div>
//                                         <div className="review-card">
//                                             <h5>Budget Range</h5>
//                                             <p id="review-budget">{formData.budget || '-'}</p>
//                                         </div>
//                                         <div className="review-card">
//                                             <h5>Location</h5>
//                                             <p id="review-location">{formData.location || '-'}</p>
//                                         </div>
//                                         <div className="review-card">
//                                             <h5>Special Requirements</h5>
//                                             <p id="review-special-requirements">{formData.specialRequirements || 'None'}</p>
//                                         </div>
//                                     </div>

//                                     <div className="review-vendors">
//                                         <h5>Vendor Categories</h5>
//                                         <div className="vendor-chips" id="review-vendor-categories">
//                                             {selectedCategories.length > 0 ? (
//                                                 selectedCategories.map(categoryId => {
//                                                     const category = categories.find(cat => cat.id.toString() === categoryId);
//                                                     return (
//                                                         <span key={categoryId} className="vendor-chip">
//                                                             {category ? category.title : 'Other Services'}
//                                                         </span>
//                                                     );
//                                                 })
//                                             ) : (
//                                                 <p className="text-muted">No categories selected</p>
//                                             )}
//                                         </div>
//                                     </div>

//                                     <div className="review-vendors">
//                                         <h5>Preferred Vendors</h5>
//                                         <div className="vendor-chips" id="review-preferred-vendors">
//                                             {selectedVendors.length > 0 ? (
//                                                 selectedVendors.map(vendor => (
//                                                     <span key={vendor.id} className="vendor-chip">{vendor.name}</span>
//                                                 ))
//                                             ) : (
//                                                 <p className="text-muted">No vendors selected</p>
//                                             )}
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>

//                             <div className="contact-info-section">
//                                 <h4><i className="fas fa-user"></i> Your Contact Information</h4>
//                                 {isUserLoggedIn && (
//                                     <div className="alert alert-info mb-3">
//                                         <i className="fas fa-info-circle mr-2"></i>
//                                         Your contact information has been auto-filled from your account.
//                                     </div>
//                                 )}
//                                 <div className="form-row">
//                                     <div className={`form-group ${validationErrors.contactName ? 'has-error' : ''}`}>
//                                         <input
//                                             type="text"
//                                             className="form-control"
//                                             id="contact-name"
//                                             name="contactName"
//                                             value={formData.contactName}
//                                             onChange={handleInputChange}
//                                             placeholder="Full Name *"
//                                             required
//                                         />
//                                         {validationErrors.contactName && <div className="error-text">{validationErrors.contactName}</div>}
//                                     </div>
//                                     <div className={`form-group ${validationErrors.contactEmail ? 'has-error' : ''}`}>
//                                         <input
//                                             type="email"
//                                             className="form-control"
//                                             id="contact-email"
//                                             name="contactEmail"
//                                             value={formData.contactEmail}
//                                             onChange={handleInputChange}
//                                             placeholder="Email Address *"
//                                             required
//                                         />
//                                         {validationErrors.contactEmail && <div className="error-text">{validationErrors.contactEmail}</div>}
//                                     </div>
//                                 </div>
//                                 <div className="form-row">
//                                     <div className={`form-group ${validationErrors.contactPhone ? 'has-error' : ''}`}>
//                                         <input
//                                             type="tel"
//                                             className="form-control"
//                                             id="contact-phone"
//                                             name="contactPhone"
//                                             value={formData.contactPhone}
//                                             onChange={handleInputChange}
//                                             placeholder="Phone Number *"
//                                             required
//                                         />
//                                         {validationErrors.contactPhone && <div className="error-text">{validationErrors.contactPhone}</div>}
//                                     </div>
//                                     <div className="form-group">
//                                         <input
//                                             type="text"
//                                             className="form-control"
//                                             id="contact-company"
//                                             name="contactCompany"
//                                             value={formData.contactCompany}
//                                             onChange={handleInputChange}
//                                             placeholder="Company (if applicable)"
//                                         />
//                                     </div>
//                                 </div>
//                             </div>

//                             <div className="form-actions">
//                                 <button
//                                     type="button"
//                                     className="btn btn-outline"
//                                     onClick={handlePrevStep}
//                                     disabled={isSubmitting}
//                                 >
//                                     <i className="fas fa-arrow-left mr-2"></i> Previous
//                                 </button>
//                                 <button
//                                     type="submit"
//                                     className="btn btn-accent"
//                                     disabled={isSubmitting}
//                                 >
//                                     {isSubmitting ? (
//                                         <>
//                                             <i className="fas fa-spinner fa-spin mr-2"></i>
//                                             Submitting...
//                                         </>
//                                     ) : (
//                                         <>
//                                             Submit Event Request <i className="fas fa-paper-plane ml-2"></i>
//                                         </>
//                                     )}
//                                 </button>
//                             </div>
//                         </div>
//                     </form>
//                 </div>
//             </div>
//         </section>
//     );
// };

// export default EventPlanningForm;




import React, { useState, useEffect } from "react";
import '../../src/containers/Planner/Planner.css';
import { getAllCategories, getLocations, getMarketplaceListings, submitEventPlanning } from "../api/api";
import { getUser, getToken } from "../utils/auth";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const EventPlanningForm = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        userType: '',
        eventType: '',
        eventDate: '',
        guestCount: '',
        budget: '',
        location: '',
        specialRequirements: '',
        vendorCategories: [],
        otherServicesDetails: '',
        preferredVendors: [],
        contactName: '',
        contactEmail: '',
        contactPhone: '',
        contactCompany: ''
    });
    const [selectedDate, setSelectedDate] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUserType, setSelectedUserType] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedVendors, setSelectedVendors] = useState([]);
    const [showOtherServices, setShowOtherServices] = useState(false);
    const [locations, setLocations] = useState([]);
    const [locationsLoading, setLocationsLoading] = useState(true);
    const [selectedLocation, setSelectedLocation] = useState("");
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [selectedTab, setSelectedTab] = useState('all');
    const [vendors, setVendors] = useState([]);
    const [vendorsLoading, setVendorsLoading] = useState(false);
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});

    useEffect(() => {
        const userData = getUser();
        if (userData) {
            setIsUserLoggedIn(true);
            setFormData(prev => ({
                ...prev,
                contactName: userData.name || '',
                contactEmail: userData.email || '',
                contactPhone: userData.phone || ''
            }));
        }
    }, []);

    const fetchCategories = async () => {
        try {
            setCategoriesLoading(true);
            const response = await getAllCategories();

            if (response.success && response.data && response.data.items) {
                setCategories(response.data.items);
            } else {
                setCategories([]);
            }
        } catch (error) {
            console.error("Error fetching categories:", error);
            setCategories([]);
        } finally {
            setCategoriesLoading(false);
        }
    };

    const fetchVendors = async () => {
        try {
            setVendorsLoading(true);
            const response = await getMarketplaceListings();

            if (response.status && response.items) {
                const transformedVendors = response.items.map(vendor => ({
                    id: vendor.id,
                    name: vendor.user.bussness_name,
                    category: vendor.category_ids,
                    rating: vendor.avgRating || 4.0,
                    title: vendor.title,
                    short_description: vendor.short_description,
                    feature_image_url: vendor.feature_image_url,
                    starting_price: vendor.starting_price,
                    location: vendor.location?.title,
                    originalData: vendor
                }));
                setVendors(transformedVendors);
            } else {
                setVendors([]);
            }
        } catch (error) {
            console.error("Error fetching vendors:", error);
            setVendors([]);
        } finally {
            setVendorsLoading(false);
        }
    };

    const fetchLocations = async () => {
        try {
            setLocationsLoading(true);
            const response = await getLocations();

            if (response.success && response.data && response.data.items) {
                setLocations(response.data.items);
            } else {
                setLocations([]);
            }
        } catch (error) {
            console.error("Error fetching locations:", error);
            setLocations([]);
        } finally {
            setLocationsLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
        fetchVendors();
        fetchLocations();
    }, []);

    useEffect(() => {
        updateProgressBar();
    }, [currentStep]);

    useEffect(() => {
        setShowOtherServices(selectedCategories.includes('other'));
    }, [selectedCategories]);

    const updateProgressBar = () => {
    };

    const handleNextStep = () => {
        setValidationErrors({});
        if (validateStep(currentStep)) {
            setCurrentStep(prev => Math.min(prev + 1, 4));
        }
    };

    const handlePrevStep = () => {
        setValidationErrors({});
        setCurrentStep(prev => Math.max(prev - 1, 0));
    };

    const validateStep = (step) => {
        let isValid = true;
        const errors = {};

        switch (step) {
            case 0:
                if (!selectedUserType) {
                    errors.userType = "Please select a user type";
                    isValid = false;
                }
                break;
            case 1:
                if (!formData.eventType) errors.eventType = "Please select an event type";
                if (!formData.eventDate) errors.eventDate = "Please select an event date";
                if (!formData.guestCount) errors.guestCount = "Please enter the number of guests";
                if (!formData.budget) errors.budget = "Please select a budget range";
                if (!formData.location) errors.location = "Please select a location";
                isValid = Object.keys(errors).length === 0;
                break;
            case 2:
                if (selectedCategories.length === 0) {
                    errors.vendorCategories = "Please select at least one vendor category";
                    isValid = false;
                }
                break;
            case 3:
                if (selectedVendors.length === 0) {
                    errors.preferredVendors = "Please select at least one vendor";
                    isValid = false;
                }
                break;
            case 4:
                if (!formData.contactName) errors.contactName = "Please enter your name";
                if (!formData.contactEmail) errors.contactEmail = "Please enter your email";
                if (!formData.contactPhone) errors.contactPhone = "Please enter your phone number";
                isValid = Object.keys(errors).length === 0;
                break;
            default:
                break;
        }

        setValidationErrors(errors);
        return isValid;
    };
    const handleUserTypeSelect = (userType) => {
        setSelectedUserType(userType);
        setFormData(prev => ({ ...prev, userType }));

        // Clear userType validation error
        if (validationErrors.userType) {
            setValidationErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors.userType;
                return newErrors;
            });
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear validation error for this field when user starts typing
        if (validationErrors[name]) {
            setValidationErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };
    const handleCategoryToggle = (category) => {
        setSelectedCategories(prev => {
            let newCategories;
            if (prev.includes(category)) {
                newCategories = prev.filter(c => c !== category);
            } else {
                newCategories = [...prev, category];
            }
            setFormData(prevData => ({ ...prevData, vendorCategories: newCategories }));

            // Clear vendorCategories validation error when at least one category is selected
            if (newCategories.length > 0 && validationErrors.vendorCategories) {
                setValidationErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors.vendorCategories;
                    return newErrors;
                });
            }

            return newCategories;
        });
    };

    const handleVendorToggle = (vendor) => {
        setSelectedVendors(prev => {
            let newVendors;
            if (prev.find(v => v.id === vendor.id)) {
                newVendors = prev.filter(v => v.id !== vendor.id);
            } else {
                newVendors = [...prev, vendor];
            }
            setFormData(prevData => ({ ...prevData, preferredVendors: newVendors }));

            // Clear preferredVendors validation error when at least one vendor is selected
            if (newVendors.length > 0 && validationErrors.preferredVendors) {
                setValidationErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors.preferredVendors;
                    return newErrors;
                });
            }

            return newVendors;
        });
    };


    const handleLocationChange = (e) => {
        const { name, value } = e.target;
        setSelectedLocation(value);
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear location validation error
        if (validationErrors.location) {
            setValidationErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors.location;
                return newErrors;
            });
        }
    };
    const eventTypes = [
        { value: "wedding", label: "Wedding" },
        { value: "corporate", label: "Corporate Event" },
        { value: "birthday", label: "Birthday Party" },
        { value: "anniversary", label: "Anniversary" },
        { value: "conference", label: "Conference" },
        { value: "exhibition", label: "Exhibition" },
        { value: "social", label: "Social Gathering" },
        { value: "engagement", label: "Engagement" },
        { value: "baby-shower", label: "Baby Shower" },
        { value: "reunion", label: "Reunion" },
        { value: "product-launch", label: "Product Launch" },
        { value: "seminar", label: "Seminar" },
        { value: "workshop", label: "Workshop" },
        { value: "fashion-show", label: "Fashion Show" },
        { value: "charity-event", label: "Charity Event" },
        { value: "award-ceremony", label: "Award Ceremony" }
    ];

    const sortedEventTypes = [...eventTypes].sort((a, b) =>
        b.label.localeCompare(a.label)
    );


    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationErrors({});
        if (!validateStep(4)) {
            return;
        }

        setIsSubmitting(true);

        try {
            console.log("Vendor object:", formData.preferredVendors[0]);
            const submissionData = {
                user_type: formData.userType,
                event_type: formData.eventType,
                event_date: formData.eventDate,
                guest_count: parseInt(formData.guestCount),
                budget: formData.budget,
                location: formData.location,
                special_requirements: formData.specialRequirements,

                vendor_categories: formData.vendorCategories,
                other_services_details: formData.otherServicesDetails,
                preferred_vendors: formData.preferredVendors.map(
                    vendor => vendor.originalData?.user_id
                ).filter(Boolean),

                contact_name: formData.contactName,
                contact_email: formData.contactEmail,
                contact_phone: formData.contactPhone,
                contact_company: formData.contactCompany,

                submission_date: new Date().toISOString(),
                user_id: getUser()?.id || null,
                user_logged_in: isUserLoggedIn,
                status: 'submitted'
            };

            const response = await submitEventPlanning(submissionData);

            if (response.success) {
                alert('Thank you for your event planning request! We will contact you soon.');

                setCurrentStep(0);
                setFormData({
                    userType: '',
                    eventType: '',
                    eventDate: '',
                    guestCount: '',
                    budget: '',
                    location: '',
                    specialRequirements: '',
                    vendorCategories: [],
                    otherServicesDetails: '',
                    preferredVendors: [],
                    contactName: '',
                    contactEmail: '',
                    contactPhone: '',
                    contactCompany: ''
                });
                setSelectedUserType('');
                setSelectedCategories([]);
                setSelectedVendors([]);
                setValidationErrors({});
            } else {
                throw new Error(response.message || 'Failed to submit event');
            }

        } catch (error) {
            console.error('Error submitting event:', error);
            let errorMessage = 'Sorry, there was an error submitting your event request. Please try again.';

            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }

            alert(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStepIndicator = (stepNumber, title) => (
        <div className={`steps ${currentStep >= stepNumber ? 'active' : ''}`} id={`step-${stepNumber}-indicator`}>
            <div className="step-numbers">{stepNumber + 1}</div>
            <div className="step-title">{title}</div>
        </div>
    );

    const renderUserTypeOption = (type, icon, title, description) => (
        <div
            className={`user-type-option ${selectedUserType === type ? 'selected' : ''}`}
            data-user-type={type}
            onClick={() => handleUserTypeSelect(type)}
        >
            <i className={icon}></i>
            <h4>{title}</h4>
            <p>{description}</p>
        </div>
    );

    const renderVendorCategory = (id, category, icon, label) => (
        <div
            className={`planner-vendor-category ${selectedCategories.includes(category) ? 'selected' : ''}`}
            data-category={category}
            onClick={() => handleCategoryToggle(category)}
        >
            <input
                type="checkbox"
                id={id}
                name="vendor-categories"
                value={category}
                checked={selectedCategories.includes(category)}
                readOnly
                className="vendor-category-checkbox"
            />
            <i className={`${icon} planner-vendor-category-icon`}></i>
            <label htmlFor={id}>{label}</label>
        </div>
    );

    const renderVendorGrid = () => {
        if (vendorsLoading) {
            return (
                <div className="text-center py-4">
                    {/* <div className="text-sm text-gray-500">Loading vendors...</div> */}
                </div>
            );
        }

        const filteredVendors = vendors.filter(vendor => {
            const categoryMatch = selectedTab === 'all' ? true :
                selectedTab === 'other' ? vendor?.category === 'other' :
                    vendor?.category === selectedTab;

            const searchMatch = searchTerm === '' ? true :
                (vendor?.name && vendor.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (vendor?.short_description && vendor.short_description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (vendor?.title && vendor.title.toLowerCase().includes(searchTerm.toLowerCase()));

            return categoryMatch && searchMatch;
        });

        if (filteredVendors.length === 0) {
            return (
                <div className="text-center py-4">
                    <div className="text-sm text-gray-500">No vendors found in this category</div>
                </div>
            );
        }

        return (
            <div className="vendor-grid" id="vendor-list">
                {filteredVendors.map(vendor => {
                    const vendorCategory = categories.find(cat => cat.id.toString() === vendor.category);
                    return (
                        <div
                            key={vendor.id}
                            className={`planner-vendor-card ${selectedVendors.find(v => v.id === vendor.id) ? 'selected' : ''}`}
                            onClick={() => handleVendorToggle(vendor)}
                        >
                            {vendor.feature_image_url && (
                                <div className="planner-vendor-image">
                                    <img src={vendor.feature_image_url} alt={vendor.name} loading="lazy"
                                        decoding="async" />
                                </div>
                            )}
                            <div className="planner-vendor-info">
                                <h5>{vendor.name}</h5>
                                <p className="planner-vendor-category">
                                    {vendorCategory ? vendorCategory.title : 'Other Services'}
                                </p>
                                <div className="vendor-rating">
                                    <i className="fas fa-star"></i>
                                    <span>{vendor.rating}</span>
                                </div>
                                {vendor.short_description && (
                                    <p className="vendor-description">{vendor.short_description}</p>
                                )}
                                {vendor.starting_price && (
                                    <p className="planner-vendor-price">Starting from ₹{vendor.starting_price.toLocaleString()}</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <section className="event-planner" id="event-planner">
            <div className="container">
                <h2 className="section-title" style={{ textAlign: "center" }}>From Dream to Reality</h2>
                <p className="section-intro">
                    Transform your event vision from dream to reality with a simple, guided process that helps you define your needs, explore trusted vendor options, and connect directly with professionals who ensure every detail is thoughtfully handled to create impact.
                </p>

                <div className="form-container" data-aos="fade-up">
                    <div className="form-header">
                        <h3>Event Planning Form</h3>
                        <p>Fill in the following details and get a verified team of event professionals. </p>
                    </div>

                    <div className="progress-container">
                        <div className="progress">
                            <div
                                className="progress-bar"
                                id="progress-bar"
                                style={{ width: `${((currentStep + 1) / 5) * 100}%` }}
                            ></div>
                        </div>
                        <div className="step-indicators">
                            {renderStepIndicator(0, "User Type")}
                            {renderStepIndicator(1, "Event Details")}
                            {renderStepIndicator(2, "Vendor Categories")}
                            {renderStepIndicator(3, "Preferred Vendors")}
                            {renderStepIndicator(4, "Review & Submit")}
                        </div>
                    </div>

                    <form id="event-planning-form" onSubmit={handleSubmit} style={{ textAlign: "left" }}>
                        {/* Step 0: User Type */}
                        <div className={`form-step ${currentStep === 0 ? 'active' : ''}`} id="step-0">
                            <div className="user-type-selection">
                                <h3>Welcome to Eventdia Event Planning</h3>
                                <p>Our event planning services are designed to make your special occasions unforgettable. Please select your user type to get started with personalized event planning.</p>

                                {validationErrors.userType && (
                                    <div className="validation-error">
                                        <i className="fas fa-exclamation-circle"></i> {validationErrors.userType}
                                    </div>
                                )}

                                <label className="form-label required">Select User Type</label>

                                <div className="user-type-options">
                                    {renderUserTypeOption("individual", "fas fa-user", "Individual", "Planning your special moments like weddings, birthdays, and anniversaries, etc.")}
                                    {renderUserTypeOption("corporate", "fas fa-building", "Corporate", "Organising business events, conferences, or product launches.")}
                                    {renderUserTypeOption("event-planner", "fas fa-calendar-check", "Event Planner", "Professional event organisers seeking vendor partnerships.")}
                                </div>
                            </div>

                            <div className="form-actions">
                                <div></div>
                                <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                                    Next <i className="fas fa-arrow-right ml-2"></i>
                                </button>
                            </div>
                        </div>

                        {/* Step 1: Event Details */}
                        <div className={`form-step ${currentStep === 1 ? 'active' : ''}`} id="step-1">
                            <div className="form-row">
                                <div className={`form-group ${validationErrors.eventType ? 'has-error' : ''}`}>
                                    <label className="form-label required" htmlFor="event-type">Event Type</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="event-type"
                                        name="eventType"
                                        value={formData.eventType}
                                        onChange={handleInputChange}
                                        placeholder="Enter event type "
                                        required
                                    />
                                    {validationErrors.eventType && <div className="error-text">{validationErrors.eventType}</div>}
                                </div>

                                <div className={`form-group ${validationErrors.eventDate ? 'has-error' : ''}`}>
                                    <label className="form-label required" htmlFor="event-date">
                                        Event Date
                                    </label>

                                    <DatePicker
                                        selected={selectedDate}
                                        onChange={(date) => {
                                            setSelectedDate(date);
                                            if (date) {
                                                const day = String(date.getDate()).padStart(2, '0');
                                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                                const year = date.getFullYear();
                                                setFormData(prev => ({
                                                    ...prev,
                                                    eventDate: `${day}.${month}.${year}`
                                                }));
                                            } else {
                                                setFormData(prev => ({ ...prev, eventDate: '' }));
                                            }

                                            // Clear validation error
                                            if (validationErrors.eventDate) {
                                                setValidationErrors(prev => {
                                                    const newErrors = { ...prev };
                                                    delete newErrors.eventDate;
                                                    return newErrors;
                                                });
                                            }
                                        }}
                                        dateFormat="dd.MM.yyyy"
                                        minDate={new Date()}
                                        placeholderText="dd/mm/yyyy"
                                        className="form-control"
                                        required
                                    />

                                    {validationErrors.eventDate && (
                                        <div className="error-text">{validationErrors.eventDate}</div>
                                    )}
                                </div>

                            </div>

                            <div className="form-row">
                                <div className={`form-group ${validationErrors.guestCount ? 'has-error' : ''}`}>
                                    <label className="form-label required" htmlFor="guest-count">Number of Guests</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        id="guest-count"
                                        name="guestCount"
                                        min="1"
                                        value={formData.guestCount}
                                        onChange={handleInputChange}
                                        placeholder="Approximate number of guests"
                                        required
                                    />
                                    {validationErrors.guestCount && <div className="error-text">{validationErrors.guestCount}</div>}
                                </div>

                                <div className={`form-group ${validationErrors.budget ? 'has-error' : ''}`}>
                                    <label className="form-label required" htmlFor="budget">Budget Range</label>
                                    <select
                                        className="form-select"
                                        id="budget"
                                        name="budget"
                                        value={formData.budget}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="" disabled>
                                            Select Budget Range
                                        </option>

                                        <option value="500000">Under ₹5 Lacs</option>
                                        <option value="500000-1000000">₹5 Lacs - ₹10 Lacs</option>
                                        <option value="1000000-2500000">₹10 Lacs - ₹25 Lacs</option>
                                        <option value="2500000-5000000">₹25 Lacs - ₹50 Lacs</option>
                                        <option value="5000000-10000000">₹50 Lacs - ₹1 Cr</option>
                                        <option value="10000000-50000000">₹1 Cr - ₹5 Crs</option>
                                        <option value="50000000+">₹5 Crs+</option>
                                    </select>
                                    {validationErrors.budget && <div className="error-text">{validationErrors.budget}</div>}
                                </div>
                            </div>

                            <div className={`form-group ${validationErrors.location ? 'has-error' : ''}`}>
                                <label className="form-label required" htmlFor="location">Event Location</label>
                                {locationsLoading ? (
                                    <div className="text-center py-2">
                                        <div className="text-sm text-gray-500">Loading locations...</div>
                                    </div>
                                ) : (
                                    <select
                                        className="form-select"
                                        id="location"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="" disabled>
                                            Select Location
                                        </option>

                                        {locations.map((location) => (
                                            <option key={location.id} value={location.title.toLowerCase()}>
                                                {location.title}
                                            </option>
                                        ))}
                                    </select>
                                )}
                                {validationErrors.location && <div className="error-text">{validationErrors.location}</div>}
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="special-requirements">Special Requirements</label>
                                <textarea
                                    className="form-control"
                                    id="special-requirements"
                                    name="specialRequirements"
                                    rows="3"
                                    value={formData.specialRequirements}
                                    onChange={handleInputChange}
                                    placeholder="Any special requirements or preferences for your event"
                                ></textarea>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-outline" onClick={handlePrevStep}>
                                    <i className="fas fa-arrow-left mr-2"></i> Previous
                                </button>
                                <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                                    Next <i className="fas fa-arrow-right ml-2"></i>
                                </button>
                            </div>
                        </div>

                        {/* Step 2: Vendor Categories */}
                        <div className={`form-step ${currentStep === 2 ? 'active' : ''}`} id="step-2">
                            <div className="form-group">
                                <label className="form-label required">Select Vendor Categories You Need</label>
                                <p className="text-muted">Choose all the services you require for your event</p>

                                {validationErrors.vendorCategories && (
                                    <div className="validation-error">
                                        <i className="fas fa-exclamation-circle"></i> {validationErrors.vendorCategories}
                                    </div>
                                )}

                                {categoriesLoading ? (
                                    <div className="text-center py-4">
                                        {/* <div className="text-sm text-gray-500">Loading categories...</div> */}
                                    </div>
                                ) : (
                                    <div className="vendor-categories">
                                        {categories.map((category) => (
                                            <div
                                                key={category.id}
                                                className={`planner-vendor-category ${selectedCategories.includes(category.id.toString()) ? 'selected' : ''}`}
                                                onClick={() => handleCategoryToggle(category.id.toString())}
                                            >
                                                <input
                                                    type="checkbox"
                                                    id={`category-${category.id}`}
                                                    name="vendor-categories"
                                                    value={category.id}
                                                    checked={selectedCategories.includes(category.id.toString())}
                                                    readOnly
                                                    className="vendor-category-checkbox"
                                                />
                                                <i className="fas fa-building planner-vendor-category-icon"></i>
                                                <label htmlFor={`category-${category.id}`}>
                                                    {category.title}
                                                </label>
                                            </div>
                                        ))}

                                        {renderVendorCategory("category-other", "other", "fas fa-ellipsis-h", "Other Services")}
                                    </div>
                                )}

                                <div className="form-group" id="other-services-container" style={{ display: showOtherServices ? 'block' : 'none' }}>
                                    <label className="form-label" htmlFor="other-services-details">Other Services Details</label>
                                    <textarea
                                        className="form-control"
                                        id="other-services-details"
                                        name="otherServicesDetails"
                                        rows="3"
                                        value={formData.otherServicesDetails}
                                        onChange={handleInputChange}
                                        placeholder="Please describe the other services you need for your event"
                                    ></textarea>
                                </div>
                            </div>

                            <div className="selection-summary">
                                <h4><i className="fas fa-check-circle"></i> Selected Categories</h4>
                                <div className="selection-summary-content" id="selected-categories-list">
                                    {selectedCategories.length > 0 ? (
                                        <div className="vendor-chips">
                                            {selectedCategories.map(categoryId => {
                                                const category = categories.find(cat => cat.id.toString() === categoryId);
                                                return (
                                                    <span key={categoryId} className="vendor-chip">
                                                        {category ? category.title : 'Other Services'}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="text-muted">No categories selected</p>
                                    )}
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-outline" onClick={handlePrevStep}>
                                    <i className="fas fa-arrow-left mr-2"></i> Previous
                                </button>
                                <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                                    Next <i className="fas fa-arrow-right ml-2"></i>
                                </button>
                            </div>
                        </div>

                        {/* Step 3: Preferred Vendors */}
                        <div className={`form-step ${currentStep === 3 ? 'active' : ''}`} id="step-3">
                            <div className="form-group">
                                <label className="form-label required">Select Preferred Vendors</label>
                                <p className="text-muted">Select at least one vendor from the categories you chose. We'll show you vendors based on your selected categories.</p>

                                {validationErrors.preferredVendors && (
                                    <div className="validation-error">
                                        <i className="fas fa-exclamation-circle"></i> {validationErrors.preferredVendors}
                                    </div>
                                )}

                                <div className="vendor-search">
                                    <i className="fas fa-search"></i>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="vendor-search"
                                        placeholder="Search for vendors..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                <div className="vendor-form-tabs-container">
                                    <div className="vendor-form-tabs" id="vendor-tabs">
                                        <div
                                            className={`vendor-form-tab ${selectedTab === 'all' ? 'active' : ''}`}
                                            data-category="all"
                                            onClick={() => setSelectedTab('all')}
                                        >
                                            All Vendors
                                        </div>
                                        {categories.map(category => (
                                            <div
                                                key={category.id}
                                                className={`vendor-form-tab ${selectedTab === category.id.toString() ? 'active' : ''}`}
                                                data-category={category.id}
                                                onClick={() => setSelectedTab(category.id.toString())}
                                            >
                                                {category.title}
                                            </div>
                                        ))}
                                        <div
                                            className={`vendor-form-tab ${selectedTab === 'other' ? 'active' : ''}`}
                                            data-category="other"
                                            onClick={() => setSelectedTab('other')}
                                        >
                                            Other Services
                                        </div>
                                    </div>
                                </div>

                                {renderVendorGrid()}
                            </div>

                            <div className="selection-summary">
                                <h4><i className="fas fa-user-check"></i> Selected Vendors</h4>
                                <div className="selection-summary-content" id="selected-vendors-list">
                                    {selectedVendors.length > 0 ? (
                                        <div className="vendor-chips">
                                            {selectedVendors.map(vendor => (
                                                <span key={vendor.id} className="vendor-chip">{vendor.name}</span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-muted">No vendors selected</p>
                                    )}
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-outline" onClick={handlePrevStep}>
                                    <i className="fas fa-arrow-left mr-2"></i> Previous
                                </button>
                                <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                                    Next <i className="fas fa-arrow-right ml-2"></i>
                                </button>
                            </div>
                        </div>

                        {/* Step 4: Review & Submit */}
                        <div className={`form-step ${currentStep === 4 ? 'active' : ''}`} id="step-4">
                            <div className="form-group">
                                <label className="form-label">Review Your Event Details</label>
                                <p className="text-muted">Please review your event details before submitting. You can go back to make any changes.</p>

                                <div className="review-section">
                                    <h4><i className="fas fa-calendar-alt"></i> Event Information</h4>
                                    <div className="review-grid">
                                        <div className="review-card">
                                            <h5>Event Type</h5>
                                            <p id="review-event-type">{formData.eventType || '-'}</p>
                                        </div>
                                        <div className="review-card">
                                            <h5>Event Date</h5>
                                            <p id="review-event-date">{formData.eventDate || '-'}</p>
                                        </div>
                                        <div className="review-card">
                                            <h5>Number of Guests</h5>
                                            <p id="review-guest-count">{formData.guestCount || '-'}</p>
                                        </div>
                                        <div className="review-card">
                                            <h5>Budget Range</h5>
                                            <p id="review-budget">{formData.budget || '-'}</p>
                                        </div>
                                        <div className="review-card">
                                            <h5>Location</h5>
                                            <p id="review-location">{formData.location || '-'}</p>
                                        </div>
                                        <div className="review-card">
                                            <h5>Special Requirements</h5>
                                            <p id="review-special-requirements">{formData.specialRequirements || 'None'}</p>
                                        </div>
                                    </div>

                                    <div className="review-vendors">
                                        <h5>Vendor Categories</h5>
                                        <div className="vendor-chips" id="review-vendor-categories">
                                            {selectedCategories.length > 0 ? (
                                                selectedCategories.map(categoryId => {
                                                    const category = categories.find(cat => cat.id.toString() === categoryId);
                                                    return (
                                                        <span key={categoryId} className="vendor-chip">
                                                            {category ? category.title : 'Other Services'}
                                                        </span>
                                                    );
                                                })
                                            ) : (
                                                <p className="text-muted">No categories selected</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="review-vendors">
                                        <h5>Preferred Vendors</h5>
                                        <div className="vendor-chips" id="review-preferred-vendors">
                                            {selectedVendors.length > 0 ? (
                                                selectedVendors.map(vendor => (
                                                    <span key={vendor.id} className="vendor-chip">{vendor.name}</span>
                                                ))
                                            ) : (
                                                <p className="text-muted">No vendors selected</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="contact-info-section">
                                <h4><i className="fas fa-user"></i> Your Contact Information</h4>
                                {isUserLoggedIn && (
                                    <div className="alert alert-info mb-3">
                                        <i className="fas fa-info-circle mr-2"></i>
                                        Your contact information has been auto-filled from your account.
                                    </div>
                                )}
                                <div className="form-row">
                                    <div className={`form-group ${validationErrors.contactName ? 'has-error' : ''}`}>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="contact-name"
                                            name="contactName"
                                            value={formData.contactName}
                                            onChange={handleInputChange}
                                            placeholder="Full Name *"
                                            required
                                        />
                                        {validationErrors.contactName && <div className="error-text">{validationErrors.contactName}</div>}
                                    </div>
                                    <div className={`form-group ${validationErrors.contactEmail ? 'has-error' : ''}`}>
                                        <input
                                            type="email"
                                            className="form-control"
                                            id="contact-email"
                                            name="contactEmail"
                                            value={formData.contactEmail}
                                            onChange={handleInputChange}
                                            placeholder="Email Address *"
                                            required
                                        />
                                        {validationErrors.contactEmail && <div className="error-text">{validationErrors.contactEmail}</div>}
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className={`form-group ${validationErrors.contactPhone ? 'has-error' : ''}`}>
                                        <input
                                            type="tel"
                                            className="form-control"
                                            id="contact-phone"
                                            name="contactPhone"
                                            value={formData.contactPhone}
                                            onChange={handleInputChange}
                                            placeholder="Phone Number *"
                                            pattern="[0-9]{10}"
                                            maxLength="10"
                                            title="Please enter exactly 10 digits"
                                            required
                                        />
                                        {validationErrors.contactPhone && <div className="error-text">{validationErrors.contactPhone}</div>}
                                    </div>
                                    <div className="form-group">
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="contact-company"
                                            name="contactCompany"
                                            value={formData.contactCompany}
                                            onChange={handleInputChange}
                                            placeholder="Company (if applicable)"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={handlePrevStep}
                                    disabled={isSubmitting}
                                >
                                    <i className="fas fa-arrow-left mr-2"></i> Previous
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-accent"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin mr-2"></i>
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            Submit Event Request <i className="fas fa-paper-plane ml-2"></i>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
};

export default EventPlanningForm;