import React from 'react';
import { useLocation } from 'react-router-dom';
import HeaderTop from '../HeaderTop';
import Navbar from '../Navbar';
import Footer from '../Footer';

const Layout = ({ children }) => {
  const location = useLocation();
  
  // Pages where header/navbar/footer should be hidden
  const hideLayoutPages = [
    '/login',
    '/signup',
    '/forgot-password',
    '/verify-otp',
    '/reset-password',
    '/vendor-dashboard',
    '/customer-dashboard',
    '/event-manager-dashboard'
  ];
  
  const shouldHideLayout = hideLayoutPages.includes(location.pathname);

  return (
    <div className="App">
      {!shouldHideLayout && <HeaderTop />}
      {!shouldHideLayout && <Navbar />}
      <main>
        {children}
      </main>
      {!shouldHideLayout && <Footer />}
    </div>
  );
};

export default Layout;