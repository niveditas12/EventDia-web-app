import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarAlt } from 'react-icons/fa';
import './FloatingButton.css';

const FloatingButton = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/planner');
  };

  return (
    <button 
      className="floating-button"
      onClick={handleClick}
      aria-label="Plan Your Event"
      title="Plan Your Event"
    >
      <FaCalendarAlt className="floating-button-icon" />
      <span className="floating-button-text">Plan Event</span>
    </button>
  );
};

export default FloatingButton;