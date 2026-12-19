import React from "react";
import Home from "../../components/Home";
import AboutSection from "../../components/AboutSection";
import ServicesSection from "../../components/ServicesSection";
import TopVendors from "../../components/TopVendors";
import FAQSection from "../../components/FaqSection";
import TestimonialsSection from "../../components/Testimonial";
import ProjectShowcase from "../../components/ProjectShowcase";
import BlogSection from "../../components/BlogSection";
import ContactUs from "../../components/ContactUs";
import '../../assets/css/style.css';

const HomePage = () => {
    return (
        <div>
        <Home />
        <AboutSection />
        {/* <ServicesSection /> */}
        <TopVendors />
        <FAQSection />
        <TestimonialsSection />
        {/* <ProjectShowcase /> */}
        <BlogSection />
        <ContactUs />
        </div>
    );
};

export default HomePage;
