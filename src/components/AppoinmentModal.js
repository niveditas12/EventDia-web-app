import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DateTimePicker from 'react-datetime-picker';
import 'react-datetime-picker/dist/DateTimePicker.css';
import 'react-calendar/dist/Calendar.css';
import 'react-clock/dist/Clock.css';
import { getUser } from "../utils/auth";
import { createAllInquiry } from "../api/api";

const AppointmentModal = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    preferredDateTime: new Date(),
    subject: "",
    message: ""
  });

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateTimeChange = (date) => {
    setFormData(prev => ({
      ...prev,
      preferredDateTime: date
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.subject || !formData.message) {
      alert('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const formattedDateTime = formData.preferredDateTime
        .toISOString()
        .slice(0, 16)
        .replace('T', ' ');

      const userData = getUser();
      const userId = userData?.id || 0;

      const inquiryData = {
        user_id: userId,
        full_name: formData.name,
        email: formData.email,
        phone: formData.phone,
        page_type: "Pop-Up",
        datetime: formattedDateTime,
        subject: formData.subject,
        message: formData.message
      };
      
      const response = await createAllInquiry(inquiryData);

      alert('Thank you for booking an appointment! We will get back to you soon.');

      onClose();
      setFormData({
        name: "",
        email: "",
        phone: "",
        preferredDateTime: new Date(),
        subject: "",
        message: ""
      });

    } catch (error) {
      console.error('API Error:', error);
      alert(error.response?.data?.message || 'Failed to book appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinUsClick = () => {
    onClose();
    navigate('/contact-us');
  };

  if (!isOpen) return null;

  return (
    <div className="booking-popup-overlay">
      <div className="booking-popup">
        <div className="popup-header-book">
          <h3>Book an Appointment</h3>
          <button
            className="close-btn"
            onClick={onClose}
            disabled={isSubmitting}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="Enter your full name"
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              placeholder="Enter your email address"
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              required
              placeholder="Enter your phone number"
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="preferredDateTime">Preferred Date & Time *</label>
            <DateTimePicker
              onChange={handleDateTimeChange}
              value={formData.preferredDateTime}
              minDate={new Date()}
              format="yyyy-MM-dd h:mm a"
              disableClock={true}
              required
              className="datetime-picker"
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject *</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleInputChange}
              required
              placeholder="Brief subject of your appointment"
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="message">Additional Message *</label>
            <textarea
              id="message"
              name="message"
              rows="4"
              value={formData.message}
              onChange={handleInputChange}
              required
              placeholder="Please provide details about your event requirements, preferences, and any specific needs you have..."
              disabled={isSubmitting}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn-cancel"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>

        <div className="popup-footer">
          <p className="text-center text-sm text-gray-600 mt-4">
            Want to join us as a vendor?{" "}
            <button
              onClick={handleJoinUsClick}
              className="text-primary-600 font-semibold hover:underline"
              disabled={isSubmitting}
            >
              Click here to join
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AppointmentModal;