import axios from "axios";
import { getToken } from "../utils/auth";

const api = axios.create({
    baseURL: "https://portal.eventdia.in/",
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("authToken");
            localStorage.removeItem("userData");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export const SIGN_UP = "/api/auth/register";
export const LOGIN = "/api/auth/login";
export const FORGOT_PASSWORD = "/api/auth/forgot-password";
export const VERIFY_FORGOT_OTP = "/api/auth/verify-forgot-otp";
export const RESET_PASSWORD = "/api/auth/reset-password";
export const GET_ALL_BLOGS = "/api/blogs";
export const GET_BLOG_BY_SLUG = "/api/blogs/";
export const GET_ALL_TESTIMONIALS = "/api/testimonials";
export const GET_ALL_FAQS = "/api/faqs";
export const VERIFY_EMAIL_OTP = "/api/auth/verify-otp";
export const GET_ALL_SERVICES = "/api/services";
export const GET_ALL_BRANDS = "/api/brands";
export const GET_SERVICES_BY_CATEGORY = "/api/services/by-category";
export const GET_SERVICE_BY_SLUG = "/api/services/";
export const GET_ALL_CATEGORIES = "/api/categories";
export const GET_ALL_SUBCATEGORIES = "/api/subcategories";
export const SUBSCRIBE = "/api/subscribe";
export const GET_MARKETPLACE_LISTINGS = "/api/market-place/listings";
export const GET_VENDOR_BY_SLUG = "/api/marketplace/vendor/";
export const CREATE_INQUIRY = "/api/inquiry/create";
export const GET_REVIEWS_BY_LISTING_ID = "/api/reviews/list/";
export const CREATE_ALL_INQUIRY = "/api/all-inquiry/create";
export const GET_ALL_TEAMS = "/api/teams";
export const GET_LOCATIONS = "/api/locations";
export const SUBMIT_EVENT = "/api/submit-event";
export const GET_VENDOR_DASHBOARD = "/api/vendor/vendor_dashboard";
export const GET_USER_PROFILE = "/api/auth/profile";
export const GET_VENDOR_MARKETPLACE_LIST = "/api/vendor/marketPlaceList";
export const GET_SERVICES_CATEGORY_DETAILS = "/api/vendor/services_category_details";
export const GET_VENDOR_INQUIRY_LIST = "/api/vendor/inquiryList";
export const UPDATE_INQUIRY_STATUS = "/api/vendor/inquiry/status-update";
export const GET_VENDOR_REVIEW_LIST = "/api/vendor/reviewList";
export const REPLY_TO_REVIEW = "/api/vendor/review/reply";
export const VENDOR_PROFILE_SETUP = "/api/vendor/profile/setup";
export const GET_VENDOR_BOOKINGS = "/api/vendor/booking";
export const UPDATE_BOOKING_STATUS = "/api/vendor/booking/update-status";
export const CREATE_BOOKING_PAYMENT_LOG = "/api/vendor/booking/payment-logs-create";
export const GET_NOTIFICATIONS = "/api/notifications";
export const MARK_NOTIFICATION_READ = "/api/notifications/read";
export const GET_USER_DASHBOARD = "/api/user/user_dashboard";
export const GET_USER_BOOKINGS = "/api/user/booking";
export const GET_USER_REVIEW_LIST = "/api/user/reviewList";
export const GET_USER_INQUIRY_LIST = "/api/user/inquiryList";
export const GET_USER_TODOS = "/api/user/listTodos";
export const CREATE_USER_TODO = "/api/user/createTodo";
export const UPDATE_USER_TODO = "/api/user/updateTodo";
export const DELETE_USER_TODO = "/api/user/deletTodo";
export const LIST_USER_EXCEL = "/api/user/list-excel";
export const DELETE_USER_EXCEL = "/api/user/delete-excel";
export const LIST_USER_BUDGETS = "/api/user/budget/list";
export const CREATE_USER_BUDGET = "/api/user/budget/create";
export const UPDATE_USER_BUDGET = "/api/user/budget/update";
export const DELETE_USER_BUDGET = "/api/user/budget/delete";
export const UPLOAD_USER_EXCEL = "/api/user/upload-excel";
export const GET_SAVED_VENDORS = "/api/user/savedvendorList";
export const GET_ALL_CLIENTS = "/api/clients";
export const CREATE_CLIENT = "/api/clients";
export const UPDATE_CLIENT = "/api/clients/";
export const TOGGLE_FAVOURITE = "/api/favourite/toggle_favourite";
export const GET_SAVED_VENDORS_LIST = "/api/user/savedvendorList";
export const CHANGE_PASSWORD = "/api/auth/change-password";
export const SAVE_PACKAGE = "/api/package/save";
export const CUSTOMER_SIGNUP = "/api/customer/signup";
export const EVENT_MANAGER_SIGNUP = "/api/event-manager/signup";
export const VENDOR_REGISTER = "/api/signup/vendor/register";
export const GET_SETTINGS = "/api/settings";
export const GET_HOME_PAGE = "/api/home_page";
export const GET_ABOUT_PAGE = "/api/about_page";
export const GET_COUNT_DOWN_SECTION = '/api/count_down_section'; 
export const SUBMIT_BUG_REPORT = "/api/bug-report";
export const VENDOR_KYC_SETUP = "/api-app/vendor/profile-kyc-details/setup";
export const DELETE_ACCOUNT_REQUEST = "/api-app/delete-account/request";
export const VERIFY_DELETE_ACCOUNT_OTP = "/api-app/delete-account/verify";
export const RESEND_DELETE_ACCOUNT_OTP = '/api-app/delete-account/resend-otp';
export const ADD_VENDOR_LISTING = "/api-app/vendor/listings/add";
export const UPDATE_VENDOR_LISTING = "/api-app/vendor/listings"; 
export const UPDATE_LISTING_GALLERY = "/api-app/listings";
export const REQUEST_CONTACT = "/api/request-contact";
export const VERIFY_CONTACT_OTP = "/api/request-contact-verify-otp";
export const LISTING_GALLERY_UPLOAD = "/listing-gallery/upload";
export const GET_VENDOR_GALLERY = "/listing-gallery/my-gallery"; 
export const DELETE_LISTING_GALLERY_IMAGE = "/listing-gallery"; // Base URL, we'll append the ID
export const REUPLOAD_LISTING_GALLERY_IMAGE = "/listing-gallery"; 
export const LISTING_RESUBMIT_STATUS = "/listing-gallery";
export const GET_VENDOR_AVAILABILITY_CALENDAR = "/api/vendor/availability-calendar";
export const LISTING_PACKAGES = "/api/listing-packages";
export const GET_LISTING_PACKAGES = "/api/listing-packages";
export const LISTING_PACKAGE_DETAIL = (packageId) => `/api/listing-package/${packageId}`;
export const LISTING_PACKAGE_DELETE = (packageId) => `/api/listing-package-delete/${packageId}`;
export const VENDOR_AVAILABILITY = "/api-app/vendor/availability";
export const GET_VENDOR_AVAILABILITY = "/api-app/vendor/availability";
export const VENDOR_AVAILABILITY_DELETE = (id) => `/api-app/vendor/availability/${id}`;
export const CREATE_REVIEW = "/api/reviews/create";

export const registerUser = async (userData) => {
    try {
        const response = await api.post(SIGN_UP, userData);
        return response.data;
    } catch (error) {
        console.error("Error registering user:", error);
        throw error;
    }
};

export const loginUser = async (loginData) => {
    try {
        const response = await api.post(LOGIN, loginData);
        return response.data;
    } catch (error) {
        console.error("Error logging in user:", error);
        throw error;
    }
};

export const forgotPassword = async (email) => {
    try {
        const response = await api.post(FORGOT_PASSWORD, { email });
        return response.data;
    } catch (error) {
        console.error("Error sending forgot password email:", error);
        throw error;
    }
};

export const verifyForgotOtp = async (email, otp) => {
    try {
        const response = await api.post(VERIFY_FORGOT_OTP, { email, otp });
        return response.data;
    } catch (error) {
        console.error("OTP verification error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const resetPassword = async (resetData) => {
    try {
        const response = await api.post(RESET_PASSWORD, resetData);
        return response.data;
    } catch (error) {
        console.error("Password reset error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getAllBlogs = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_BLOGS, { params });
        return response.data;
    } catch (error) {
        console.error("Get all blogs error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getBlogBySlug = async (slug) => {
    try {
        const response = await api.get(`${GET_BLOG_BY_SLUG}${slug}`);
        return response.data;
    } catch (error) {
        console.error("Get blog by slug error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getAllTestimonials = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_TESTIMONIALS, { params });
        return response.data;
    } catch (error) {
        console.error("Get all testimonials error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getAllFaqs = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_FAQS, { params });
        return response.data;
    } catch (error) {
        console.error("Get all FAQs error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const verifyEmailOtp = async (email, otp) => {
    try {
        const response = await api.post(VERIFY_EMAIL_OTP, { email, otp });
        return response.data;
    } catch (error) {
        console.error("Email OTP verification error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const getAllServices = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_SERVICES, { params });
        return response.data;
    } catch (error) {
        console.error("Get all services error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getAllBrands = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_BRANDS, { params });
        return response.data;
    } catch (error) {
        console.error("Get all brands error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getServicesByCategory = async (category, params = {}) => {
    try {
        const response = await api.get(GET_SERVICES_BY_CATEGORY, {
            params: { category, ...params }
        });
        return response.data;
    } catch (error) {
        console.error("Get services by category error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getServiceBySlug = async (slug) => {
    try {
        const response = await api.get(`${GET_SERVICE_BY_SLUG}/${slug}`);
        return response.data;
    } catch (error) {
        console.error("Get service by slug error:", error);
        throw error;
    }
};

export const getAllCategories = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_CATEGORIES, { params });
        return response.data;
    } catch (error) {
        console.error("Get all categories error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getAllSubcategories = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_SUBCATEGORIES, { params });
        return response.data;
    } catch (error) {
        console.error("Get all subcategories error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};


export const subscribeNewsletter = async (email) => {
    try {
        const response = await api.post(SUBSCRIBE, { email });
        return response.data;
    } catch (error) {
        console.error("Subscribe newsletter error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getMarketplaceListings = async (params = {}) => {
    try {
        const response = await api.get(GET_MARKETPLACE_LISTINGS, { params });
        return response.data;
    } catch (error) {
        console.error("Get marketplace listings error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getVendorBySlug = async (slug) => {
    try {
        const response = await api.get(`${GET_VENDOR_BY_SLUG}${slug}`);
        return response.data;
    } catch (error) {
        console.error("Get vendor by slug error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const createInquiry = async (inquiryData) => {
    try {
        const response = await api.post(CREATE_INQUIRY, inquiryData);
        return response.data;
    } catch (error) {
        console.error("Create inquiry error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getReviewsByListingId = async (listingId) => {
    try {
        const response = await api.get(`${GET_REVIEWS_BY_LISTING_ID}${listingId}`);
        return response.data;
    } catch (error) {
        console.error("Get reviews by listing ID error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};


export const createAllInquiry = async (inquiryData) => {
    try {
        const response = await api.post(CREATE_ALL_INQUIRY, inquiryData);
        return response.data;
    } catch (error) {
        console.error("Create inquiry error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getAllTeams = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_TEAMS, { params });
        return response.data;
    } catch (error) {
        console.error("Get all teams error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getLocations = async () => {
    try {
        const response = await api.get(GET_LOCATIONS);
        return response.data;
    } catch (error) {
        if (error.response) {
            throw error.response.data || `Server responded with status ${error.response.status}`;
        }
        else if (error.request) {
            throw 'The server did not respond. Please check your network connection.';
        }
        else {
            throw error.message || 'An unexpected error occurred.';
        }
    }
};

export const submitEventPlanning = async (eventData) => {
    try {
        const response = await api.post(SUBMIT_EVENT, eventData);
        return response.data;
    } catch (error) {
        console.error("Error submitting event planning:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getVendorDashboardData = async () => {
    try {
        const response = await api.get(GET_VENDOR_DASHBOARD);
        return response.data;
    } catch (error) {
        console.error("Get vendor dashboard error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getUserProfile = async () => {
    try {
        const response = await api.get(GET_USER_PROFILE);
        return response.data;
    } catch (error) {
        console.error("Get user profile error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getVendorMarketplaceListings = async (params = {}) => {
    try {
        const response = await api.get(GET_VENDOR_MARKETPLACE_LIST, { params });
        return response.data;
    } catch (error) {
        console.error("Get vendor marketplace listings error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getServicesCategoryDetails = async (params = {}) => {
    try {
        const response = await api.get(GET_SERVICES_CATEGORY_DETAILS, { params });
        return response.data;
    } catch (error) {
        console.error("Get services category details error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getVendorInquiryList = async (params = {}) => {
    try {
        const response = await api.get(GET_VENDOR_INQUIRY_LIST, { params });
        return response.data;
    } catch (error) {
        console.error("Get vendor inquiry list error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const updateInquiryStatus = async (inquiryData) => {
    try {
        const response = await api.post(UPDATE_INQUIRY_STATUS, inquiryData);
        return response.data;
    } catch (error) {
        console.error("Update inquiry status error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getVendorReviewList = async (params = {}) => {
    try {
        const response = await api.get(GET_VENDOR_REVIEW_LIST, { params });
        return response.data;
    } catch (error) {
        console.error("Get vendor review list error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const replyToReview = async (replyData) => {
    try {
        const response = await api.post(REPLY_TO_REVIEW, replyData);
        return response.data;
    } catch (error) {
        console.error("Reply to review error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const vendorProfileSetup = async (profileData) => {
    try {
       
        const response = await api.post(VENDOR_PROFILE_SETUP, profileData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Vendor profile setup error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            config: {
                url: error.config?.url,
                method: error.config?.method,
                headers: error.config?.headers
            }
        });
        throw error;
    }
};
 
export const getVendorBookings = async (params = {}) => {
    try {
        const response = await api.get(GET_VENDOR_BOOKINGS, { params });
        return response.data;
    } catch (error) {
        console.error("Get vendor bookings error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const updateBookingStatus = async (bookingData) => {
    try {
        const response = await api.post(UPDATE_BOOKING_STATUS, bookingData);
        return response.data;
    } catch (error) {
        console.error("Update booking status error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const createBookingPaymentLog = async (paymentData) => {
    try {
        const response = await api.post(CREATE_BOOKING_PAYMENT_LOG, paymentData);
        return response.data;
    } catch (error) {
        console.error("Create booking payment log error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getNotifications = async (params = {}) => {
    try {
        const response = await api.get(GET_NOTIFICATIONS, { params });
        return response.data;
    } catch (error) {
        console.error("Get notifications error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const markNotificationAsRead = async (notificationId) => {
    try {
        const response = await api.patch(MARK_NOTIFICATION_READ, {
            notification_id: notificationId
        });
        return response.data;
    } catch (error) {
        console.error("Mark notification as read error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getUserDashboardData = async () => {
    try {
        const response = await api.get(GET_USER_DASHBOARD);
        return response.data;
    } catch (error) {
        console.error("Get user dashboard error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getUserBookings = async (params = {}) => {
    try {
        const response = await api.get(GET_USER_BOOKINGS, { params });
        return response.data;
    } catch (error) {
        console.error("Get user bookings error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getUserReviewList = async (params = {}) => {
    try {
        const response = await api.get(GET_USER_REVIEW_LIST, { params });
        return response.data;
    } catch (error) {
        console.error("Get user review list error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getUserInquiryList = async (params = {}) => {
    try {
        const response = await api.get(GET_USER_INQUIRY_LIST, { params });
        return response.data;
    } catch (error) {
        console.error("Get user inquiry list error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const getUserTodos = async (params = {}) => {
    try {
        const response = await api.get(GET_USER_TODOS, { params });
        return response.data;
    } catch (error) {
        console.error("Get user todos error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const createUserTodo = async (todoData) => {
    try {
        const response = await api.post(CREATE_USER_TODO, todoData);
        return response.data;
    } catch (error) {
        console.error("Create todo error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const updateUserTodo = async (todoId, todoData) => {
    try {
        const requestData = {
            title: todoData.title,
            description: todoData.description,
            status: todoData.status
        };

        const response = await api.put(`${UPDATE_USER_TODO}/${todoId}`, requestData);
        return response.data;
    } catch (error) {
        console.error("Update todo error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const deleteUserTodo = async (todoId) => {
    try {
        const response = await api.delete(`${DELETE_USER_TODO}/${todoId}`);
        return response.data;
    } catch (error) {
        console.error("Delete todo error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const listUserExcel = async (params = {}) => {
    try {
        const response = await api.get(LIST_USER_EXCEL, { params });
        return response.data;
    } catch (error) {
        console.error("List user excel error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const deleteUserExcel = async (excelId) => {
    try {
        const response = await api.delete(`${DELETE_USER_EXCEL}/${excelId}`);
        return response.data;
    } catch (error) {
        console.error("Delete Excel error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const listUserBudgets = async (params = {}) => {
    try {
        const response = await api.get(LIST_USER_BUDGETS, { params });
        return response.data;
    } catch (error) {
        console.error("List budgets error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const createUserBudget = async (budgetData) => {
    try {
        const response = await api.post(CREATE_USER_BUDGET, budgetData);
        return response.data;
    } catch (error) {
        console.error("Create budget error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const updateUserBudget = async (budgetId, budgetData) => {
    try {
        const response = await api.put(`${UPDATE_USER_BUDGET}/${budgetId}`, budgetData);
        return response.data;
    } catch (error) {
        console.error("Update budget error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const deleteUserBudget = async (budgetId) => {
    try {
        const response = await api.delete(`${DELETE_USER_BUDGET}/${budgetId}`);
        return response.data;
    } catch (error) {
        console.error("Delete budget error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const uploadUserExcel = async (formData) => {
    try {
        const response = await api.post(UPLOAD_USER_EXCEL, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Upload Excel error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const getSavedVendors = async (params = {}) => {
    try {
        const response = await api.get(GET_SAVED_VENDORS, { params });
        return response.data;
    } catch (error) {
        console.error("Get saved vendors error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getAllClients = async (params = {}) => {
    try {
        const response = await api.get(GET_ALL_CLIENTS, { params });
        return response.data;
    } catch (error) {
        console.error("Get all clients error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const createClient = async (clientData) => {
    try {
        const response = await api.post(CREATE_CLIENT, clientData);
        return response.data;
    } catch (error) {
        console.error("Create client error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const updateClient = async (clientId, clientData) => {
    try {
        const response = await api.put(`${UPDATE_CLIENT}${clientId}`, clientData);
        return response.data;
    } catch (error) {
        console.error("Update client error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const toggleFavourite = async (listingId) => {
    try {
        const response = await api.post(TOGGLE_FAVOURITE, { listing_id: listingId });
        return response.data;
    } catch (error) {
        console.error("Toggle favourite error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getSavedVendorsList = async (params = {}) => {
    try {
        const response = await api.get(GET_SAVED_VENDORS_LIST, { params });
        return response.data;
    } catch (error) {
        console.error("Get saved vendors list error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const changePassword = async (passwordData) => {
    try {
        const response = await api.post(CHANGE_PASSWORD, {
            oldPassword: passwordData.current_password,
            newPassword: passwordData.new_password,
            confirmPassword: passwordData.confirm_password
        });
        return response.data;
    } catch (error) {
        console.error("Change password error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const savePackage = async (packageData) => {
    try {
        const response = await api.post(SAVE_PACKAGE, packageData);
        return response.data;
    } catch (error) {
        console.error("Save package error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const customerSignup = async (customerData) => {
    try {
        const response = await api.post(CUSTOMER_SIGNUP, customerData);
        return response.data;
    } catch (error) {
        console.error("Customer signup error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const eventManagerSignup = async (managerData) => {
    try {
        const response = await api.post(EVENT_MANAGER_SIGNUP, managerData);
        return response.data;
    } catch (error) {
        console.error("Event manager signup error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};


export const vendorRegister = async (vendorData) => {
    try {
        const response = await api.post(VENDOR_REGISTER, vendorData);
        return response.data;
    } catch (error) {
        console.error("Vendor registration error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const verifyVendorOTP = async (otpData) => {
    try {
        const response = await api.post('/api/signup/otp/verify', otpData);
        return response.data;
    } catch (error) {
        console.error("Vendor OTP verification error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

// Vendor Resend OTP
export const resendVendorOTP = async (resendData) => {
    try {
        const response = await api.post('/api/signup/otp/resend', resendData);
        return response.data;
    } catch (error) {
        console.error("Resend OTP error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getSettings = async (params = {}) => {
    try {
        const response = await api.get(GET_SETTINGS, { params });
        return response.data;
    } catch (error) {
        console.error("Get settings error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getHomePageData = async (params = {}) => {
    try {
        const response = await api.get(GET_HOME_PAGE, { params });
        return response.data;
    } catch (error) {
        console.error("Get home page data error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};   


export const getAboutPageData = async (params = {}) => {
    try {
        const response = await api.get(GET_ABOUT_PAGE, { params });
        return response.data;
    } catch (error) {
        console.error("Get home page data error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getCountdownSectionData = async (params = {}) => {
    try {
        const response = await api.get(GET_COUNT_DOWN_SECTION, { params });
        return response.data;
    } catch (error) {
        console.error("Get countdown section data error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const submitBugReport = async (bugReportData) => {
    try {
        const response = await api.post(SUBMIT_BUG_REPORT, bugReportData);
        return response.data;
    } catch (error) {
        console.error("Submit bug report error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const submitVendorKYC = async (kycData) => {
    try {
        const response = await api.post(VENDOR_KYC_SETUP, kycData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Vendor KYC submission error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const updateCustomerProfile = async (data) => {
    try {
        const response = await api.post('/api/profile/setup', data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error("Update customer profile error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const updateEventPlannerProfile = async (formData) => {
    try {
        const response = await api.post('/api/event-planner/profile', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error updating event planner profile:', error);
        return {
            success: false,
            message: error.response?.data?.message || 'Failed to update profile'
        };
    }
};


export const requestAccountDeletion = async ({ email, phone, reason }) => {
    try {
        const response = await api.post(DELETE_ACCOUNT_REQUEST, {
            email,
            phone,
            reason
        });
        return response.data;
    } catch (error) {
        console.error("Account deletion request error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const verifyDeleteAccountOtp = async ({ request_id, email, otp }) => {
    try {
        const response = await api.post(VERIFY_DELETE_ACCOUNT_OTP, {
            request_id,
            email,
            otp
        });
        return response.data;
    } catch (error) {
        console.error("Verify delete account OTP error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const resendDeleteAccountOtp = async ({ request_id, email }) => {
    try {
        const response = await api.post(RESEND_DELETE_ACCOUNT_OTP, {
            request_id,
            email
        });
        return response.data;
    } catch (error) {
        console.error("Resend delete account OTP error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};


export const addVendorListing = async (formData) => {
    try {
        const response = await api.post(ADD_VENDOR_LISTING, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Add vendor listing error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const updateVendorListing = async (listingId, formData) => {
    try {
        const response = await api.put(`${UPDATE_VENDOR_LISTING}/${listingId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Update vendor listing error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const uploadListingGallery = async (listingId, formData) => {
    try {
        const response = await api.put(`${UPDATE_LISTING_GALLERY}/${listingId}/gallery`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Upload listing gallery error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const submitContactRequest = async (contactData) => {
    try {
        const response = await api.post(REQUEST_CONTACT, contactData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Submit contact request error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const verifyContactOtp = async (verifyData) => {
    try {
        const response = await api.post(VERIFY_CONTACT_OTP, verifyData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Verify contact OTP error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const uploadVendorListingGallery = async (formData) => {
    try {
        const response = await api.post(LISTING_GALLERY_UPLOAD, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Listing gallery upload error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};

export const getVendorGallery = async (listingId) => {
    try {
        const response = await api.get(`${GET_VENDOR_GALLERY}?listing_id=${listingId}`);
        return response.data;
    } catch (error) {
        console.error("Get vendor gallery error:", error);
        throw error;
    }
};

export const deleteVendorGalleryImage = async (imageId) => {
    try {
        const response = await api.delete(`${DELETE_LISTING_GALLERY_IMAGE}/${imageId}`);
        return response.data;
    } catch (error) {
        console.error("Delete gallery image error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            imageId: imageId
        });
        throw error;
    }
};
export const reuploadVendorGalleryImage = async (imageId, file) => {
    try {
        const formData = new FormData();
        formData.append('image', file); // 'image' field name as per API spec
        
        const response = await api.post(`${REUPLOAD_LISTING_GALLERY_IMAGE}/${imageId}/reupload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Reupload gallery image error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            imageId: imageId
        });
        throw error;
    }
};
export const updateListingResubmitStatus = async (listingId, statusData = {}) => {
    try {
        const response = await api.post(`${LISTING_RESUBMIT_STATUS}/${listingId}/resubmit-status`, statusData);
        return response.data;
    } catch (error) {
        console.error("Update listing resubmit status error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            listingId: listingId
        });
        throw error;
    }
};

export const getVendorAvailabilityCalendar = async (slug, params = {}) => {
    try {
        const response = await api.get(`${GET_VENDOR_AVAILABILITY_CALENDAR}/${slug}`, { params });
        return response.data;
    } catch (error) {
        console.error("Get vendor availability calendar error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            slug: slug
        });
        throw error;
    }
};
export const createListingPackage = async (packageData) => {
    try {
        const response = await api.post(LISTING_PACKAGES, packageData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Create listing package error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            packageData: packageData
        });
        throw error;
    }
};
export const getListingPackages = async (params = {}) => {
    try {
        const response = await api.get(GET_LISTING_PACKAGES, { params });
        return response.data;
    } catch (error) {
        console.error("Get listing packages error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            params: params
        });
        throw error;
    }
};
export const updateListingPackage = async (packageId, packageData) => {
    try {
        const response = await api.put(LISTING_PACKAGE_DETAIL(packageId), packageData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Update listing package error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            packageId: packageId,
            packageData: packageData
        });
        throw error;
    }
};
export const deleteListingPackage = async (packageId) => {
    try {
        const response = await api.delete(LISTING_PACKAGE_DELETE(packageId), {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Delete listing package error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            packageId: packageId
        });
        throw error;
    }
};
export const updateVendorAvailability = async (availabilityData) => {
    try {
        const response = await api.post(VENDOR_AVAILABILITY, availabilityData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Update vendor availability error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
export const getVendorAvailability = async (params = {}) => {
    try {
        const response = await api.get(GET_VENDOR_AVAILABILITY, { params });
        return response.data;
    } catch (error) {
        console.error("Get vendor availability error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            params: params
        });
        throw error;
    }
};
export const deleteVendorAvailability = async (id) => {
    try {
        const response = await api.delete(VENDOR_AVAILABILITY_DELETE(id), {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Delete vendor availability error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            id: id
        });
        throw error;
    }
};

export const createReview = async (reviewData) => {
    try {
       
        const response = await api.post(CREATE_REVIEW, reviewData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Create review error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        throw error;
    }
};
