import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../../containers/Vendors/VendorDetails.css";
import { getVendorBySlug, createInquiry, getReviewsByListingId, toggleFavourite, submitContactRequest, verifyContactOtp, getVendorAvailabilityCalendar } from "../../api/api";
import { getToken, getUser } from "../../utils/auth";
import toast, { Toaster } from 'react-hot-toast';
import { FaLock } from 'react-icons/fa';
const VendorDetails = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [vendor, setVendor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = getToken();
    const [user, setUser] = useState(null);
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [selectedDate, setSelectedDate] = useState("");
    const [inquiryForm, setInquiryForm] = useState({
        fullName: "",
        email: "",
        phone: "",
        eventType: "",
        eventDate: "",
        guestCount: "",
        message: ""
    });
    const [availabilityData, setAvailabilityData] = useState(null);
    const [availabilityLoading, setAvailabilityLoading] = useState(false);
    const [bookedDates, setBookedDates] = useState([]);
    const [contactRequest, setContactRequest] = useState({
        listing_id: null,
        email: "",
        phone: "",
        enquiry_id: null
    });
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [showContactForm, setShowContactForm] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState("");
    const [verified, setVerified] = useState(() => {
        const storedData = localStorage.getItem(`vendor_verified_${slug}`);
        if (storedData) {
            const { expiresAt } = JSON.parse(storedData);
            if (new Date().getTime() < expiresAt) {
                return true;
            } else {
                localStorage.removeItem(`vendor_verified_${slug}`);
            }
        }
        return false;
    });


    useEffect(() => {
        const loggedInUser = getUser();
        setUser(loggedInUser);
    }, []);

    const [contactForm, setContactForm] = useState({
        name: "",
        notes: "",
        phone: "",
        email: ""
    });
    const [isFavorite, setIsFavorite] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [reviewStats, setReviewStats] = useState({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: []
    });

    // ========== LIGHTBOX FUNCTIONS ==========
    const openLightbox = (index) => {
        setCurrentImageIndex(index);
        setLightboxOpen(true);
    };

    const closeLightbox = () => {
        setLightboxOpen(false);
    };

    const goToPrevious = () => {
        const allImages = getAllImages();
        setCurrentImageIndex(prev =>
            prev === 0 ? allImages.length - 1 : prev - 1
        );
    };

    const goToNext = () => {
        const allImages = getAllImages();
        setCurrentImageIndex(prev =>
            prev === allImages.length - 1 ? 0 : prev + 1
        );
    };

    const getAllImages = () => {
        return [
            ...(vendor?.gallery_images_url || []),
            // ...(vendor?.categoryGalleryImages || [])
        ];
    };

    const setVerifiedWithExpiry = (status) => {
        setVerified(status);
        if (status) {
            const expiresAt = new Date().getTime() + (2 * 60 * 60 * 1000);
            localStorage.setItem(`vendor_verified_${slug}`, JSON.stringify({ expiresAt }));
        }
    };

    // ========== PHONE VALIDATION ==========
    const validatePhoneNumber = (phone) => {
        const digitsOnly = phone.replace(/\D/g, '');
        if (digitsOnly.length !== 10) {
            return { isValid: false, message: "Phone number must be exactly 10 digits", cleanNumber: "" };
        }
        const firstDigit = digitsOnly.charAt(0);
        if (!['6', '7', '8', '9'].includes(firstDigit)) {
            return { isValid: false, message: "Phone number must start with 6, 7, 8, or 9", cleanNumber: "" };
        }
        return { isValid: true, message: "", cleanNumber: digitsOnly };
    };

    const handleContactInput = (e) => {
        const { name, value } = e.target;
        setContactForm(prev => ({ ...prev, [name]: value }));
    };

    // ========== OTP FUNCTIONS ==========
    const handleRequestOtp = async () => {
        if (!contactForm.name || contactForm.name.trim() === "") {
            toast.error("Name is required");
            return;
        }

        if (!contactForm.notes || contactForm.notes.trim() === "") {
            toast.error("Reason for contact is required");
            return;
        }

        if (!contactForm.email || contactForm.email.trim() === "") {
            toast.error("Email is required");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(contactForm.email)) {
            toast.error("Please enter a valid email address (e.g., name@example.com)");
            return;
        }

        const phoneDigits = contactForm.phone.replace(/\D/g, '');
        if (!contactForm.phone || contactForm.phone.trim() === "") {
            toast.error("Phone number is required");
            return;
        }

        if (phoneDigits.length !== 10) {
            toast.error("Phone number must be exactly 10 digits");
            return;
        }

        if (!vendor?.id) {
            toast.error("Vendor information not available");
            return;
        }

        try {
            setIsSubmitting(true);

            const requestData = {
                listing_id: vendor.id,
                email: contactForm.email.trim(),
                phone: phoneDigits,
                name: contactForm.name.trim(),
                notes: contactForm.notes.trim()
            };

            const response = await submitContactRequest(requestData);

            if (response.success) {
                const enquiryId = response.requestContact?.id;

                if (enquiryId) {
                    setContactRequest(prev => ({
                        ...prev,
                        enquiry_id: enquiryId
                    }));
                    setOtpSent(true);
                    toast.success(response.message || "OTP sent successfully! (4-digit OTP)");
                } else {
                    toast.error("Failed to get enquiry ID from server");
                }
            } else {
                toast.error(response.message || "Failed to send OTP");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send OTP. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVerifyOtp = async () => {
        const otpDigits = otp.replace(/\D/g, '');

        if (otpDigits.length !== 4) {
            toast.error("Please enter a valid 4-digit OTP");
            return;
        }

        if (!contactRequest.enquiry_id) {
            toast.error("Session expired. Please request OTP again.");
            setOtpSent(false);
            setOtp("");
            return;
        }

        try {
            setIsSubmitting(true);

            const verifyData = {
                otp: otpDigits,
                enquiry_id: contactRequest.enquiry_id
            };

            const response = await verifyContactOtp(verifyData);

            if (response.success) {
                setVerifiedWithExpiry(true);
                toast.success(response.message || "Verified! Contact details revealed");
            } else {
                toast.error(response.message || "Invalid OTP. Please try again.");
                setOtp("");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to verify OTP. Please try again.");
            setOtp("");
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (vendor) {
            setIsFavorite(vendor.favourite_status === 1);
            setContactRequest(prev => ({
                ...prev,
                listing_id: vendor.id
            }));
        }
    }, [vendor]);

    const formatDateForIndia = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getSafeRating = (rating) => {
        const numRating = parseFloat(rating);
        return isNaN(numRating) ? 0 : numRating;
    };

    const getTodayIndia = () => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return formatDateForIndia(now);
    };


    useEffect(() => {
        const fetchVendorData = async () => {
            try {
                setLoading(true);
                const response = await getVendorBySlug(slug);
                setVendor(response.item);
                setIsFavorite(response.item.favourite_status === 1);
                setError(null);
                if (response.item.id) {
                    await fetchReviews(response.item.id);
                }
            } catch (err) {
                console.error("Error fetching vendor:", err);
                setError("Vendor not found. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchVendorData();
        }
    }, [slug]);

    const fetchReviews = async (listingId) => {
        try {
            setReviewsLoading(true);
            const response = await getReviewsByListingId(listingId);
            if (response.success) {
                setReviews(response.data || []);

                const stats = response.stats;
                const averageRating = getSafeRating(stats.averageRating);

                const distribution = [
                    { stars: 5, percentage: stats.ratingPercentages?.five_star || 0, count: stats.ratingCounts?.five_star || 0 },
                    { stars: 4, percentage: stats.ratingPercentages?.four_star || 0, count: stats.ratingCounts?.four_star || 0 },
                    { stars: 3, percentage: stats.ratingPercentages?.three_star || 0, count: stats.ratingCounts?.three_star || 0 },
                    { stars: 2, percentage: stats.ratingPercentages?.two_star || 0, count: stats.ratingCounts?.two_star || 0 },
                    { stars: 1, percentage: stats.ratingPercentages?.one_star || 0, count: stats.ratingCounts?.one_star || 0 }
                ];

                setReviewStats({
                    averageRating: averageRating,
                    totalReviews: stats.totalReviews || 0,
                    ratingDistribution: distribution
                });
            } else {
                setReviews([]);
                setReviewStats({
                    averageRating: 0,
                    totalReviews: 0,
                    ratingDistribution: []
                });
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
            setReviews([]);
            setReviewStats({
                averageRating: 0,
                totalReviews: 0,
                ratingDistribution: []
            });
        } finally {
            setReviewsLoading(false);
        }
    };

    useEffect(() => {
        if (vendor) {
            setIsFavorite(vendor.favourite_status === 1);
        }
    }, [vendor]);

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();

    const prevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    const nextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    const fetchAvailabilityCalendar = async (vendorSlug) => {
        if (!vendorSlug) return;

        try {
            setAvailabilityLoading(true);
            const getMonthDates = (year, month) => {
                const start = new Date(year, month, 1);
                const end = new Date(year, month + 1, 0);
                return {
                    start_date: start.toISOString().split("T")[0],
                    end_date: end.toISOString().split("T")[0]
                };
            };

            const { start_date, end_date } = getMonthDates(currentYear, currentMonth);

            const response = await getVendorAvailabilityCalendar(vendorSlug, {
                start_date,
                end_date
            });

            const bookedDatesArray = [];

            if (response.success && response.data && response.data.length > 0) {
                setAvailabilityData(response.data);

                response.data.forEach(item => {
                    const startDate = new Date(item.start_date);
                    const endDate = new Date(item.end_date);

                    if (startDate.getMonth() === currentMonth && startDate.getFullYear() === currentYear) {
                        if (item.start_date === item.end_date) {
                            const day = startDate.getDate();
                            if (item.status === "blocked") {
                                bookedDatesArray.push(day);
                            }
                        } else {
                            const current = new Date(startDate);
                            while (current <= endDate) {
                                if (current.getMonth() === currentMonth && current.getFullYear() === currentYear) {
                                    const day = current.getDate();
                                    if (item.status === "blocked") {
                                        bookedDatesArray.push(day);
                                    }
                                }
                                current.setDate(current.getDate() + 1);
                            }
                        }
                    }
                });

                const uniqueBookedDates = [...new Set(bookedDatesArray)];
                setBookedDates(uniqueBookedDates);
            } else {
                setBookedDates([]);
            }
        } catch (error) {
            console.error("Error fetching availability calendar:", error);
            setBookedDates([]);
        } finally {
            setAvailabilityLoading(false);
        }
    };

    useEffect(() => {
        if (vendor && vendor.slug) {
            fetchAvailabilityCalendar(vendor.slug);
        }
    }, [vendor, currentMonth, currentYear]);

    // ========== KEYBOARD NAVIGATION ==========
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!lightboxOpen) return;

            if (e.key === 'Escape') {
                closeLightbox();
            } else if (e.key === 'ArrowLeft') {
                goToPrevious();
            } else if (e.key === 'ArrowRight') {
                goToNext();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [lightboxOpen, vendor]);

    // ========== CALENDAR FUNCTIONS ==========
    const handleDateSelect = (day) => {
        const selectedDateObj = new Date(currentYear, currentMonth, day);
        const formattedDate = formatDateForIndia(selectedDateObj);

        setSelectedDate(formattedDate);
        setInquiryForm(prev => ({
            ...prev,
            eventDate: formattedDate
        }));
        toast.success(`Date selected: ${formattedDate}`);
    };

    const renderDays = () => {
        const days = [];
        const todayIndia = new Date();
        todayIndia.setHours(0, 0, 0, 0);

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="calendar-cell empty"></div>);
        }

        for (let d = 1; d <= totalDays; d++) {
            const dateForDay = new Date(currentYear, currentMonth, d);
            const dateString = formatDateForIndia(dateForDay);

            const todayStr = getTodayIndia();
            const isToday = dateString === todayStr;
            const isBooked = bookedDates.includes(d);
            const isPastDate = dateForDay < todayIndia;
            const isSelected = selectedDate === dateString;

            let cellClass = "";

            if (isToday) {
                cellClass = "today";
            } else if (isPastDate) {
                cellClass = "past";
            } else if (isBooked) {
                cellClass = "booked";
            } else {
                cellClass = "available";
            }

            if (isSelected && !isBooked && !isPastDate) {
                cellClass = "selected";
            }

            days.push(
                <div
                    key={d}
                    className={`calendar-cell ${cellClass}`}
                    onClick={() => !isBooked && !isPastDate && handleDateSelect(d)}
                >
                    {d}
                </div>
            );
        }

        return days;
    };

    const handleInputChange = (e) => {
        const { id, value } = e.target;

        if (id === 'eventDate') {
            setSelectedDate(value);
        }

        setInquiryForm(prev => ({
            ...prev,
            [id]: value
        }));
    };

    const handleSendInquiry = () => {
        const inquiryForm = document.querySelector('.inquiry-form');
        if (inquiryForm) {
            const formPosition = inquiryForm.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = formPosition - 20;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });

            inquiryForm.style.transition = 'box-shadow 0.3s ease';
            inquiryForm.style.boxShadow = '0 0 0 3px var(--primary-color, #8B5CF6)';
            setTimeout(() => {
                inquiryForm.style.boxShadow = 'none';
            }, 1500);
        }
    };


    const handleSaveVendor = async () => {
        if (!user) {
            toast.error("Please login to save vendors", {
                duration: 3000,
                icon: <FaLock />,
            });

            setTimeout(() => {
                navigate('/login', { state: { from: window.location.pathname } });
            }, 1500);
            return; // Stop execution
        }
        try {
            if (!vendor?.id) {
                toast.error("Vendor information not available");
                return;
            }
            const newFavoriteStatus = !isFavorite;
            setIsFavorite(newFavoriteStatus);
            if (vendor) {
                setVendor({
                    ...vendor,
                    favourite_status: newFavoriteStatus ? 1 : 0
                });
            }

            const response = await toggleFavourite(vendor.id);

            if (response.success) {
                toast.success(`Vendor ${newFavoriteStatus ? 'added to favorites' : 'removed from favorites'}`);
            } else {
                setIsFavorite(!newFavoriteStatus);
                if (vendor) {
                    setVendor({
                        ...vendor,
                        favourite_status: newFavoriteStatus ? 0 : 1
                    });
                }
                toast.error(response.message || "Failed to update favorite status");
            }
        } catch (error) {
            console.error("Error saving vendor:", error);
            toast.error("Error updating favorite status. Please try again.");
            setIsFavorite(!isFavorite);
            if (vendor) {
                setVendor({
                    ...vendor,
                    favourite_status: isFavorite ? 1 : 0
                });
            }
        }
    };

    const handleShareVendor = () => {
        const shareData = {
            title: vendor?.title || 'Check out this vendor',
            text: vendor?.short_description || `Check out ${vendor?.title} on Eventdia! Starting at ₹${vendor?.starting_price?.toLocaleString('en-IN') || '0'}`,
            url: window.location.href,
        };

        if (navigator.share) {
            navigator.share(shareData)
                .then(() => {
                    toast.success('Shared successfully!');
                })
                .catch((error) => {
                    if (error.name !== 'AbortError') {
                        console.error('Error sharing:', error);
                        fallbackShare(shareData);
                    }
                });
        } else {
            fallbackShare(shareData);
        }
    };

    const fallbackShare = (shareData) => {
        const tempInput = document.createElement('input');
        tempInput.value = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);

        toast.custom((t) => (
            <div className={`share-toast ${t.visible ? 'animate-enter' : 'animate-leave'}`}>
                <div className="share-toast-content">
                    <i className="fas fa-share-alt" style={{ fontSize: '20px', color: '#16A34A' }}></i>
                    <div>
                        <strong>Link copied to clipboard!</strong>
                        <p style={{ fontSize: '12px', margin: '5px 0 0' }}>Share this vendor with your friends</p>
                    </div>
                </div>
                <div className="share-options">
                    <button
                        onClick={() => {
                            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareData.url)}`, '_blank');
                            toast.dismiss(t.id);
                        }}
                        className="share-option facebook"
                    >
                        <i className="fab fa-facebook-f"></i>
                    </button>
                    <button
                        onClick={() => {
                            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareData.text)}&url=${encodeURIComponent(shareData.url)}`, '_blank');
                            toast.dismiss(t.id);
                        }}
                        className="share-option twitter"
                    >
                        <i className="fab fa-twitter"></i>
                    </button>
                    <button
                        onClick={() => {
                            window.open(`https://wa.me/?text=${encodeURIComponent(shareData.text + ' ' + shareData.url)}`, '_blank');
                            toast.dismiss(t.id);
                        }}
                        className="share-option whatsapp"
                    >
                        <i className="fab fa-whatsapp"></i>
                    </button>
                    <button
                        onClick={() => {
                            window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareData.url)}`, '_blank');
                            toast.dismiss(t.id);
                        }}
                        className="share-option linkedin"
                    >
                        <i className="fab fa-linkedin-in"></i>
                    </button>
                </div>
            </div>
        ), {
            duration: 5000,
            position: 'bottom-center',
        });
    };

    const handleInquirySubmit = async (e) => {
        e.preventDefault();
        if (!inquiryForm.eventDate) {
            toast.error("Please select an event date");
            return;
        }

        if (!inquiryForm.fullName || !inquiryForm.email || !contactForm.phone || !inquiryForm.eventType || !inquiryForm.guestCount) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            setIsSubmitting(true);
            const token = getToken();
            console.log("TOKEN:-", token)
            const inquiryData = {
                listing_id: vendor?.id,
                full_name: inquiryForm.fullName,
                email: inquiryForm.email,
                phone: contactForm.phone,
                event_type: inquiryForm.eventType,
                event_date: inquiryForm.eventDate,
                guest_count: inquiryForm.guestCount,
                message: inquiryForm.message,
                token: token
            };

            const response = await createInquiry(inquiryData);

            if (response.success) {
                toast.success("Your enquiry has been sent successfully! We'll get back to you soon.");
                setInquiryForm({
                    fullName: "",
                    email: "",
                    phone: "",
                    eventType: "",
                    eventDate: "",
                    guestCount: "",
                    message: ""
                });
                setSelectedDate("");
            } else {
                toast.error(response.message || "Failed to send inquiry");
            }
        } catch (error) {
            console.error("Error creating enquiry:", error);
            if (error.response?.data?.message) {
                toast.error(`Failed to send enquiry: ${error.response.data.message}`);
            } else {
                toast.error("Failed to send enquiry. Please check your connection and try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const packages = (() => {
        if (!vendor?.packages?.length) return [];

        const packagesList = vendor.packages;
        const totalPackages = packagesList.length;

        const middleIndex = Math.floor(totalPackages / 2);

        return packagesList.map((pkg, index) => ({
            id: pkg.id,
            name: pkg.title,
            price: `₹${pkg.amount?.toLocaleString() || '0'}`,
            priceLabel: pkg.price_label,
            packageType: pkg.package_type,
            popular: index === middleIndex,
            features: pkg.features?.map(feature => ({
                text: feature,
                included: true
            })) || []
        }));
    })();

    const renderStars = (rating) => {
        const numericRating = getSafeRating(rating);

        return [...Array(5)].map((_, i) => {
            const starPosition = i + 1;

            if (starPosition <= Math.floor(numericRating)) {
                return <i key={i} className="fas fa-star text-yellow-400"></i>;
            } else if (starPosition <= Math.ceil(numericRating) && numericRating % 1 !== 0) {
                return <i key={i} className="fas fa-star-half-alt text-yellow-400"></i>;
            } else {
                return <i key={i} className="far fa-star text-yellow-400"></i>;
            }
        });
    };

    const formatReviewDate = (dateString) => {
        if (!dateString) return 'Recently';

        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                return 'Recently';
            }
            const options = {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            };
            return date.toLocaleDateString('en-US', options);
        } catch (error) {
            console.error('Error formatting date:', error);
            return 'Recently';
        }
    };

    const safeAverageRating = getSafeRating(reviewStats.averageRating);
    const todayForInput = new Date().toISOString().split('T')[0];
    const allImages = getAllImages();

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                {/* <div className="text-xl">Loading vendor details...</div> */}
            </div>
        );
    }
    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-xl text-red-500">{error}</div>
            </div>
        );
    }
    if (!vendor) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-xl">Vendor not found</div>
            </div>
        );
    }

    return (
        <>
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

            <section className="vendor-hero">
                <div className="vendor-hero-image"></div>
                <div className="container mx-auto px-6">
                    <div className="vendor-hero-content text-left">
                        <div className="vendor-breadcrumb">
                            <a href="/">Home</a> / <a href="/vendor-marketplace">Vendors</a> / <a href="#">{vendor.categories?.[0]?.title || 'Venues'}</a> / {vendor.title}
                        </div>
                        <h1 className="vendor-title">{vendor.title}</h1>
                        <p className="vendor-subtitle">{vendor.short_description}</p>
                        <div className="vendor-rating-badge">
                            <i className="fas fa-star"></i>
                            <span style={{ color: "white" }}>{safeAverageRating.toFixed(1)} ({reviewStats.totalReviews} Reviews)</span>
                        </div>
                        <div className="vendor-actions-details">
                            {user?.role !== 'vendor' && (
                                <>
                                    <button className="action-btn btn-secondary" onClick={handleSendInquiry}>
                                        <i className="fas fa-envelope"></i> Send Enquiry
                                    </button>
                                    <button
                                        className={`action-btn ${isFavorite ? 'btn-primary' : 'btn-secondary'}`}
                                        onClick={handleSaveVendor}
                                    >
                                        <i className={`fas ${isFavorite ? 'fa-heart' : 'fa-heart'}`}></i>
                                        {isFavorite ? ' Saved' : ' Save Vendor'}
                                    </button>
                                </>
                            )}
                            <button className="action-btn btn-secondary" onClick={handleShareVendor}>
                                <i className="fas fa-share-alt"></i> Share
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="vendor-detail-section text-left" style={{ backgroundColor: "#f5f5f5" }}>
                <div className="container mx-auto px-6">
                    <div className="flex flex-col lg:flex-row gap-8">
                        <div className="lg:w-2/3">
                            <div className="mb-16">
                                <h2 className="section-title text-left">About {vendor.title}</h2>
                                {vendor.description ? (
                                    <div
                                        className="text-lg text-gray-700 mb-6"
                                        dangerouslySetInnerHTML={{ __html: vendor.description }}
                                    />
                                ) : (
                                    <p className="text-lg text-gray-700">
                                        {vendor.short_description}
                                    </p>
                                )}
                            </div>

                            {/* Gallery Section - Combined Images */}
                            <div className="mb-16">
                                <h2 className="section-title">Gallery</h2>
                                {allImages.length > 0 ? (
                                    <div className="gallery-grid">
                                        {allImages.map((imageUrl, index) => (
                                            <div
                                                key={index}
                                                className="gallery-item"
                                                onClick={() => openLightbox(index)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <img
                                                    src={imageUrl}
                                                    alt={`${vendor.title} - Image ${index + 1}`}
                                                    loading="lazy"
                                                    decoding="async"
                                                />
                                                <div className="gallery-overlay">
                                                    <i className="fas fa-search-plus"></i>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500">No gallery images available</p>
                                )}
                            </div>

                            {/* Packages Section - From API */}
                            <div className="mb-16">
                                <h2 className="section-title">Packages & Pricing</h2>
                                {packages.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {packages.map((pkg, index) => (
                                            <div
                                                key={pkg.id || index}
                                                className={`package-card ${pkg.popular ? 'popular' : ''}`}
                                            >
                                                {pkg.popular && <div className="popular-badge">Most Popular</div>}
                                                <h3 className="package-name">{pkg.name}</h3>
                                                <div className="package-prices">{pkg.price}</div>
                                                {pkg.priceLabel && (
                                                    <div className="package-price-label text-sm text-gray-500 mb-3">{pkg.priceLabel}</div>
                                                )}
                                                <ul className="package-features">
                                                    {pkg.features.length > 0 ? (
                                                        pkg.features.map((feature, featureIndex) => (
                                                            <li key={featureIndex}>
                                                                <i className="fas fa-check text-green-500 mr-2"></i>
                                                                {feature.text}
                                                            </li>
                                                        ))
                                                    ) : (
                                                        <li className="text-gray-400">No features listed</li>
                                                    )}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                                        <i className="fas fa-box-open text-5xl mb-4" style={{ color: '#482065' }}></i>
                                        <p className="text-gray-500">No packages available</p>
                                    </div>
                                )}
                            </div>

                            {/* Reviews Section */}
                            <div className="mb-16">
                                <h2 className="section-title">Customer Reviews</h2>

                                {reviewsLoading ? (
                                    <div className="text-center py-8">
                                        <div className="text-xl">Loading reviews...</div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="vendor-info-card mb-8">
                                            <div className="flex flex-col md:flex-row items-center">
                                                <div className="md:w-1/3 text-center mb-6 md:mb-0">
                                                    <div className="text-5xl font-bold text-purple-700">
                                                        {safeAverageRating.toFixed(1)}
                                                    </div>
                                                    <div className="flex justify-center my-2">
                                                        {renderStars(safeAverageRating)}
                                                    </div>
                                                    <div className="text-gray-600">Based on {reviewStats.totalReviews} reviews</div>
                                                </div>
                                                <div className="md:w-2/3">
                                                    {reviewStats.ratingDistribution.map((rating, index) => (
                                                        <div key={index} className="flex items-center mb-2">
                                                            <span className="w-16 text-sm">{rating.stars} stars</span>
                                                            <div className="flex-1 bg-gray-200 rounded-full h-2 mx-2">
                                                                <div
                                                                    className="bg-yellow-400 h-2 rounded-full"
                                                                    style={{ width: `${rating.percentage}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="w-10 text-sm">{rating.count}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {reviews.length > 0 ? (
                                            <>
                                                {reviews.map((review, index) => (
                                                    <div key={index} className="review-card">
                                                        <div className="review-header">
                                                            <div className="reviewer-info">
                                                                <div className="reviewer-avatar">
                                                                    {review.User?.image ? (
                                                                        <img
                                                                            src={review.User.image}
                                                                            alt={review.User?.name || review.user_name || ""}
                                                                        />
                                                                    ) : (
                                                                        <div className="avatar-placeholder">
                                                                            {(review.User?.name || review.user_name || "U").charAt(0).toUpperCase()}
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="reviewer-details">
                                                                    <h4>{review.User?.name || review.user_name || ""}</h4>
                                                                    <p>{formatReviewDate(review.createdAt)}</p>
                                                                </div>
                                                            </div>
                                                            <div className="review-rating">
                                                                {renderStars(review.rating)}
                                                            </div>
                                                        </div>
                                                        <div className="review-content">
                                                            <p>{review.comment}</p>

                                                            {review.replies && review.replies.length > 0 && (
                                                                <div className="review-replies">
                                                                    {review.replies.map((reply, replyIndex) => (
                                                                        <div key={replyIndex} className="reply-item">
                                                                            <strong>{reply.role === 'vendor' ? 'Vendor Response:' : 'Reply:'}</strong>
                                                                            <p>{reply.message}</p>
                                                                            <small>{new Date(reply.created_at).toLocaleDateString()}</small>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </>
                                        ) : (
                                            <div className="text-center py-8">
                                                {/* <p className="text-gray-500">No reviews yet. Be the first to review this vendor!</p> */}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Availability Calendar */}
                            <div>
                                <h2 className="section-title">Check Availability</h2>
                                {availabilityLoading ? (
                                    <div className="text-center py-8">
                                        <div className="text-xl"></div>
                                    </div>
                                ) : (
                                    <div className="availability-calendar">
                                        <div className="calendar-header">
                                            <button className="nav-btn" onClick={prevMonth}>
                                                <i className="fas fa-chevron-left"></i>
                                            </button>
                                            <h3>
                                                {monthNames[currentMonth]} {currentYear}
                                            </h3>
                                            <button className="nav-btn" onClick={nextMonth}>
                                                <i className="fas fa-chevron-right"></i>
                                            </button>
                                        </div>

                                        <div className="calendar-grid">
                                            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                                                <div key={d} className="calendar-day-name">
                                                    {d}
                                                </div>
                                            ))}
                                            {renderDays()}
                                        </div>
                                        <div className="mt-6 flex">
                                            <div className="flex items-center gap-2 md:gap-2 text-sm">

                                                <div className="flex items-center gap-1">
                                                    <span className="w-4 h-4 bg-green-100 rounded"></span>
                                                    <span>Available</span>
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    <span className="w-4 h-4 bg-red-100 rounded"></span>
                                                    <span>Booked</span>
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    <span className="w-4 h-4 bg-pink-500 rounded"></span>
                                                    <span>Today</span>
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    <span className="w-4 h-4 bg-gray-300 rounded"></span>
                                                    <span>Past Date</span>
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="lg:w-1/3">
                            <div className="sticky-sidebar">
                                <div className="vendor-info-card">
                                    <h3 className="text-xl font-semibold mb-6" style={{ color: 'var(--primary-color)' }}>
                                        Vendor Information
                                    </h3>

                                    <div className="info-item">
                                        <div className="info-icon">
                                            <i className="fas fa-map-marker-alt"></i>
                                        </div>
                                        <div className="info-content">
                                            <h4>Location</h4>
                                            <p>{vendor.location?.title || 'Location not specified'}</p>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <div className="info-icon">
                                            <i className="fas fa-phone"></i>
                                        </div>
                                        <div className="info-content">
                                            <h4>Contact</h4>
                                            {!verified ? (
                                                <p className="protected-text">
                                                    Protected · verify to unlock
                                                </p>
                                            ) : (
                                                <p>+91 {vendor.contact_number}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="info-item">
                                        <div className="info-icon">
                                            <i className="fas fa-envelope"></i>
                                        </div>
                                        <div className="info-content">
                                            <h4>Email</h4>
                                            {!verified ? (
                                                <p className="protected-text">
                                                    Protected · verify to unlock
                                                </p>
                                            ) : (
                                                <p>{vendor.business_email}</p>
                                            )}
                                        </div>
                                    </div>

                                    {!verified && (
                                        <div className="contact-unlock-card-protected">
                                            <h4>Interested? Get contact details</h4>

                                            <input
                                                type="text"
                                                placeholder="Your name *"
                                                name="name"
                                                value={contactForm.name}
                                                onChange={handleContactInput}
                                                disabled={isSubmitting}
                                            />

                                            <textarea
                                                placeholder="Reason for contact (e.g. wedding enquiry) *"
                                                name="notes"
                                                value={contactForm.notes}
                                                onChange={handleContactInput}
                                                disabled={isSubmitting}
                                                rows="3"
                                            />

                                            <div className="contact-row-protected">
                                                <input
                                                    type="tel"
                                                    placeholder="Mobile number *"
                                                    name="phone"
                                                    value={contactForm.phone}
                                                    onChange={(e) => {
                                                        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                                                        setContactForm(prev => ({ ...prev, phone: digitsOnly }));
                                                    }}
                                                    disabled={isSubmitting}
                                                />
                                                <input
                                                    type="email"
                                                    placeholder="Email *"
                                                    name="email"
                                                    value={contactForm.email}
                                                    onChange={handleContactInput}
                                                    disabled={isSubmitting}
                                                />
                                            </div>

                                            {contactForm.phone && contactForm.phone.length > 0 && contactForm.phone.length < 10 && (
                                                <small style={{ color: '#f59e0b', marginTop: '5px', display: 'block' }}>
                                                    Phone: 10 digits required
                                                </small>
                                            )}

                                            {contactForm.email && contactForm.email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email) && (
                                                <small style={{ color: '#f59e0b', marginTop: '5px', display: 'block' }}>
                                                    Email: Please use format: name@example.com
                                                </small>
                                            )}

                                            {!otpSent ? (
                                                <button
                                                    className="otp-btn-protected"
                                                    onClick={handleRequestOtp}
                                                    disabled={isSubmitting}
                                                >
                                                    {isSubmitting ? (
                                                        <>
                                                            <i className="fas fa-spinner fa-spin"></i> Sending...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fas fa-paper-plane"></i> Request OTP
                                                        </>
                                                    )}
                                                </button>
                                            ) : (
                                                <div className="otp-box-protected">
                                                    <input
                                                        type="text"
                                                        placeholder="Enter 4-digit OTP"
                                                        maxLength="4"
                                                        value={otp}
                                                        onChange={(e) => {
                                                            const value = e.target.value.replace(/\D/g, '');
                                                            setOtp(value);
                                                        }}
                                                        disabled={isSubmitting}
                                                    />
                                                    <button
                                                        onClick={handleVerifyOtp}
                                                        disabled={isSubmitting || otp.length !== 4}
                                                    >
                                                        {isSubmitting ? (
                                                            <i className="fas fa-spinner fa-spin"></i>
                                                        ) : (
                                                            '✔ Verify'
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {verified && (
                                        <div className="verified-contact-card">
                                            <div className="verified-contact-item">
                                                <i className="fas fa-phone-alt"></i>
                                                <span>+91 {vendor.contact_number || 'Not available'}</span>
                                            </div>

                                            <div className="verified-contact-item">
                                                <i className="fas fa-envelope"></i>
                                                <span>{vendor.business_email || 'Not available'}</span>
                                            </div>

                                            <div className="verified-success">
                                                <i className="fas fa-check-circle"></i>
                                                <span>Verified! Contact details revealed.</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="info-item">
                                        <div className="info-icon">
                                            <i className="fas fa-globe"></i>
                                        </div>
                                        <div className="info-content">
                                            <h4>Business Name</h4>
                                            <p>{vendor.user?.bussness_name || 'Not specified'}</p>
                                        </div>
                                    </div>

                                    <div className="info-item">
                                        <div className="info-icon">
                                            <i className="fas fa-clock"></i>
                                        </div>
                                        <div className="info-content">
                                            <h4>Business Hours</h4>
                                            {/* <p>Information not available</p> */}
                                            <p>{vendor.business_hours || 'Not specified'}</p>
                                        </div>
                                    </div>
                                </div>
                                {user?.role !== 'vendor' && (

                                    <div className="inquiry-form">
                                        <h3 className="text-xl font-semibold mb-6" style={{ color: 'var(--primary-color)' }}>
                                            Send Enquiry
                                        </h3>

                                        <form onSubmit={handleInquirySubmit}>
                                            <div className="form-group">
                                                <label className="form-label" htmlFor="fullName">Full Name *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    id="fullName"
                                                    placeholder="Enter your name"
                                                    value={inquiryForm.fullName}
                                                    onChange={handleInputChange}
                                                    required
                                                    disabled={isSubmitting}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label" htmlFor="email">Email Address *</label>
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    id="email"
                                                    placeholder="Enter your email"
                                                    value={inquiryForm.email}
                                                    onChange={handleInputChange}
                                                    required
                                                    disabled={isSubmitting}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label" htmlFor="phone">Phone Number *</label>
                                                <input
                                                    type="tel"
                                                    placeholder="Mobile number (10 digits)"
                                                    name="phone"
                                                    value={contactForm.phone}
                                                    onChange={(e) => {
                                                        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                                                        setContactForm(prev => ({ ...prev, phone: digitsOnly }));
                                                    }}
                                                    required
                                                    disabled={isSubmitting}
                                                    pattern="[0-9]{10}"
                                                    title="Please enter exactly 10 digits"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label" htmlFor="eventType">Event Type *</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    id="eventType"
                                                    placeholder="Enter event type"
                                                    value={inquiryForm.eventType}
                                                    onChange={handleInputChange}
                                                    required
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label" htmlFor="eventDate">Event Date *</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    id="eventDate"
                                                    value={inquiryForm.eventDate}
                                                    onChange={handleInputChange}
                                                    min={todayForInput}
                                                    required
                                                    disabled={isSubmitting}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label" htmlFor="guestCount">Guest Count *</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    id="guestCount"
                                                    placeholder="Number of guests"
                                                    value={inquiryForm.guestCount}
                                                    onChange={handleInputChange}
                                                    required
                                                    disabled={isSubmitting}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label" htmlFor="message">Message</label>
                                                <textarea
                                                    className="form-control"
                                                    id="message"
                                                    rows="4"
                                                    placeholder="Tell us about your event requirements"
                                                    value={inquiryForm.message}
                                                    onChange={handleInputChange}
                                                    disabled={isSubmitting}
                                                ></textarea>
                                            </div>

                                            <button
                                                type="submit"
                                                className="action-btn btn-primary"
                                                style={{ width: '100%' }}
                                                disabled={isSubmitting}
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <i className="fas fa-spinner fa-spin"></i> Sending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-paper-plane"></i> Send Enquiry
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Lightbox */}
            {lightboxOpen && (
                <div className="ven-lightbox-overlay" onClick={closeLightbox} style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    backgroundColor: 'rgba(0,0,0,0.95)',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div className="ven-lightbox-container" onClick={(e) => e.stopPropagation()} style={{
                        position: 'relative',
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <button
                            className="ven-lightbox-close"
                            onClick={closeLightbox}
                            style={{
                                position: 'absolute',
                                top: '20px',
                                right: '30px',
                                fontSize: '40px',
                                color: 'white',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                zIndex: 10000
                            }}
                        >
                            <i className="fas fa-times"></i>
                        </button>

                        {allImages.length > 0 && (
                            <>
                                <button
                                    className="ven-lightbox-nav ven-lightbox-prev"
                                    onClick={goToPrevious}
                                    style={{
                                        position: 'absolute',
                                        left: '30px',
                                        fontSize: '50px',
                                        color: 'white',
                                        background: 'rgba(0,0,0,0.5)',
                                        border: 'none',
                                        borderRadius: '50%',
                                        width: '60px',
                                        height: '60px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        zIndex: 10000
                                    }}
                                >
                                    <i className="fas fa-chevron-left"></i>
                                </button>

                                <div className="ven-lightbox-image-container" style={{
                                    maxWidth: '90vw',
                                    maxHeight: '90vh'
                                }}>
                                    <img
                                        src={allImages[currentImageIndex]}
                                        alt={`Gallery Image ${currentImageIndex + 1}`}
                                        className="ven-lightbox-image"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain'
                                        }}
                                    />
                                </div>

                                <button
                                    className="ven-lightbox-nav ven-lightbox-next"
                                    onClick={goToNext}
                                    style={{
                                        position: 'absolute',
                                        right: '30px',
                                        fontSize: '50px',
                                        color: 'white',
                                        background: 'rgba(0,0,0,0.5)',
                                        border: 'none',
                                        borderRadius: '50%',
                                        width: '60px',
                                        height: '60px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        zIndex: 10000
                                    }}
                                >
                                    <i className="fas fa-chevron-right"></i>
                                </button>

                                <div className="ven-lightbox-caption" style={{
                                    position: 'absolute',
                                    bottom: '20px',
                                    color: 'white',
                                    fontSize: '16px',
                                    background: 'rgba(0,0,0,0.5)',
                                    padding: '8px 16px',
                                    borderRadius: '20px'
                                }}>
                                    <div className="ven-lightbox-counter">
                                        {currentImageIndex + 1} / {allImages.length}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default VendorDetails;