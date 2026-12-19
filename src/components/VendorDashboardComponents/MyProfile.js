import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../components/VendorDashboardComponents/MyProfile.css';
import { vendorProfileSetup, getAllCategories, getAllServices, getUserProfile } from '../../api/api';
import { toast } from 'react-toastify';
import KYCSetupWrapper from './KYCSetupWrapper';

const MyProfile = () => {
  const COMPANY_TYPES = [
    "Individual / Freelancer",
    "Proprietorship",
    "Partnership / LLP",
    "Private Limited Company",
    "Corporate / Enterprise",
    "Agency / Event Company"
  ];

  const PAYOUT_METHODS = [
    "Bank Transfer",
    "UPI",
    "Cheque",
    "Other"
  ];

  const [formData, setFormData] = useState({
    // Personal Information
    name: "",
    email: "",
    phone: "",
    country_code: "+91",
    password: "",

    // Business Information
    vendor_name: "",
    bussness_name: "",
    bussness_address: "",
    business_hours: "",
    company_type: "",
    company_website: "",
    company_bio: "",
    experience: "",

    // Category IDs - for parent categories
    category_ids: [],
    // Subcategory IDs - for subcategories under each category
    sub_category_ids: [],

    // Service packages from services API
    service_ids: [],

    // Address Information
    street_address: "",
    city: "",
    state: "",
    zip_code: "",
    country: "India",

    // Tax Information
    tax_id: "",

    // Payout Information
    payout_method: "",
    paypal_email: "",
    account_holder_name: "",
    bank_name: "",
    account_number: "",
    routing_code: "",
    upi_id: "",
    // Agreements
    authorized_representative: false,
    terms_agreed: false,

    // Image - IMPORTANT: Field name must match backend expectation
    image: null  // Backend expects 'image'
  });

  // State for image preview
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const navigate = useNavigate();
  const [previousKycStatus, setPreviousKycStatus] = useState(null);
  const [showKycPopup, setShowKycPopup] = useState(false);

  // New state for success popup
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showKycScreen, setShowKycScreen] = useState(false);
  // State for categories and subcategories
  const [categories, setCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);

  // Service packages from services API
  const [services, setServices] = useState([]);
  const [servicePackages, setServicePackages] = useState([]);
  const [filteredPackages, setFilteredPackages] = useState([]);

  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [apiCalled, setApiCalled] = useState(false);
  const [categoryNamesMap, setCategoryNamesMap] = useState({});

  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showSubcategoryDropdown, setShowSubcategoryDropdown] = useState(false);
  const [showPackageDropdown, setShowPackageDropdown] = useState(false);

  const [categorySearchTerm, setCategorySearchTerm] = useState('');
  const [subcategorySearchTerm, setSubcategorySearchTerm] = useState('');
  const [packageSearchTerm, setPackageSearchTerm] = useState('');

  const [featureImagePreview, setFeatureImagePreview] = useState(null);
  const [existingFeatureImage, setExistingFeatureImage] = useState(null);

  const [hasMoreCategories, setHasMoreCategories] = useState(true);
  const [currentCategoryPage, setCurrentCategoryPage] = useState(1);
  const [totalCategoryPages, setTotalCategoryPages] = useState(1);
  const [serviceNamesMap, setServiceNamesMap] = useState({});

  const categoryDropdownRef = useRef(null);
  const subcategoryDropdownRef = useRef(null);
  const packageDropdownRef = useRef(null);

  const fileInputRef = useRef(null);
  const featureFileInputRef = useRef(null);

  useEffect(() => {
    fetchUserProfile();
    fetchAllCategories(1, 50);
    fetchAllServices();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
        setShowCategoryDropdown(false);
      }
      if (subcategoryDropdownRef.current && !subcategoryDropdownRef.current.contains(event.target)) {
        setShowSubcategoryDropdown(false);
      }
      if (packageDropdownRef.current && !packageDropdownRef.current.contains(event.target)) {
        setShowPackageDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Filter categories based on search term
  useEffect(() => {
    if (categorySearchTerm.trim() === '') {
      setCategories(allCategories);
    } else {
      const filtered = allCategories.filter(category =>
        category.label.toLowerCase().includes(categorySearchTerm.toLowerCase())
      );
      setCategories(filtered);
    }
  }, [categorySearchTerm, allCategories]);

  // Update subcategories when categories are selected
  useEffect(() => {
    if (formData.category_ids && formData.category_ids.length > 0) {
      // Find all subcategories from selected categories
      const subs = [];

      allCategories.forEach(category => {
        if (formData.category_ids.includes(category.id) && category.subcategories) {
          category.subcategories.forEach(sub => {
            subs.push({
              value: sub.id,
              label: sub.title,
              id: sub.id,
              categoryId: category.id,
              categoryName: category.label
            });
          });
        }
      });

      // Remove duplicates based on id
      const uniqueSubs = Array.from(new Map(subs.map(item => [item.id, item])).values());

      setSubcategories(uniqueSubs);
      setFilteredSubcategories(uniqueSubs);
    } else {
      setSubcategories([]);
      setFilteredSubcategories([]);
    }
  }, [formData.category_ids, allCategories]);

  // Filter subcategories based on search term
  useEffect(() => {
    if (subcategorySearchTerm.trim() === '') {
      setFilteredSubcategories(subcategories);
    } else {
      const filtered = subcategories.filter(sub =>
        sub.label.toLowerCase().includes(subcategorySearchTerm.toLowerCase())
      );
      setFilteredSubcategories(filtered);
    }
  }, [subcategorySearchTerm, subcategories]);

  // Filter packages based on search term
  useEffect(() => {
    if (packageSearchTerm.trim() === '') {
      setFilteredPackages(servicePackages);
    } else {
      const filtered = servicePackages.filter(pkg =>
        pkg.label.toLowerCase().includes(packageSearchTerm.toLowerCase())
      );
      setFilteredPackages(filtered);
    }
  }, [packageSearchTerm, servicePackages]);

  // Clean up image preview URL
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const fetchUserProfile = async (showPopupOnChange = false) => {
    try {
      const response = await getUserProfile();

      if (response.success && response.user) {
        localStorage.setItem('kycStatus', response.kyc_status_form);
        const userData = response.user;
        const vendorProfile = userData.vendorProfile || {};

        const currentKycStatus = vendorProfile.kyc_status;

        if (showPopupOnChange && previousKycStatus !== null) {
          if (previousKycStatus === 0 && currentKycStatus === 1) {
            setShowKycPopup(true)
          }
        }

        setPreviousKycStatus(currentKycStatus);

        let businessHours = "";
        if (response.vendorListings && response.vendorListings.length > 0) {
          const listing = response.vendorListings[0];
          businessHours = listing.business_hours || "";
        }

        const hasBusinessDetails = !!(userData.vendor_name ||
          userData.bussness_name ||
          userData.bussness_address ||
          vendorProfile.company_type);

        let categoryIds = [];
        let subCategoryIds = [];
        let categoryNamesMap = {};

        if (response.vendorCategories && Array.isArray(response.vendorCategories)) {
          categoryIds = response.vendorCategories.map(vc => vc.id);

          response.vendorCategories.forEach(vc => {
            categoryNamesMap[vc.id] = vc.title;

            if (vc.subcategories && Array.isArray(vc.subcategories)) {
              vc.subcategories.forEach(sub => {
                subCategoryIds.push(sub.id);
              });
            }
          });

          console.log('Category IDs from vendorCategories:', categoryIds);
          console.log('Subcategory IDs from vendorCategories:', subCategoryIds);
          console.log('Category names map:', categoryNamesMap);
        }
        else if (userData.service_ids) {
          if (typeof userData.service_ids === 'string') {
            categoryIds = userData.service_ids.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
          } else if (Array.isArray(userData.service_ids)) {
            categoryIds = userData.service_ids;
          }
        }

        let serviceIds = [];
        let serviceNamesMap = {};

        if (response.services && Array.isArray(response.services)) {
          serviceIds = response.services.map(s => s.id);
          response.services.forEach(service => {
            serviceNamesMap[service.id] = service.title;
          });
          console.log('Service IDs from services:', serviceIds);
          console.log('Service names map:', serviceNamesMap);
        }
        else if (userData.service_ids) {
          if (typeof userData.service_ids === 'string') {
            serviceIds = userData.service_ids.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
          } else if (Array.isArray(userData.service_ids)) {
            serviceIds = userData.service_ids;
          }
        }

        setCategoryNamesMap(categoryNamesMap);
        setServiceNamesMap(serviceNamesMap);

        if (userData.image) {
          setExistingImage(userData.image);
          setImagePreview(userData.image);
        }

        let featureImageUrl = null;
        if (response.vendorListings && response.vendorListings.length > 0) {
          const listing = response.vendorListings[0];
          if (listing.feature_image_url) {
            featureImageUrl = listing.feature_image_url;
            setExistingFeatureImage(featureImageUrl);
            setFeatureImagePreview(featureImageUrl);
          }
        }

        setFormData(prev => ({
          ...prev,
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
          country_code: userData.country_code || "+91",
          vendor_name: userData.vendor_name || "",
          bussness_name: userData.bussness_name || "",
          bussness_address: userData.bussness_address || "",
          business_hours: businessHours,
          company_type: vendorProfile.company_type || "",
          company_website: userData.bussness_website || vendorProfile.company_website || "",
          company_bio: vendorProfile.company_bio || userData.bio || "",
          experience: userData.experience || "",
          category_ids: categoryIds,
          sub_category_ids: subCategoryIds,
          service_ids: serviceIds,
          street_address: vendorProfile.street_address || "",
          city: vendorProfile.city || "",
          state: vendorProfile.state || "",
          zip_code: vendorProfile.zip_code || "",
          country: vendorProfile.country || "India",
          tax_id: vendorProfile.tax_id || userData.gst_number || "",
          payout_method: vendorProfile.payout_method || "",
          paypal_email: vendorProfile.paypal_email || "",
          account_holder_name: vendorProfile.account_holder_name || "",
          bank_name: vendorProfile.bank_name || "",
          account_number: vendorProfile.account_number || "",
          routing_code: vendorProfile.routing_code || "",
          upi_id: vendorProfile.upi_id || "",
          authorized_representative: vendorProfile.authorized_representative === true || vendorProfile.authorized_representative === "1",
          terms_agreed: vendorProfile.terms_agreed === true,
          feature_image: featureImageUrl,
          hasBusinessDetails: hasBusinessDetails
        }));
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setMessage({
        type: 'error',
        text: 'Failed to load profile data. Please refresh the page.'
      });
    }
  };

  // Handle feature image change
  const handleFeatureImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB for feature image)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setMessage({
          type: 'error',
          text: 'Feature image size should be less than 5MB'
        });
        e.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setMessage({
          type: 'error',
          text: 'Please upload only image files (JPEG, PNG, GIF, WEBP)'
        });
        e.target.value = '';
        return;
      }

      // Clean up previous blob URL
      if (featureImagePreview && featureImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(featureImagePreview);
      }

      const previewUrl = URL.createObjectURL(file);
      setFeatureImagePreview(previewUrl);
      setExistingFeatureImage(null);

      setFormData(prev => ({
        ...prev,
        feature_image: file
      }));
    }
  };

  // Remove feature image
  const removeFeatureImage = () => {
    setFormData(prev => ({
      ...prev,
      feature_image: null
    }));
    setFeatureImagePreview(null);
    setExistingFeatureImage(null);

    // Clear file input using the feature image ref
    if (featureFileInputRef.current) {
      featureFileInputRef.current.value = '';
    }
  };

  // Clean up feature image preview on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
      if (featureImagePreview && featureImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(featureImagePreview);
      }
    };
  }, [imagePreview, featureImagePreview]);

  const fetchAllCategories = async (page = 1, limit = 50) => {
    try {
      setCategoriesLoading(true);

      const params = {
        page: page,
        limit: limit,
        sort_by: 'title',
        sort_order: 'asc'
      };
      const result = await getAllCategories(params);

      if (result.success && result.data) {
        const currentCategories = result.data.items.map(category => ({
          value: category.id,
          label: category.title,
          id: category.id,
          subcategories: category.subcategories || []
        }));

        if (page === 1) {
          setAllCategories(currentCategories);
          setCategories(currentCategories);
        } else {
          setAllCategories(prev => [...prev, ...currentCategories]);
          setCategories(prev => [...prev, ...currentCategories]);
        }

        if (result.data.pagination) {
          const { total, limit, page: currentPage } = result.data.pagination;
          const totalPages = Math.ceil(total / limit);
          setTotalCategoryPages(totalPages);
          setHasMoreCategories(currentPage < totalPages);
          setCurrentCategoryPage(currentPage);
        }
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const fetchAllServices = async () => {
    try {
      setServicesLoading(true);
      const response = await getAllServices();

      if (response.success && response.data) {
        setServices(response.data);

        const pkgs = [];
        response.data.forEach(service => {
          if (service.ServicePackages && service.ServicePackages.length > 0) {
            service.ServicePackages.forEach(pkg => {
              pkgs.push({
                value: pkg.id,
                label: pkg.title,
                id: pkg.id,
                serviceId: service.id,
                serviceTitle: service.title,
                amount: pkg.amount,
                description: pkg.description
              });
            });
          }
        });

        setServicePackages(pkgs);
        setFilteredPackages(pkgs);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setServicesLoading(false);
    }
  };

  const loadMoreCategories = () => {
    if (hasMoreCategories && !categoriesLoading) {
      fetchAllCategories(currentCategoryPage + 1);
    }
  };

  const validateForm = useCallback(() => {
    const newErrors = {};

      if (!formData.feature_image && !existingFeatureImage) {
    newErrors.feature_image = 'Feature image is required';
  }

    // Required fields validation
    if (!formData.company_type || !COMPANY_TYPES.includes(formData.company_type)) {
      newErrors.company_type = 'Please select a valid company type';
    }

    if (!formData.business_hours?.trim()) {
      newErrors.business_hours = 'Business hours are required';
    }

    if (!formData.company_bio || formData.company_bio.trim().length < 10) {
      newErrors.company_bio = 'Company bio must be at least 10 characters long';
    }

    if (!formData.street_address?.trim()) {
      newErrors.street_address = 'Street address is required';
    }

    if (!formData.city?.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state?.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.zip_code?.trim()) {
      newErrors.zip_code = 'ZIP code is required';
    }

    if (!formData.country?.trim()) {
      newErrors.country = 'Country is required';
    }

    // Boolean fields must be true
    if (formData.authorized_representative !== true) {
      newErrors.authorized_representative = 'You must confirm you are an authorized representative';
    }

    if (formData.terms_agreed !== true) {
      newErrors.terms_agreed = 'You must agree to the terms and conditions';
    }

    // Optional field validations (if provided)
    if (formData.company_website && !isValidUrl(formData.company_website)) {
      newErrors.company_website = 'Please enter a valid URL';
    }

    if (formData.email && !isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.phone && !isValidPhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

   
    // In validateForm function
    if (formData.tax_id && formData.tax_id.trim() !== '') {
      if (!validateGST(formData.tax_id)) {
        newErrors.tax_id = 'Please enter a valid GST number (e.g., 27AAPFU0939F1Z5)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData,existingFeatureImage]);

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone) => {
    return /^\d{10}$/.test(phone);
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    // Handle feature image separately
    if (name === 'feature_image') {
      handleFeatureImageChange(e);
      return;
    }

    // Handle profile image file
    if (type === 'file' && name === 'image') {
      const file = files[0];
      if (file) {
        // Validate file size (2MB to match hint)
        const maxSize = 2 * 1024 * 1024; // 2MB
        if (file.size > maxSize) {
          setMessage({
            type: 'error',
            text: 'File size should be less than 2MB'
          });
          // Clear the file input
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
          return;
        }

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
          setMessage({
            type: 'error',
            text: 'Please upload only image files (JPEG, PNG, GIF, WEBP)'
          });
          // Clear the file input
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
          return;
        }

        // Clean up previous blob URL
        if (imagePreview && imagePreview.startsWith('blob:')) {
          URL.revokeObjectURL(imagePreview);
        }

        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);
        setExistingImage(null);

        setFormData(prev => ({
          ...prev,
          image: file
        }));
      }
      return;
    }

    // Handle checkbox inputs
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    }
    // Handle all other inputs (text, select, etc.)
    else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCategorySelect = (category) => {
    setFormData(prev => {
      const isSelected = prev.category_ids.includes(category.id);

      if (isSelected) {
        return {
          ...prev,
          category_ids: prev.category_ids.filter(id => id !== category.id)
        };
      } else {
        return {
          ...prev,
          category_ids: [...prev.category_ids, category.id]
        };
      }
    });
  };

  const handleSubcategorySelect = (subcategory) => {
    setFormData(prev => {
      const isSelected = prev.sub_category_ids.includes(subcategory.id);

      if (isSelected) {
        return {
          ...prev,
          sub_category_ids: prev.sub_category_ids.filter(id => id !== subcategory.id)
        };
      } else {
        return {
          ...prev,
          sub_category_ids: [...prev.sub_category_ids, subcategory.id]
        };
      }
    });
  };

  const handlePackageSelect = (pkg) => {
    setFormData(prev => {
      const isSelected = prev.service_ids.includes(pkg.id);

      if (isSelected) {
        return {
          ...prev,
          service_ids: prev.service_ids.filter(id => id !== pkg.id)
        };
      } else {
        return {
          ...prev,
          service_ids: [...prev.service_ids, pkg.id]
        };
      }
    });
  };

  const removeCategory = (categoryId) => {
    setFormData(prev => ({
      ...prev,
      category_ids: prev.category_ids.filter(id => id !== categoryId)
    }));
  };

  const removeSubcategory = (subcategoryId) => {
    setFormData(prev => ({
      ...prev,
      sub_category_ids: prev.sub_category_ids.filter(id => id !== subcategoryId)
    }));
  };

  const removePackage = (packageId) => {
    setFormData(prev => ({
      ...prev,
      service_ids: prev.service_ids.filter(id => id !== packageId)
    }));
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      image: null
    }));
    setImagePreview(null);
    setExistingImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getSelectedCategoryLabels = () => {
    if (Object.keys(categoryNamesMap).length > 0) {
      return formData.category_ids.map(id => {
        return categoryNamesMap[id] || `Category ${id}`;
      });
    }

    return formData.category_ids.map(id => {
      const category = allCategories.find(cat => cat.id === id);
      return category ? category.label : id;
    });
  };

  const getSelectedSubcategoryLabels = () => {
    return formData.sub_category_ids.map(id => {
      const sub = subcategories.find(s => s.id === id);
      return sub ? sub.label : id;
    });
  };

  const getSelectedPackageLabels = () => {
    if (Object.keys(serviceNamesMap).length > 0) {
      return formData.service_ids.map(id => {
        return serviceNamesMap[id] || `Service ${id}`;
      });
    }

    return formData.service_ids.map(id => {
      const pkg = servicePackages.find(p => p.id === id);
      return pkg ? pkg.label : id;
    });
  };

  const handleSubmit = async (e) => {
   e.preventDefault();

  if (loading || apiCalled) {
    return;
  }

  // Check feature image requirement FIRST
  if (!formData.feature_image && !existingFeatureImage) {
    setMessage({ type: 'error', text: 'Feature image is required. Please upload a feature image.' });
    setErrors(prev => ({ ...prev, feature_image: 'Feature image is required' }));
    return;
  }

  // Then validate the rest of the form
  if (!validateForm()) {
    setMessage({ type: 'error', text: 'Please fix the errors in the form' });
    return;
  }
    setLoading(true);
    setMessage({ type: '', text: '' });
    setApiCalled(true);

    try {
      const submitData = new FormData();

      // Loop through all formData keys
      Object.keys(formData).forEach(key => {
        // Skip these keys - they're handled separately
        if (key === 'hasBusinessDetails' ||
          key === 'feature_image' ||
          key === 'image') {  // Add 'image' here to skip in the loop
          return;
        }

        if (Array.isArray(formData[key])) {
          if (formData[key].length > 0) {
            formData[key].forEach(item => {
              submitData.append(`${key}[]`, item);
            });
          }
        } else if (formData[key] !== null && formData[key] !== undefined) {
          const value = typeof formData[key] === 'boolean'
            ? String(formData[key])
            : formData[key];
          submitData.append(key, value);
        }
      });

      // Handle image file separately - ONLY ONCE
      if (formData.image instanceof File) {
        submitData.append('image', formData.image);
      }

      // Handle feature_image separately
      if (formData.feature_image instanceof File) {
        submitData.append('feature_image', formData.feature_image);
      }

      const response = await vendorProfileSetup(submitData);

      if (response.success) {
        setMessage({
          type: 'success',
          text: response.message || 'Vendor profile updated successfully!'
        });

        setIsEditing(false);

        // Pass true to check for KYC status change
        await fetchUserProfile(true);

        // Show success popup
        setSuccessMessage(response.message || 'Profile updated successfully!');

        const kycStatus = localStorage.getItem('kycStatus');
        console.log("kycStatus==============",kycStatus);

        if (kycStatus == 1) {
          setShowSuccessPopup(true);
          localStorage.setItem('kycStatus', 2);
        } else {
          setShowSuccessPopup(false);
        }

        toast.success('Profile updated successfully!');
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }

    } catch (error) {
      console.error('Error updating profile:', error);
      const errorMessage = error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Error updating profile. Please try again.';

      setMessage({
        type: 'error',
        text: errorMessage
      });

      setApiCalled(false);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setApiCalled(false);
      if (existingImage) {
        setImagePreview(existingImage);
      }
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setApiCalled(false);
    setErrors({});
    setMessage({ type: '', text: '' });

    fetchUserProfile();

    if (existingImage) {
      setImagePreview(existingImage);
    } else {
      setImagePreview(null);
    }

    if (existingFeatureImage) {
      setFeatureImagePreview(existingFeatureImage);
    } else {
      setFeatureImagePreview(null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (featureFileInputRef.current) {
      featureFileInputRef.current.value = '';
    }
  };

  // Function to navigate to KYC
  const goToKyc = () => {
    setShowSuccessPopup(false);
    setShowKycPopup(false);
    navigate('/vendor-dashboard', {
      state: { openKyc: true }
    });
    // You can also navigate directly to KYC component if you have a route
    // navigate('/vendor-kyc');
  };

  useEffect(() => {
    if (message.type === 'success') {
      const timer = setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [message]);

  const validateGST = (gst) => {
    if (!gst || gst.trim() === '') return true;
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;
    return gstRegex.test(gst.toUpperCase());
  };

  if (showKycScreen) {
    return <KYCSetupWrapper />;
  }
  return (
    <div className="myprofile-container">
      <div className="myprofile-header">
        <h1 className="myprofile-title">My Profile</h1>
        <div className="myprofile-actions">
          {!isEditing ? (
            <button
              type="button"
              className="myprofile-edit-btn"
              onClick={handleEditToggle}
            >
              <i className="fas fa-edit"></i> Edit Profile
            </button>
          ) : null}
        </div>
      </div>

      {message.text && (
        <div className={`myprofile-message myprofile-${message.type}`}>
          <div className="myprofile-message-content">
            {message.type === 'success' && (
              <i className="fas fa-check-circle myprofile-message-icon"></i>
            )}
            {message.type === 'error' && (
              <i className="fas fa-exclamation-circle myprofile-message-icon"></i>
            )}
            {message.text}
          </div>
          <button
            className="myprofile-message-close"
            onClick={() => setMessage({ type: '', text: '' })}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      <form
        id="myprofile-form"
        onSubmit={handleSubmit}
        className="myprofile-form"
        noValidate
        encType="multipart/form-data"
      >
        {/* Personal Information Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Personal Information</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`myprofile-input ${errors.name ? 'myprofile-input-error' : ''}`}
              placeholder="Enter your full name"
              disabled={!isEditing}
            />
            {errors.name && <div className="myprofile-error-text">{errors.name}</div>}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`myprofile-input ${errors.email ? 'myprofile-input-error' : ''}`}
              placeholder="Enter your email address"
              disabled={true} />
            {errors.email && <div className="myprofile-error-text">{errors.email}</div>}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`myprofile-input ${errors.phone ? 'myprofile-input-error' : ''}`}
              placeholder="Enter your phone number "
              disabled={true} />
            {errors.phone && <div className="myprofile-error-text">{errors.phone}</div>}
          </div>
        </div>

        {/* Business Details Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Business Details</h2>
          <div className="myprofile-form-group">
            <label className="myprofile-label">Vendor Name</label>
            <input
              type="text"
              name="vendor_name"
              value={formData.vendor_name}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="Enter your vendor name"
              disabled={!isEditing && formData.vendor_name}

            />
          </div>
          <div className="myprofile-form-group">
            <label className="myprofile-label">Business Name</label>
            <input
              type="text"
              name="bussness_name"
              value={formData.bussness_name}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="Enter your business name"
              disabled={!isEditing || formData.hasBusinessDetails}
            />
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Business Address</label>
            <input
              type="text"
              name="bussness_address"
              value={formData.bussness_address}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="Enter your address"
              disabled={!isEditing && formData.bussness_address}
            />
          </div>

          <div className="myprofile-form-group">
  <label className="myprofile-label">Business Hours <span style={{ color: 'red' }}>*</span></label>
            <input
              type="text"
              name="business_hours"
              value={formData.business_hours}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="e.g., Mon-Fri: 9AM-6PM, Sat-Sun: 10AM-4PM"
              disabled={!isEditing}
            />
          </div>

          <div className="myprofile-form-group">
  <label className="myprofile-label">Company Type <span style={{ color: 'red' }}>*</span></label>
            <select
              name="company_type"
              value={formData.company_type}
              onChange={handleChange}
              className={`myprofile-input ${errors.company_type ? 'myprofile-input-error' : ''}`}
              required
              disabled={!isEditing}>
              <option value="">Select Company Type</option>
              {COMPANY_TYPES.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.company_type && (
              <div className="myprofile-error-text">{errors.company_type}</div>
            )}
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Company Website</label>
            <input
              type="url"
              name="company_website"
              value={formData.company_website}
              onChange={handleChange}
              className={`myprofile-input ${errors.company_website ? 'myprofile-input-error' : ''}`}
              placeholder="https://exampleevents.com"
              disabled={!isEditing}
            />
            {errors.company_website && (
              <div className="myprofile-error-text">{errors.company_website}</div>
            )}
          </div>

          <div className="myprofile-form-group">
  <label className="myprofile-label">Company Bio <span style={{ color: 'red' }}>*</span></label>
            <textarea
              name="company_bio"
              value={formData.company_bio}
              onChange={handleChange}
              className={`myprofile-textarea ${errors.company_bio ? 'myprofile-input-error' : ''}`}
              required
              placeholder="eg. we organize corporate and wedding events."
              minLength="10"
              rows="4"
              disabled={!isEditing}
            />
            {errors.company_bio && (
              <div className="myprofile-error-text">{errors.company_bio}</div>
            )}
            <p>Note: Write a brief description (100–150 words) about your business, services, experience, and specialties. This will be shown on your profile.</p>
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Experience (Years)</label>
            <input
              type="number"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="5"
              min="0"
              disabled={!isEditing}
            />
          </div>
        </div>

        {/* Categories Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Categories</h2>

          {formData.category_ids.length > 0 && (
            <div className="selected-items-container">
              <label className="myprofile-label">Selected Categories:</label>
              <div className="selected-tags">
                {getSelectedCategoryLabels().map((label, index) => (
                  <div key={formData.category_ids[index]} className="selected-tag">
                    <span>{label}</span>
                    {isEditing && (
                      <button
                        type="button"
                        className="remove-tag-btn"
                        onClick={() => removeCategory(formData.category_ids[index])}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="myprofile-form-group" ref={categoryDropdownRef}>
            <label className="myprofile-label">Select Categories</label>
            <div
              className={`myprofile-dropdown-display ${showCategoryDropdown ? 'active' : ''} ${!isEditing ? 'disabled' : ''}`}
              onClick={() => isEditing && setShowCategoryDropdown(!showCategoryDropdown)}
            >
              {formData.category_ids.length > 0
                ? `${formData.category_ids.length} category(s) selected`
                : 'Select Categories'}
              <i className={`fas ${showCategoryDropdown ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
            </div>

            {showCategoryDropdown && isEditing && (
              <div className="myprofile-dropdown-content">
                <div className="myprofile-dropdown-search">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    placeholder="Search categories..."
                    value={categorySearchTerm}
                    onChange={(e) => setCategorySearchTerm(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>

                <div className="myprofile-dropdown-list">
                  {categoriesLoading ? (
                    <div className="myprofile-loading-option">
                      {/* <i className="fas fa-spinner fa-spin"></i> Loading categories... */}
                    </div>
                  ) : categories.length === 0 ? (
                    <div className="myprofile-no-results">No categories found</div>
                  ) : (
                    categories.map(category => (
                      <div
                        key={category.value}
                        className={`myprofile-dropdown-option ${formData.category_ids.includes(category.id) ? 'selected' : ''}`}
                        onClick={() => handleCategorySelect(category)}
                      >
                        <input
                          type="checkbox"
                          checked={formData.category_ids.includes(category.id)}
                          onChange={() => { }}
                          className="myprofile-checkbox-input"
                        />
                        {category.label}
                      </div>
                    ))
                  )}

                  {hasMoreCategories && !categorySearchTerm && (
                    <button
                      type="button"
                      className="myprofile-load-more-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        loadMoreCategories();
                      }}
                      disabled={categoriesLoading}
                    >
                      {categoriesLoading ? 'Loading...' : `Load More (Page ${currentCategoryPage + 1} of ${totalCategoryPages})`}
                    </button>
                  )}
                </div>
              </div>
            )}

            {!formData.category_ids.length && !showCategoryDropdown && isEditing && (
              <small className="myprofile-hint">Click to select categories</small>
            )}
          </div>
        </div>

        {/* Subcategories Section */}
        {formData.category_ids.length > 0 && (
          <div className="myprofile-form-section">
            <h2 className="myprofile-section-title">Subcategories</h2>

            {formData.sub_category_ids.length > 0 && (
              <div className="selected-items-container">
                <label className="myprofile-label">Selected Subcategories:</label>
                <div className="selected-tags">
                  {getSelectedSubcategoryLabels().map((label, index) => (
                    <div
                      key={formData.sub_category_ids[index]}
                      className="selected-tag"
                    >
                      <span>{label}</span>
                      {isEditing && (
                        <button
                          type="button"
                          className="remove-tag-btn"
                          onClick={() =>
                            removeSubcategory(formData.sub_category_ids[index])
                          }
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isEditing && (
              <div className="myprofile-form-group" ref={subcategoryDropdownRef}>
                <label className="myprofile-label">
                  Select Subcategories (Optional)
                </label>

                <div
                  className={`myprofile-dropdown-display ${showSubcategoryDropdown ? 'active' : ''}`}
                  onClick={() =>
                    setShowSubcategoryDropdown(!showSubcategoryDropdown)
                  }
                >
                  {formData.sub_category_ids.length > 0
                    ? `${formData.sub_category_ids.length} subcategory(s) selected`
                    : 'Select Subcategories'}
                  <i
                    className={`fas ${showSubcategoryDropdown
                      ? 'fa-chevron-up'
                      : 'fa-chevron-down'}`}
                  ></i>
                </div>

                {showSubcategoryDropdown && (
                  <div className="myprofile-dropdown-content">
                    <div className="myprofile-dropdown-search">
                      <i className="fas fa-search"></i>
                      <input
                        type="text"
                        placeholder="Search subcategories..."
                        value={subcategorySearchTerm}
                        onChange={(e) =>
                          setSubcategorySearchTerm(e.target.value)
                        }
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>

                    <div className="myprofile-dropdown-list">
                      {filteredSubcategories.length === 0 ? (
                        <div className="myprofile-no-results">
                          No subcategories available
                        </div>
                      ) : (
                        filteredSubcategories.map((sub) => (
                          <div
                            key={sub.id}
                            className={`myprofile-dropdown-option ${formData.sub_category_ids.includes(sub.id)
                              ? 'selected'
                              : ''}`}
                            onClick={() => handleSubcategorySelect(sub)}
                          >
                            <input
                              type="checkbox"
                              checked={formData.sub_category_ids.includes(sub.id)}
                              readOnly
                              className="myprofile-checkbox-input"
                            />
                            <div className="item-info">
                              <div className="item-title">{sub.label}</div>
                              {sub.categoryName && (
                                <div className="item-category">
                                  from {sub.categoryName}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {!formData.sub_category_ids.length &&
                  !showSubcategoryDropdown && (
                    <small className="myprofile-hint">
                      Select subcategories that you offer
                    </small>
                  )}
              </div>
            )}
          </div>
        )}

        {/* Service Packages Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Service Packages</h2>

          {formData.service_ids.length > 0 && (
            <div className="selected-items-container">
              <label className="myprofile-label">Selected Packages:</label>
              <div className="selected-tags">
                {getSelectedPackageLabels().map((label, index) => {
                  const pkgId = formData.service_ids[index];
                  return (
                    <div key={pkgId} className="selected-tag">
                      <span>{label}</span>
                      {isEditing && (
                        <button
                          type="button"
                          className="remove-tag-btn"
                          onClick={() => removePackage(pkgId)}
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {isEditing && (
            <div className="myprofile-form-group" ref={packageDropdownRef}>
              <label className="myprofile-label">
                Select Service Packages
              </label>

              <div
                className={`myprofile-dropdown-display ${showPackageDropdown ? 'active' : ''}`}
                onClick={() => setShowPackageDropdown(!showPackageDropdown)}
              >
                {formData.service_ids.length > 0
                  ? `${formData.service_ids.length} package(s) selected`
                  : 'Select Service Packages'}
                <i
                  className={`fas ${showPackageDropdown
                    ? 'fa-chevron-up'
                    : 'fa-chevron-down'}`}
                />
              </div>

              {showPackageDropdown && (
                <div className="myprofile-dropdown-content">
                  <div className="myprofile-dropdown-search">
                    <i className="fas fa-search"></i>
                    <input
                      type="text"
                      placeholder="Search packages..."
                      value={packageSearchTerm}
                      onChange={(e) => setPackageSearchTerm(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>

                  <div className="myprofile-dropdown-list">
                    {servicesLoading ? (
                      <div className="myprofile-loading-option">
                        <i className="fas fa-spinner fa-spin"></i> Loading packages...
                      </div>
                    ) : filteredPackages.length === 0 ? (
                      <div className="myprofile-no-results">
                        No packages available
                      </div>
                    ) : (
                      filteredPackages.map(pkg => (
                        <div
                          key={pkg.id}
                          className={`myprofile-dropdown-option ${formData.service_ids.includes(pkg.id)
                            ? 'selected'
                            : ''}`}
                          onClick={() => handlePackageSelect(pkg)}
                        >
                          <input
                            type="checkbox"
                            checked={formData.service_ids.includes(pkg.id)}
                            readOnly
                            className="myprofile-checkbox-input"
                          />
                          <div className="item-info">
                            <div className="item-title">{pkg.label}</div>
                            {pkg.amount && (
                              <div className="item-subtitle">
                                ₹ {pkg.amount}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {!formData.service_ids.length &&
                !showPackageDropdown && (
                  <small className="myprofile-hint">
                    Select service packages that you offer
                  </small>
                )}
            </div>
          )}
        </div>

        {/* Physical Address Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Physical Address</h2>

          <div className="myprofile-form-group">
  <label className="myprofile-label">Street Address <span style={{ color: 'red' }}>*</span></label>
            <input
              type="text"
              name="street_address"
              value={formData.street_address}
              onChange={handleChange}
              className={`myprofile-input ${errors.street_address ? 'myprofile-input-error' : ''}`}
              required
              placeholder="123 Event Street"
              disabled={!isEditing}
            />
            {errors.street_address && (
              <div className="myprofile-error-text">{errors.street_address}</div>
            )}
          </div>

          <div className="myprofile-form-row">
            <div className="myprofile-form-group myprofile-form-group-half">
  <label className="myprofile-label">City <span style={{ color: 'red' }}>*</span></label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className={`myprofile-input ${errors.city ? 'myprofile-input-error' : ''}`}
                required
                placeholder="Bangalore"
                disabled={!isEditing}
              />
              {errors.city && (
                <div className="myprofile-error-text">{errors.city}</div>
              )}
            </div>

            <div className="myprofile-form-group myprofile-form-group-half">
  <label className="myprofile-label">State <span style={{ color: 'red' }}>*</span></label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className={`myprofile-input ${errors.state ? 'myprofile-input-error' : ''}`}
                required
                placeholder="Karnataka"
                disabled={!isEditing}
              />
              {errors.state && (
                <div className="myprofile-error-text">{errors.state}</div>
              )}
            </div>
          </div>

          <div className="myprofile-form-row">
            <div className="myprofile-form-group myprofile-form-group-half">
  <label className="myprofile-label">ZIP Code <span style={{ color: 'red' }}>*</span></label>
              <input
                type="text"
                name="zip_code"
                value={formData.zip_code}
                onChange={handleChange}
                className={`myprofile-input ${errors.zip_code ? 'myprofile-input-error' : ''}`}
                required
                placeholder="560001"
                disabled={!isEditing}
              />
              {errors.zip_code && (
                <div className="myprofile-error-text">{errors.zip_code}</div>
              )}
            </div>

            <div className="myprofile-form-group myprofile-form-group-half">
  <label className="myprofile-label">Country <span style={{ color: 'red' }}>*</span></label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className={`myprofile-input ${errors.country ? 'myprofile-input-error' : ''}`}
                required
                placeholder="India"
                disabled={true} />
              {errors.country && (
                <div className="myprofile-error-text">{errors.country}</div>
              )}
            </div>
          </div>
        </div>

        {/* Tax Information Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Tax Information</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Tax ID (GSTIN)</label>
            <input
              type="text"
              name="tax_id"
              value={formData.tax_id}
              onChange={handleChange}
              className={`myprofile-input ${errors.tax_id ? 'myprofile-input-error' : ''}`}
              placeholder="27AAPFU0939F1Z5"
              disabled={!isEditing}
              maxLength="15"
            />
            {errors.tax_id && (
              <div className="myprofile-error-text">{errors.tax_id}</div>
            )}
            <p style={{ paddingTop: 10 }}>Note: Providing GSTIN is optional. If you are GST-registered, please enter your valid GST number for proper tax invoicing and compliance.</p>
          </div>
        </div>

        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Payout Information</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Payout Method</label>
            <select
              name="payout_method"
              value={formData.payout_method}
              onChange={handleChange}
              className="myprofile-input"
              disabled={!isEditing}
            >
              <option value="">Select Payout Method</option>
              {PAYOUT_METHODS.map(method => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
            <p style={{ paddingTop: 10 }}>Note: We are collecting your preferred payout method to enable seamless payment processing in future platform updates. This information will be securely stored and used only when payout functionality is activated.</p>
          </div>

          <div className="myprofile-form-group">
            <label className="myprofile-label">PayPal Email</label>
            <input
              type="email"
              name="paypal_email"
              value={formData.paypal_email}
              onChange={handleChange}
              className="myprofile-input"
              placeholder="your-email@example.com"
              disabled={!isEditing}
            />
            <small className="myprofile-hint">Enter your PayPal email address for receiving payments</small>
          </div>
        </div>

        {/* Agreements Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Agreements</h2>

          <div className="myprofile-checkbox-group">
            <label className="myprofile-checkbox-label">
              <input
                type="checkbox"
                name="authorized_representative"
                checked={formData.authorized_representative}
                onChange={handleChange}
                disabled={!isEditing}
              />
  <span className="checkbox-text">I confirm that I am an authorized representative of this company <span style={{ color: 'red' }}>*</span></span>
            </label>
            {errors.authorized_representative && (
              <div className="myprofile-error-text">{errors.authorized_representative}</div>
            )}
          </div>

          <div className="myprofile-checkbox-group">
            <label className="myprofile-checkbox-label">
              <input
                type="checkbox"
                name="terms_agreed"
                checked={formData.terms_agreed}
                onChange={handleChange}
                disabled={!isEditing}
              />
              <span className="checkbox-text ">
                I agree to the{' '}
                <Link
                  to="/terms-and-conditions"
                  className="terms-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  terms and conditions
                </Link>
                <span style={{ color: 'red' }}>*</span>
              </span>
            </label>
            {errors.terms_agreed && (
              <div className="myprofile-error-text">{errors.terms_agreed}</div>
            )}
          </div>
        </div>

        {/* Image Upload Section */}
        <div className="myprofile-form-section">
          <h2 className="myprofile-section-title">Profile Image</h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Upload Image</label>
            <input
              type="file"
              name="image"
              ref={fileInputRef}
              onChange={handleChange}
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="myprofile-file-input"
              disabled={!isEditing}
            />
            <small className="myprofile-hint">Max file size: 2MB. Allowed formats: JPEG, PNG, GIF, WEBP </small>

            {imagePreview && (
              <div className="image-preview-wrapper">
                <div className="image-preview-container">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="image-preview"
                  />
                  {isEditing && (
                    <button
                      type="button"
                      className="image-remove-icon"
                      onClick={removeImage}
                      title="Remove image"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  )}
                </div>
                {!isEditing && existingImage && (
                  <div className="image-info">
                    <small>Current profile image</small>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Feature Image Upload Section */}
        <div className="myprofile-form-section">
  <h2 className="myprofile-section-title">Feature Image <span style={{ color: 'red' }}>*</span></h2>

          <div className="myprofile-form-group">
            <label className="myprofile-label">Upload Feature Image (Cover Image)</label>
            <input
              type="file"
              name="feature_image"
              ref={featureFileInputRef}
              onChange={handleChange}
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="myprofile-file-input"
              disabled={!isEditing}
            />
            <small className="myprofile-hint">
              Max file size: 5MB. Allowed formats: JPEG, PNG, GIF, WEBP.
            </small>

            {featureImagePreview && (
              <div className="image-preview-wrapper">
                <div className="image-preview-container">
                  <img
                    src={featureImagePreview}
                    alt="Feature Preview"
                    className="image-preview"
                  />
                  {isEditing && (
                    <button
                      type="button"
                      className="image-remove-icon"
                      onClick={removeFeatureImage}
                      title="Remove feature image"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  )}
                </div>
                {!isEditing && existingFeatureImage && (
                  <div className="image-info">
                    <small>Current feature image</small>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="myprofile-form-actions">
            <button
              type="button"
              className="myprofile-cancel-btn"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="myprofile-save-btn"
              disabled={loading || apiCalled}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </form>

      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="success-popup-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="success-popup" style={{
            background: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '400px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
            animation: 'fadeIn 0.3s ease'
          }}>
            <div className="popup-icon" style={{
              width: '60px',
              height: '60px',
              background: '#4CAF50',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'white',
              fontSize: '30px'
            }}>
              <i className="fas fa-check-circle"></i>
            </div>
            <h3 style={{
              fontSize: '22px',
              color: '#333',
              marginBottom: '10px',
              fontWeight: '600'
            }}>Success!</h3>
            <p style={{
              color: '#666',
              marginBottom: '25px',
              lineHeight: '1.5',
              fontSize: '16px'
            }}>
              {successMessage || 'Your profile has been updated successfully!'}
            </p>
            <div style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center'
            }}>
              <button
                onClick={() => setShowKycScreen(true)}
                style={{
                  background: '#351450',
                  color: 'white',
                  border: 'none',
                  padding: '12px 25px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '15px',
                  transition: 'all 0.3s ease',
                  flex: '1'
                }}
                onMouseOver={(e) => e.target.style.background = '#4a1d6e'}
                onMouseOut={(e) => e.target.style.background = '#351450'}
              >
                Go to KYC
              </button>
              <button
                onClick={() => setShowSuccessPopup(false)}
                style={{
                  background: '#f8f9fa',
                  color: '#666',
                  border: '1px solid #dee2e6',
                  padding: '12px 25px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '15px',
                  transition: 'all 0.3s ease',
                  flex: '1'
                }}
                onMouseOver={(e) => e.target.style.background = '#e9ecef'}
                onMouseOut={(e) => e.target.style.background = '#f8f9fa'}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KYC Popup */}
      {showKycPopup && (
        <div className="kyc-popup-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="kyc-popup" style={{
            background: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '400px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
          }}>
            <div className="popup-icon" style={{
              width: '60px',
              height: '60px',
              background: '#351450',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'white',
              fontSize: '24px'
            }}>
              <i className="fas fa-id-card"></i>
            </div>
            <h3 style={{
              fontSize: '20px',
              color: '#333',
              marginBottom: '10px'
            }}>Profile Complete!</h3>
            <p style={{
              color: '#666',
              marginBottom: '20px',
              lineHeight: '1.5'
            }}>
              Your profile is now complete. Please proceed with KYC verification to start receiving bookings.
            </p>
            <div style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center'
            }}>
              <button
                onClick={goToKyc}
                style={{
                  background: '#351450',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#4a1d6e'}
                onMouseOut={(e) => e.target.style.background = '#351450'}
              >
                Complete KYC Now
              </button>
              <button
                onClick={() => setShowKycPopup(false)}
                style={{
                  background: '#f8f9fa',
                  color: '#666',
                  border: '1px solid #dee2e6',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#e9ecef'}
                onMouseOut={(e) => e.target.style.background = '#f8f9fa'}
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add animation keyframes to your CSS file or in a style tag */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default MyProfile;