import React from "react";
import "../components/MainLoader.css"; 

const MainLoader = () => {
  return (
    <div className="loader-overlay">
      <h1 className="loader-title">Eventdia</h1>
      <p className="loader-subtitle">Loading, please wait...</p>
      <div className="loader-circle"></div>
    </div>
  );
};

export default MainLoader;