import React, { useState, useEffect, useRef } from 'react';
import '../containers/Login/Login.css';
import {
    getAllCategories,
    getLocations,
    vendorRegister,
    verifyVendorOTP,
    resendVendorOTP
} from '../api/api';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { Link } from "react-router-dom";

const VendorSignup = () => {
    const [formData, setFormData] = useState({
        businessName: '',
        vendorName: '',
        experience: '',
        city: '',
        vendorType: '',
        subVendorType: [],
        email: '',
        phone: '',
        address: '',
        website: '',
        socialMedia: '',
        password: '',
        confirmPassword: '',
        agreeTerms: false
    });
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [registeredVendorData, setRegisteredVendorData] = useState(null);

    const [otp, setOtp] = useState(['', '', '', '']);
    const [otpLoading, setOtpLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [verificationSuccess, setVerificationSuccess] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState([]);

    const [vendorTypeOptions, setVendorTypeOptions] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoriesError, setCategoriesError] = useState(null);
    const [hasMoreCategories, setHasMoreCategories] = useState(true);
    const [currentCategoryPage, setCurrentCategoryPage] = useState(1);
    const [totalCategoryPages, setTotalCategoryPages] = useState(1);

    const [subCategoryOptions, setSubCategoryOptions] = useState([]);

    const [cityOptions, setCityOptions] = useState([]);
    const [allCities, setAllCities] = useState([]);
    const [loadingCities, setLoadingCities] = useState(true);
    const [citiesError, setCitiesError] = useState(null);
    const [hasMoreCities, setHasMoreCities] = useState(true);
    const [currentCityPage, setCurrentCityPage] = useState(1);
    const [totalCityPages, setTotalCityPages] = useState(1);

    const [categorySearchTerm, setCategorySearchTerm] = useState('');
    const [citySearchTerm, setCitySearchTerm] = useState('');
    const [subCategorySearchTerm, setSubCategorySearchTerm] = useState('');

    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [showCityDropdown, setShowCityDropdown] = useState(false);
    const [showSubCategoryDropdown, setShowSubCategoryDropdown] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [apiError, setApiError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

    const categoryDropdownRef = useRef(null);
    const cityDropdownRef = useRef(null);
    const subCategoryDropdownRef = useRef(null);

    const passwordRules = [
        { test: (pwd) => pwd.length >= 8, message: "At least 8 characters" },
        { test: (pwd) => /[A-Z]/.test(pwd), message: "One uppercase letter" },
        { test: (pwd) => /[a-z]/.test(pwd), message: "One lowercase letter" },
        { test: (pwd) => /[0-9]/.test(pwd), message: "One number" },
        { test: (pwd) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd), message: "One special character" }
    ];

    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [countdown]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
                setShowCategoryDropdown(false);
            }
            if (cityDropdownRef.current && !cityDropdownRef.current.contains(event.target)) {
                setShowCityDropdown(false);
            }
            if (subCategoryDropdownRef.current && !subCategoryDropdownRef.current.contains(event.target)) {
                setShowSubCategoryDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const fetchAllCategories = async (page = 1, limit = 100) => {
        try {
            setLoadingCategories(true);
            setCategoriesError(null);

            const params = {
                page: page,
                limit: limit,
                sort_by: 'title',
                sort_order: 'asc'
            };

            const result = await getAllCategories(params);

            if (result.success && result.data) {
                const currentCategories = result.data.items.map(category => ({
                    value: category.id || category.slug,
                    label: category.title || category.name,
                    id: category.id,
                    parent_id: category.parent_id || null,
                    subcategories: category.subcategories ? category.subcategories.map(sub => ({
                        value: sub.id || sub.slug,
                        label: sub.title || sub.name,
                        id: sub.id,
                        parent_id: sub.parent_id || category.id
                    })) : []
                }));

                if (page === 1) {
                    setAllCategories(currentCategories);
                    setVendorTypeOptions(currentCategories);
                } else {
                    setAllCategories(prev => [...prev, ...currentCategories]);
                    setVendorTypeOptions(prev => [...prev, ...currentCategories]);
                }

                if (result.data.pagination) {
                    const { total, limit, page: currentPage } = result.data.pagination;
                    const totalPages = Math.ceil(total / limit);
                    setTotalCategoryPages(totalPages);
                    setHasMoreCategories(currentPage < totalPages);
                    setCurrentCategoryPage(currentPage);
                }

                if (!result.data.pagination && result.data.items.length < limit) {
                    setHasMoreCategories(false);
                }

            } else if (result.data && Array.isArray(result.data)) {
                const categories = result.data.map(category => ({
                    value: category.id || category.slug,
                    label: category.title || category.name,
                    id: category.id,
                    parent_id: category.parent_id || null,
                    subcategories: category.subcategories ? category.subcategories.map(sub => ({
                        value: sub.id || sub.slug,
                        label: sub.title || sub.name,
                        id: sub.id,
                        parent_id: sub.parent_id || category.id
                    })) : []
                }));
                setAllCategories(categories);
                setVendorTypeOptions(categories);
                setHasMoreCategories(false);
            } else {
                throw new Error('Invalid API response structure');
            }

        } catch (err) {
            console.error("Failed to fetch categories:", err);
            setCategoriesError("Failed to load vendor categories. Using default options.");
            setVendorTypeOptions(getDefaultCategories());
            setAllCategories(getDefaultCategories());
        } finally {
            setLoadingCategories(false);
        }
    };

    const fetchAllCities = async (page = 1, limit = 100) => {
        try {
            setLoadingCities(true);
            setCitiesError(null);

            const params = {
                page: page,
                limit: limit,
                sort_by: 'title',
                sort_order: 'asc',
                status: 'active'
            };

            const result = await getLocations(params);
            if (result.success && result.data) {
                const currentCities = result.data.items.map(city => ({
                    value: city.id || city.slug,
                    label: city.title || city.name || city.city_name,
                    id: city.id,
                    state: city.state || '',
                    country: city.country || 'India'
                }));

                if (page === 1) {
                    setAllCities(currentCities);
                    setCityOptions(currentCities);
                } else {
                    setAllCities(prev => [...prev, ...currentCities]);
                    setCityOptions(prev => [...prev, ...currentCities]);
                }

                if (result.data.pagination) {
                    const { total, limit, page: currentPage } = result.data.pagination;
                    const totalPages = Math.ceil(total / limit);
                    setTotalCityPages(totalPages);
                    setHasMoreCities(currentPage < totalPages);
                    setCurrentCityPage(currentPage);
                }

                if (!result.data.pagination && result.data.items.length < limit) {
                    setHasMoreCities(false);
                }

            } else if (result.data && Array.isArray(result.data)) {
                const cities = result.data.map(city => ({
                    value: city.id || city.slug,
                    label: city.title || city.name || city.city_name,
                    id: city.id,
                    state: city.state || '',
                    country: city.country || 'India'
                }));
                setAllCities(cities);
                setCityOptions(cities);
                setHasMoreCities(false);
            } else {
                console.warn("Unexpected cities API structure:", result);
                throw new Error('Invalid cities API response');
            }

        } catch (err) {
            console.error("Failed to fetch cities:", err);
            setCitiesError("Failed to load cities. Using default options.");
            setCityOptions(getDefaultCities());
            setAllCities(getDefaultCities());
        } finally {
            setLoadingCities(false);
        }
    };

    const loadMoreCategories = () => {
        if (hasMoreCategories && !loadingCategories) {
            fetchAllCategories(currentCategoryPage + 1);
        }
    };

    const loadMoreCities = () => {
        if (hasMoreCities && !loadingCities) {
            fetchAllCities(currentCityPage + 1);
        }
    };

    const getDefaultCategories = () => {
        return [
            'Photographer', 'Venue', 'Catering', 'Decoration',
            'Entertainment', 'Makeup Artist', 'DJ', 'Florist',
            'Lighting', 'Sound System', 'Transportation', 'Wedding Planner'
        ].map(type => ({
            value: type.toLowerCase().replace(/\s+/g, '-'),
            label: type,
            id: type.toLowerCase().replace(/\s+/g, '-'),
            parent_id: null,
            subcategories: []
        }));
    };

    const getDefaultCities = () => {
        return [
            'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad',
            'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
            'Jaipur', 'Lucknow', 'Chandigarh', 'Goa'
        ].map(city => ({
            value: city.toLowerCase().replace(/\s+/g, '-'),
            label: city,
            id: city.toLowerCase().replace(/\s+/g, '-')
        }));
    };

    useEffect(() => {
        fetchAllCategories(1, 50);
        fetchAllCities(1, 50);
    }, []);

    const validatePassword = (password) => {
        const errors = passwordRules
            .filter(rule => !rule.test(password))
            .map(rule => rule.message);
        setPasswordErrors(errors);
        return errors.length === 0;
    };


    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        let processedValue = value;

        // if (name === 'phone') {
        //     if (value === '+' || value === '+9' || value === '+91') {
        //         processedValue = '+91';
        //     } else if (value.length < 3) {
        //         processedValue = '+91';
        //     } else {
        //         if (!value.startsWith('+91')) {
        //             processedValue = '+91' + value.replace(/^\+\d{0,3}/, '');
        //         }
        //         const digitsOnly = value.replace(/^\+\d{2}/, '').replace(/\D/g, '');
        //         processedValue = '+91' + digitsOnly;
        //         if (processedValue.length > 13) {
        //             processedValue = processedValue.slice(0, 13);
        //         }
        //     }
        // }


        if (name === 'phone') {
            processedValue = value.replace(/\D/g, '');

            if (processedValue.length > 10) {
                processedValue = processedValue.slice(0, 10);
            }
        }


        if (name === 'website' && value && !value.startsWith('http')) {
            processedValue = 'https://' + value;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : processedValue
        }));

        if (name === 'password') {
            validatePassword(value);
        }

        if (apiError) setApiError(null);
        if (successMessage) setSuccessMessage('');
    };

    const handleCategorySelect = (category) => {
        setFormData(prev => ({
            ...prev,
            vendorType: category.value,
            subVendorType: []
        }));

        const selectedCategory = allCategories.find(cat => cat.id === category.id);
        const subcategories = selectedCategory?.subcategories || [];
        setSubCategoryOptions(subcategories);

        setShowCategoryDropdown(false);
        setCategorySearchTerm('');
        setVendorTypeOptions(allCategories);
    };

    const handleSubCategorySelect = (subCategory) => {
        setFormData(prev => {
            const isSelected = prev.subVendorType.includes(subCategory.value);

            if (isSelected) {
                return {
                    ...prev,
                    subVendorType: prev.subVendorType.filter(val => val !== subCategory.value)
                };
            } else {
                return {
                    ...prev,
                    subVendorType: [...prev.subVendorType, subCategory.value]
                };
            }
        });
    };

    const removeSubCategory = (subCategoryValue) => {
        setFormData(prev => ({
            ...prev,
            subVendorType: prev.subVendorType.filter(val => val !== subCategoryValue)
        }));
    };

    const handleCitySelect = (city) => {
        setFormData(prev => ({
            ...prev,
            city: city.value
        }));
        setShowCityDropdown(false);
        setCitySearchTerm('');
        setCityOptions(allCities);
    };

    const handleCategorySearchChange = (e) => {
        const value = e.target.value;
        setCategorySearchTerm(value);

        if (value.trim() === '') {
            setVendorTypeOptions(allCategories);
        } else {
            const filtered = allCategories.filter(category =>
                category.label.toLowerCase().includes(value.toLowerCase())
            );
            setVendorTypeOptions(filtered);
        }
    };

    const handleSubCategorySearchChange = (e) => {
        const value = e.target.value;
        setSubCategorySearchTerm(value);

        if (formData.vendorType) {
            const selectedCategory = allCategories.find(cat => cat.value === formData.vendorType);
            const allSubs = selectedCategory?.subcategories || [];

            if (value.trim() === '') {
                setSubCategoryOptions(allSubs);
            } else {
                const filtered = allSubs.filter(sub =>
                    sub.label.toLowerCase().includes(value.toLowerCase())
                );
                setSubCategoryOptions(filtered);
            }
        }
    };

    const handleCitySearchChange = (e) => {
        const value = e.target.value;
        setCitySearchTerm(value);

        if (value.trim() === '') {
            setCityOptions(allCities);
        } else {
            const filtered = allCities.filter(city =>
                city.label.toLowerCase().includes(value.toLowerCase())
            );
            setCityOptions(filtered);
        }
    };

    const getSelectedCategoryLabel = () => {
        if (!formData.vendorType) return '';
        const selected = allCategories.find(cat => cat.value === formData.vendorType);
        return selected ? selected.label : '';
    };

    const getSelectedCityLabel = () => {
        if (!formData.city) return '';
        const selected = allCities.find(city => city.value === formData.city);
        return selected ? selected.label : '';
    };

    const getSelectedSubCategoryLabels = () => {
        return formData.subVendorType.map(subValue => {
            const sub = subCategoryOptions.find(s => s.value === subValue);
            return sub ? sub.label : subValue;
        });
    };

    const handleOtpChange = (index, value) => {
        if (/^[0-9]?$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            if (value && index < 3) {
                const nextInput = document.getElementById(`vendor-otp-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').slice(0, 6);
        if (/^\d{6}$/.test(pasteData)) {
            const digits = pasteData.split('');
            setOtp(digits);

            const lastInput = document.getElementById(`otp-5`);
            if (lastInput) lastInput.focus();
        }
    };


    const handleOtpSubmit = async (e) => {
        e.preventDefault();

        const otpCode = otp.join('');
        if (otpCode.length !== 4) {
            toast.error('Please enter a valid 4-digit OTP', {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
            return;
        }

        try {
            setOtpLoading(true);
            setApiError(null);

            const otpData = {
                user_id: registeredVendorData.user_id,
                otp: otpCode
            };

            const response = await verifyVendorOTP(otpData);

            if (response.success || response.status === 'success') {
                setVerificationSuccess(true);

                toast.success('Account verified successfully! Redirecting to login...', {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });

                setSuccessMessage(response.message || 'Your account has been verified successfully! You can now login.');

                setTimeout(() => {
                    setOtp(['', '', '', '']);
                    setVerificationSuccess(false);
                    navigate('/login');
                }, 3000);
            } else {
                const errorMsg = response.message || response.error || 'Invalid OTP. Please try again.';
                setApiError(errorMsg);

                toast.error(errorMsg, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });
            }
        } catch (error) {
            console.error('OTP verification error:', error);

            let errorMsg = 'OTP verification failed. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMsg = apiError.message || apiError.error || errorMsg;
            } else {
                errorMsg = error.message || errorMsg;
            }

            setApiError(errorMsg);

            toast.error(errorMsg, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
        } finally {
            setOtpLoading(false);
        }
    };

    const handleResendOtp = async (e) => {
        e.preventDefault();

        if (countdown > 0) return;

        try {
            setApiError(null);

            const resendData = {
                user_id: registeredVendorData.user_id,
                email: registeredVendorData.email
            };
            const response = await resendVendorOTP(resendData);

            if (response.success || response.status === 'success') {
                toast.success('New OTP has been sent to your email!', {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });

                setSuccessMessage(response.message || 'New OTP has been sent to your email!');
                setCountdown(30);
                setTimeout(() => {
                    setSuccessMessage('');
                }, 3000);
            } else {
                const errorMsg = response.message || response.error || 'Failed to resend OTP. Please try again.';
                setApiError(errorMsg);

                toast.error(errorMsg, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });
            }
        } catch (error) {
            console.error('Resend OTP error:', error);

            let errorMsg = 'Failed to resend OTP. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMsg = apiError.message || apiError.error || errorMsg;
            } else {
                errorMsg = error.message || errorMsg;
            }

            setApiError(errorMsg);

            toast.error(errorMsg, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError(null);
        setSuccessMessage('');
        const validationErrors = [];
        if (!formData.vendorName.trim()) {
            validationErrors.push('Name is required');
        }
        if (!formData.experience) {
            validationErrors.push('Experience is required');
        } else if (isNaN(formData.experience) || formData.experience < 0) {
            validationErrors.push('Please enter a valid experience value');
        }

        if (!formData.businessName.trim()) {
            validationErrors.push('Business name is required');
        }
        if (!formData.city) {
            validationErrors.push('Please select a city');
        }
        if (!formData.vendorType) {
            validationErrors.push('Please select a vendor type');
        }
        if (!formData.email.trim()) {
            validationErrors.push('Email address is required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            validationErrors.push('Please enter a valid email address');
        }
        if (!formData.phone) {
            validationErrors.push('Phone number is required');
        } else {
            const phoneNumber = formData.phone.replace(/^\+91\s*/, '').replace(/\s+/g, '');

            if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
                validationErrors.push('Please enter a valid Indian mobile number (10 digits starting with 6-9)');
            }
        }

        if (!formData.address.trim()) {
            validationErrors.push('Business address is required');
        }
        let passwordValid = true;
        if (!formData.password) {
            validationErrors.push('Password is required');
            passwordValid = false;
        } else {
            const passwordValidationErrors = passwordRules
                .filter(rule => !rule.test(formData.password))
                .map(rule => rule.message);

            if (passwordValidationErrors.length > 0) {
                validationErrors.push('Password does not meet requirements');
                passwordValid = false;
            }
            setPasswordErrors(passwordValidationErrors);
        }

        if (!formData.confirmPassword) {
            validationErrors.push('Please confirm your password');
        } else if (formData.password !== formData.confirmPassword) {
            validationErrors.push('Passwords do not match');
        }
        if (!formData.agreeTerms) {
            validationErrors.push('You must agree to the Terms of Service and Privacy Policy');
        }

        if (validationErrors.length > 0) {
            const firstError = validationErrors[0];
            toast.error(firstError, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "colored",
            });
            setApiError(firstError);
            return;
        }

        try {
            setSubmitting(true);

            const selectedCity = allCities.find(city => city.value === formData.city);
            const selectedCategory = allCategories.find(cat => cat.value === formData.vendorType);
            const selectedSubCategories = formData.subVendorType.map(subValue => {
                const sub = subCategoryOptions.find(s => s.value === subValue);
                return sub ? sub.id : subValue;
            }).filter(id => id);

            const vendorData = {
                name: formData.vendorName,
                email: formData.email,
                bussness_name: formData.businessName,
                bussness_address: formData.address,
                bussness_website: formData.website || '',
                phone: formData.phone.replace('+91', ''),
                country_code: '+91',
                password: formData.password,
                experience: formData.experience,
                location_ids: selectedCity ? [selectedCity.id] : [],
                category_ids: selectedCategory ? [selectedCategory.id] : [],
                subcategory_ids: selectedSubCategories,
                social_media: formData.socialMedia || ''
            };

            const response = await vendorRegister(vendorData);

            if (response.success || response.status === 'success') {
                const user_id = response.data?.user_id || response.data?.id || response.user_id;

                if (!user_id) {
                    throw new Error('User ID not received from server');
                }
                toast.success('Registration successful! Please check your phone number for OTP verification.', {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });

                setRegisteredVendorData({
                    user_id: user_id,
                    email: formData.email,
                    businessName: formData.businessName,
                    phone: formData.phone
                });
                setCountdown(30);
                setCurrentStep(3);
                setFormData({
                    businessName: '',
                    vendorName: '',
                    experience: '',
                    city: '',
                    vendorType: '',
                    subVendorType: [],
                    email: '',
                    phone: '+91',
                    address: '',
                    website: '',
                    socialMedia: '',
                    password: '',
                    confirmPassword: '',
                    agreeTerms: false
                });

                setPasswordErrors([]);
                setCategorySearchTerm('');
                setCitySearchTerm('');
                setSubCategorySearchTerm('');
                setSubCategoryOptions([]);

            } else {
                const errorMessage = response.message || response.error || 'Registration failed. Please try again.';

                toast.error(errorMessage, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });

                setApiError(errorMessage);
            }

        } catch (error) {
            console.error('Registration error:', error);

            let errorMessage = 'Registration failed. Please try again.';

            if (error.response?.data) {
                const apiError = error.response.data;
                errorMessage = apiError.message || apiError.error || errorMessage;
                if (apiError.errors) {
                    Object.values(apiError.errors).forEach(err => {
                        if (Array.isArray(err)) {
                            err.forEach(msg => {
                                toast.error(msg, {
                                    position: "top-right",
                                    autoClose: 5000,
                                    hideProgressBar: false,
                                    closeOnClick: true,
                                    pauseOnHover: true,
                                    draggable: true,
                                    theme: "colored",
                                });
                            });
                        } else {
                            toast.error(err, {
                                position: "top-right",
                                autoClose: 5000,
                                hideProgressBar: false,
                                closeOnClick: true,
                                pauseOnHover: true,
                                draggable: true,
                                theme: "colored",
                            });
                        }
                    });
                } else {
                    toast.error(errorMessage, {
                        position: "top-right",
                        autoClose: 5000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        theme: "colored",
                    });
                }
            } else {
                errorMessage = error.message || errorMessage;

                toast.error(errorMessage, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    theme: "colored",
                });
            }

            setApiError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const goBackToRegistration = () => {
        setCurrentStep(1);
        setOtp(['', '', '', '']);
        setApiError(null);
        setSuccessMessage('');
        setCountdown(0);
    };

    const goToLogin = () => {
        navigate('/login');
    };
    const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;
    const passwordsMatch = formData.password === formData.confirmPassword;
    const showPasswordMismatchError = formData.confirmPassword && !passwordsMatch;

    const isFormValid = formData.businessName &&
        formData.vendorName &&
        formData.experience &&
        formData.city &&
        formData.vendorType &&
        formData.email &&
        formData.phone !== '+91' &&
        formData.address &&
        isPasswordValid &&
        passwordsMatch &&
        formData.agreeTerms;

    return (
        <div className="vendor-signup-container">
            <div className={`step-container ${currentStep === 1 ? 'active' : ''}`}>
                <form className="signup-form" onSubmit={handleSubmit}>
                    <h2 className="form-title">Vendor Registration</h2>
                    <p className="form-subtitle">Join our network of premium event vendors</p>
                    {successMessage && (
                        <div className="alert alert-success">
                            <i className="fas fa-check-circle"></i> {successMessage}
                        </div>
                    )}
                    {apiError && (
                        <div className="alert alert-danger">
                            <i className="fas fa-exclamation-circle"></i> {apiError}
                        </div>
                    )}

                    {categoriesError && (
                        <div className="alert alert-warning">
                            <i className="fas fa-exclamation-triangle"></i> {categoriesError}
                        </div>
                    )}

                    {citiesError && (
                        <div className="alert alert-warning">
                            <i className="fas fa-exclamation-triangle"></i> {citiesError}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Business Name *</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter your business name"
                            name="businessName"
                            value={formData.businessName}
                            onChange={handleChange}
                            required
                            disabled={submitting}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Name *</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter your full name"
                            name="vendorName"
                            value={formData.vendorName}
                            onChange={handleChange}
                            required
                            disabled={submitting}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Experience *</label>
                        <div className="experience-input-container">
                            <input
                                type="number"
                                className="form-control"
                                placeholder="Years of experience"
                                name="experience"
                                value={formData.experience}
                                onChange={handleChange}
                                required
                                disabled={submitting}
                                min="0"
                                max="50"
                            />

                        </div>
                        <small className="form-text text-muted">
                            Enter your total years of experience in this field
                        </small>
                    </div>
                    <div className="form-group" ref={cityDropdownRef}>
                        <label className="form-label">City *</label>
                        <div
                            className={`dropdown-display ${showCityDropdown ? 'active' : ''}`}
                            onClick={() => setShowCityDropdown(!showCityDropdown)}
                        >
                            {formData.city ? getSelectedCityLabel() : 'Select City'}
                            <i className={`fas ${showCityDropdown ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                        </div>

                        {showCityDropdown && (
                            <div className="dropdown-content">
                                <div className="dropdown-list">
                                    {loadingCities ? (
                                        <div className="loading-option">
                                            {/* <i className="fas fa-spinner fa-spin"></i> Loading cities... */}
                                        </div>
                                    ) : cityOptions.length === 0 ? (
                                        <div className="no-results">No cities found</div>
                                    ) : (
                                        cityOptions.map(city => (
                                            <div
                                                key={city.value}
                                                className={`dropdown-option ${formData.city === city.value ? 'selected' : ''}`}
                                                onClick={() => handleCitySelect(city)}
                                            >
                                                {city.label} {city.state ? `, ${city.state}` : ''}
                                            </div>
                                        ))
                                    )}
                                    {hasMoreCities && !citySearchTerm && (
                                        <button
                                            type="button"
                                            className="load-more-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                loadMoreCities();
                                            }}
                                            disabled={loadingCities}
                                        >
                                            {loadingCities ? 'Loading...' : `Load More Cities (Page ${currentCityPage + 1} of ${totalCityPages})`}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {!formData.city && !showCityDropdown && (
                            <small className="form-text text-muted">Click to select your city</small>
                        )}
                    </div>
                    <div className="form-group" ref={categoryDropdownRef}>
                        <label className="form-label">Vendor Type *</label>
                        <div
                            className={`dropdown-display ${showCategoryDropdown ? 'active' : ''}`}
                            onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                        >
                            {formData.vendorType ? getSelectedCategoryLabel() : 'Select Vendor Type'}
                            <i className={`fas ${showCategoryDropdown ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                        </div>

                        {showCategoryDropdown && (
                            <div className="dropdown-content">
                                <div className="dropdown-list">
                                    {loadingCategories ? (
                                        <div className="loading-option">
                                            {/* <i className="fas fa-spinner fa-spin"></i> Loading vendor types... */}
                                        </div>
                                    ) : vendorTypeOptions.length === 0 ? (
                                        <div className="no-results">No vendor types found</div>
                                    ) : (
                                        vendorTypeOptions.map(type => (
                                            <div
                                                key={type.value}
                                                className={`dropdown-option ${formData.vendorType === type.value ? 'selected' : ''}`}
                                                onClick={() => handleCategorySelect(type)}
                                            >
                                                {type.label}
                                            </div>
                                        ))
                                    )}
                                    {hasMoreCategories && !categorySearchTerm && (
                                        <button
                                            type="button"
                                            className="load-more-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                loadMoreCategories();
                                            }}
                                            disabled={loadingCategories}
                                        >
                                            {loadingCategories ? 'Loading...' : `Load More Categories (Page ${currentCategoryPage + 1} of ${totalCategoryPages})`}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {!formData.vendorType && !showCategoryDropdown && (
                            <small className="form-text text-muted">Click to select vendor type</small>
                        )}
                    </div>
                    {formData.vendorType && subCategoryOptions.length > 0 && (
                        <div className="form-group" ref={subCategoryDropdownRef}>
                            <label className="form-label">Subcategories (Optional)</label>
                            {formData.subVendorType.length > 0 && (
                                <div className="selected-subcategories-tags">
                                    {getSelectedSubCategoryLabels().map((label, index) => (
                                        <div key={index} className="subcategory-tag">
                                            <span>{label}</span>
                                            <button
                                                type="button"
                                                className="remove-tag-btn"
                                                onClick={() => removeSubCategory(formData.subVendorType[index])}
                                                disabled={submitting}
                                            >
                                                <i className="fas fa-times"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div
                                className={`dropdown-display ${showSubCategoryDropdown ? 'active' : ''}`}
                                onClick={() => setShowSubCategoryDropdown(!showSubCategoryDropdown)}
                            >
                                {formData.subVendorType.length > 0 ?
                                    `Selected ${formData.subVendorType.length} subcategory(s)` :
                                    'Select Subcategories (Optional)'}
                                <i className={`fas ${showSubCategoryDropdown ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                            </div>
                            {showSubCategoryDropdown && (
                                <div className="dropdown-content">
                                    <div className="dropdown-list">
                                        {subCategoryOptions.length === 0 ? (
                                            <div className="no-results">No subcategories available</div>
                                        ) : (
                                            subCategoryOptions.map(sub => (
                                                <div
                                                    key={sub.value}
                                                    className={`dropdown-option ${formData.subVendorType.includes(sub.value) ? 'selected' : ''}`}
                                                    onClick={() => handleSubCategorySelect(sub)}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.subVendorType.includes(sub.value)}
                                                        onChange={() => { }}
                                                        className="checkbox-input"
                                                    />
                                                    {sub.label}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            <small className="form-text text-muted">Select one or more subcategories that match your services</small>
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Email Address *</label>
                        <input
                            type="email"
                            className="form-control"
                            placeholder="business@example.com"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            disabled={submitting}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Phone Number *</label>
                        <div className="phone-input-container">
                            <input
                                type="tel"
                                className="form-control"
                                placeholder="Enter your mobile number"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                                disabled={submitting}
                                maxLength="13"
                            />
                            {formData.phone && formData.phone.length === 13 && /^\+91[6-9]\d{9}$/.test(formData.phone) && (
                                <span className="valid-indicator">✓ Valid</span>
                            )}
                        </div>
                        <small className="form-text text-muted">
                            Enter 10-digit Indian mobile number
                        </small>
                    </div>


                    <div className="form-group">
                        <label className="form-label">Business Address *</label>
                        <textarea
                            className="form-control"
                            placeholder="Enter complete business address"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            required
                            disabled={submitting}
                            rows="3"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Website (Optional)</label>
                        <input
                            type="url"
                            className="form-control"
                            placeholder="https://yourwebsite.com"
                            name="website"
                            value={formData.website}
                            onChange={handleChange}
                            disabled={submitting}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Social Media (Optional)</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Instagram/Facebook/LinkedIn profile URL"
                            name="socialMedia"
                            value={formData.socialMedia}
                            onChange={handleChange}
                            disabled={submitting}
                        />
                        <small className="form-text text-muted">
                            Example: https://instagram.com/yourbusiness
                        </small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password *</label>
                        <div className="password-input">
                            <input
                                type={showPassword ? "text" : "password"}
                                className={`form-control ${formData.password && !isPasswordValid ? 'error' : ''} ${isPasswordValid ? 'success' : ''}`}
                                placeholder="Create a strong password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                disabled={submitting}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={submitting}
                            >
                                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} password-toggle-icon`}></i>                            </button>
                        </div>

                        {formData.password && (
                            <div className="password-requirements">
                                <p className="requirements-title">Password must contain:</p>
                                <ul className="requirements-list">
                                    {passwordRules.map((rule, index) => {
                                        const isMet = rule.test(formData.password);
                                        return (
                                            <li
                                                key={index}
                                                className={isMet ? 'requirement-met' : 'requirement-not-met'}
                                            >
                                                <i className={`fas ${isMet ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
                                                {rule.message}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm Password *</label>
                        <div className="password-input">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                className={`form-control ${showPasswordMismatchError ? 'error' : ''} ${passwordsMatch && formData.confirmPassword ? 'success' : ''}`}
                                placeholder="Confirm your password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                disabled={submitting}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                disabled={submitting}
                            >
                                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} password-toggle-icon`}></i>                            </button>
                        </div>

                        {showPasswordMismatchError && (
                            <div className="error-message">
                                <i className="fas fa-exclamation-circle"></i>
                                Password didn't match
                            </div>
                        )}

                        {passwordsMatch && formData.confirmPassword && (
                            <div className="success-message">
                                <i className="fas fa-check-circle"></i>
                                Password matched
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="agreeTerms"
                                checked={formData.agreeTerms}
                                onChange={handleChange}
                                required
                                disabled={submitting}
                            />
                            <span>
                                I agree to the{' '}
                                <Link to="/terms-and-conditions" className="terms-link" target="_blank" rel="noopener noreferrer"  >
                                    Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link to="/privacy-policy" className="terms-link" target="_blank" rel="noopener noreferrer"  >
                                    Privacy Policy
                                </Link>
                            </span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary submit-btn"
                        disabled={submitting || loadingCategories || loadingCities}  // Remove !isFormValid from here
                    >
                        {submitting ? (
                            <>
                                <i className="fas fa-spinner fa-spin"></i> Processing...
                            </>
                        ) : (
                            'Create Vendor Account'
                        )}
                    </button>
                    <div className="form-footer">
                        <p>
                            Already have an account?{' '}
                            <Link to="/login">Sign in here</Link> {/* Changed from <a> to <Link> */}
                        </p>
                        <p className="assistance-text">
                            Need assistance?{' '}
                            <a href="tel:+919289981589">Call us at +91 9289981589</a> or <br />
                            Email us at{' '}
                            <a href="mailto:vendors@eventdia.in">vendors@eventdia.in</a>
                        </p>
                    </div>
                </form>
            </div>

            {/* Step 2: Success Message */}
            {currentStep === 2 && (
                <div className="success-step step-container">
                    <div className="success-message-box">
                        <div className="success-icon">
                            <i className="fas fa-check-circle"></i>
                        </div>
                        <h2 className="success-title">Account Verified Successfully!</h2>
                        <p className="success-text">
                            Your vendor account has been created and verified. You can now login to your account.
                        </p>
                        <div className="success-actions">
                            <button className="btn btn-primary" onClick={goToLogin}>
                                Go to Login
                            </button>
                            <button className="btn btn-outline" onClick={goBackToRegistration}>
                                Register Another Account
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {currentStep === 3 && (
                <div >
                    <form onSubmit={handleOtpSubmit} style={{ maxWidth: '400px', margin: '0 auto' }}>
                        <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '10px' }}>
                            Verify Your Account
                        </h2>
                        <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
                            We've sent a 4-digit code to <strong>{registeredVendorData?.phone}</strong>
                        </p>

                        {apiError && (
                            <div style={{
                                background: 'rgba(220, 53, 69, 0.1)',
                                border: '1px solid rgba(220, 53, 69, 0.2)',
                                color: '#721c24',
                                padding: '12px 16px',
                                borderRadius: '6px',
                                marginBottom: '20px',
                                fontSize: '14px'
                            }}>
                                <i className="fas fa-exclamation-circle"></i> {apiError}
                            </div>
                        )}

                        <div style={{ marginBottom: '25px' }}>
                            <label style={{ display: 'block', marginBottom: '10px', color: '#333', fontWeight: '500' }}>
                                Enter Verification Code
                            </label>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: '15px',
                                margin: '20px 0'
                            }}>
                                {[0, 1, 2, 3].map((index) => (
                                    <input
                                        key={index}
                                        id={`vendor-otp-${index}`}
                                        type="text"
                                        style={{
                                            width: '60px',
                                            height: '60px',
                                            textAlign: 'center',
                                            fontSize: '28px',
                                            fontWeight: '600',
                                            border: '3px solid #e0e0e0',
                                            borderRadius: '12px',
                                            background: '#ffffff',
                                            color: '#333',
                                            transition: 'all 0.3s ease',
                                            padding: '0',
                                            margin: '0',
                                            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
                                        }}
                                        maxLength="1"
                                        pattern="[0-9]"
                                        value={otp[index] || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^[0-9]?$/.test(value)) {
                                                const newOtp = [...otp];
                                                newOtp[index] = value;
                                                setOtp(newOtp);

                                                if (value && index < 3) {
                                                    const nextInput = document.getElementById(`vendor-otp-${index + 1}`);
                                                    if (nextInput) nextInput.focus();
                                                }
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Backspace' && !otp[index] && index > 0) {
                                                const prevInput = document.getElementById(`vendor-otp-${index - 1}`);
                                                if (prevInput) prevInput.focus();
                                            }
                                        }}
                                        autoFocus={index === 0}
                                        disabled={otpLoading || verificationSuccess}
                                    />
                                ))}
                            </div>
                            <small style={{ fontSize: '14px', color: '#888', textAlign: 'center', display: 'block' }}>
                                Enter the 4-digit code sent to your email
                            </small>
                        </div>

                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                padding: '16px',
                                fontSize: '18px',
                                fontWeight: '600',
                                borderRadius: '10px',
                                marginTop: '25px',
                                background: 'linear-gradient(135deg, #4a0a8a 0%, #6A0DAD 100%)',
                                border: 'none',
                                color: 'white',
                                transition: 'all 0.3s',
                                cursor: 'pointer'
                            }}
                            onMouseOver={(e) => {
                                if (!otpLoading && !verificationSuccess && otp.join('').length === 4) {
                                    e.target.style.transform = 'translateY(-3px)';
                                    e.target.style.boxShadow = '0 8px 25px rgba(74, 10, 138, 0.4)';
                                }
                            }}
                            onMouseOut={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = 'none';
                            }}
                            disabled={otpLoading || verificationSuccess || otp.join('').length !== 4}
                        >
                            {otpLoading ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i> Verifying...
                                </>
                            ) : verificationSuccess ? (
                                'Verified!'
                            ) : (
                                'Verify & Continue'
                            )}
                        </button>

                        <div style={{ textAlign: 'center', margin: '30px 0 20px 0', fontSize: '15px', color: '#555' }}>
                            Didn't receive the code?{' '}
                            <a
                                href="#"
                                onClick={handleResendOtp}
                                style={{
                                    color: countdown > 0 ? '#999' : '#4a0a8a',
                                    textDecoration: 'none',
                                    fontWeight: '600',
                                    cursor: countdown > 0 ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                            </a>
                        </div>

                        <div style={{ textAlign: 'center', marginTop: '25px', paddingTop: '20px', borderTop: '2px solid #f0f0f0' }}>
                            <button
                                type="button"
                                onClick={goBackToRegistration}
                                style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '15px',
                                    padding: '10px 20px',
                                    borderRadius: '8px',
                                    transition: 'all 0.3s',
                                    background: 'transparent',
                                    border: '2px solid #e0e0e0',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                }}
                            >
                                <i className="fas fa-arrow-left"></i> Back to Registration
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default VendorSignup;