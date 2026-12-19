import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import Layout from "./components/Layout/Layout";
import HomePage from "./containers/HomePage/HomePage";
import AboutUs from "./containers/AboutUs/AboutUs";
import Vendors from "./containers/Vendors/Vendors";
import Services from "./containers/Services/Services";
import Faqs from "./containers/Faqs/Faqs";
import ContactUs from "./containers/ContactUs/ContactUs";
import Login from "./containers/Login/Login";
import Signup from "./containers/Login/Signup";
import Blog from "./containers/Blog/Blog";
import BlogDetails from "./components/BlogDetails";
import Privacy from "./containers/PrivacyPolicy/Privacy";
import VendorDetails from "./containers/Vendors/VendorDetails";
import Planner from "./containers/Planner/Planner";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ForgotPassword from "./containers/Login/ForgetPassword";
import VerifyOtp from "./containers/Login/VerifyOTP";
import ResetPassword from "./containers/Login/ResetPassword";
import VendorDashboard from "./containers/Dashboards/VendorDashboard";
import CustomerDashboard from "./containers/Dashboards/CustomerDashboard";
import EventManagerDashboard from "./containers/Dashboards/EventManagerDashboard";
import ServiceDetails from "./containers/Services/ServiceDetails";
import HowItWork from "./containers/HowItWork/HowItWork";
import TermsConditions from "./containers/TermsConditions/TermsConditions";
import Vendor from "./containers/Vendors/Vendor";
import BugReport from "./containers/BugReport/BugReport";
import CookiePolicy from "./containers/CookiePolicy/CookiePolicy";
import useAnalytics from "./utils/useAnalytics";
import MainLoader from "./components/MainLoader";
import AccountDeletion from "./components/AccountDeletion";
import VendorDashboardRouter from "./components/VendorDashboardRouter";

const AnalyticsTracker = () => {
  useAnalytics();
  return null;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth"
    });
  }, [pathname]);

  return null;
};

// Create a simple toast utility
export const showToast = {
  success: (message) => toast.success(message, {
    className: 'custom-toast success',
    position: "top-right",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  }),

  error: (message) => toast.error(message, {
    className: 'custom-toast error',
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  }),

  warning: (message) => toast.warning(message, {
    className: 'custom-toast warning',
    position: "top-right",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  }),

  info: (message) => toast.info(message, {
    className: 'custom-toast info',
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  })
};

function App() {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const hasVisited = localStorage.getItem("hasVisited");

    const handlePageLoad = () => {
      // Small delay for smooth transition
      setTimeout(() => {
        if (!hasVisited) {
          localStorage.setItem("hasVisited", "true");
        }
        setShowLoader(false);
      }, 0);
    };

    // Check if page is already loaded
    if (document.readyState === 'complete') {
      handlePageLoad();
    } else {
      // Wait for page to fully load
      window.addEventListener('load', handlePageLoad);

      // Safety fallback - hide loader after 1 seconds max
      const timeoutId = setTimeout(handlePageLoad, 0);

      // Cleanup function
      return () => {
        window.removeEventListener('load', handlePageLoad);
        clearTimeout(timeoutId);
      };
    }
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <AnalyticsTracker />

      {/* Toast Container with Custom Styling */}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        toastClassName="custom-toast-wrapper"
        bodyClassName="custom-toast-body"
        progressClassName="custom-toast-progress"
      />

      {showLoader ? (
        <MainLoader />
      ) : (
        <>
          <Routes>
            <Route path="/how-it-work" element={<HowItWork />} />

            <Route path="*" element={
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about-us" element={<AboutUs />} />
                  <Route path="/vendor-marketplace" element={<Vendor />} />
                  <Route path="/vendor-marketplace/:slug" element={<Vendor />} />
                  <Route path="/vendor-details/:slug" element={<VendorDetails />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/services/:slug" element={<ServiceDetails />} />
                  <Route path="/faq" element={<Faqs />} />
                  <Route path="/contact-us" element={<ContactUs />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/verify-otp" element={<VerifyOtp />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/:slug" element={<BlogDetails />} />
                  <Route path="/privacy-policy" element={<Privacy />} />
                  <Route path="/terms-and-conditions" element={<TermsConditions />} />
                  <Route path="/planner" element={<Planner />} />
                  {/* <Route path="/vendor-dashboard" element={<VendorDashboard />} /> */}
                  <Route path="/customer-dashboard" element={<CustomerDashboard />} />
                  <Route path="/event-manager-dashboard" element={<EventManagerDashboard />} />
                  <Route path="/bug-report" element={<BugReport />} />
                  <Route path="/cookies-policies" element={<CookiePolicy />} />
                  <Route path="/delete-account" element={<AccountDeletion />} />
                  <Route path="/vendor-dashboard" element={<VendorDashboardRouter />} />

                </Routes>
              </Layout>
            } />
          </Routes>
        </>
      )}
    </Router>
  );
}

export default App;