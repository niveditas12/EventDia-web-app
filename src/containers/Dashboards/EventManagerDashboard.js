// import React from 'react';
// import '../../containers/Dashboards/EventManagerDashboard.css';
// import DashboardLayout from './DashboardLayout';

// const EventManagerDashboard = () => {
//     const statsData = [
//         {
//             number: '24',
//             label: 'Managed Clients',
//             icon: 'fas fa-users',
//             color: 'primary'
//         },
//         {
//             number: '18',
//             label: 'Upcoming Events',
//             icon: 'fas fa-calendar-alt',
//             color: 'accent'
//         },
//         {
//             number: '₹12.5L',
//             label: 'Revenue This Month',
//             icon: 'fas fa-rupee-sign',
//             color: 'success'
//         },
//         {
//             number: '15%',
//             label: 'Avg. Commission',
//             icon: 'fas fa-percentage',
//             color: 'warning'
//         }
//     ];

//     const managedClients = [
//         {
//             avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
//             name: 'Rahul Sharma',
//             events: 3,
//             status: 'Active'
//         },
//         {
//             avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
//             name: 'Priya Singh',
//             events: 2,
//             status: 'Active'
//         },
//         {
//             avatar: 'https://randomuser.me/api/portraits/men/75.jpg',
//             name: 'Amit Patel',
//             events: 1,
//             status: 'Inactive'
//         }
//     ];

//     const upcomingEvents = [
//         {
//             day: '15',
//             month: 'MAR',
//             name: 'Wedding Reception',
//             client: 'Rahul Sharma',
//             location: 'The Grand Palace, Delhi',
//             status: 'Planning'
//         },
//         {
//             day: '22',
//             month: 'MAR',
//             name: 'Corporate Conference',
//             client: 'ABC Company',
//             location: 'Convention Center, Noida',
//             status: 'Confirmed'
//         },
//         {
//             day: '28',
//             month: 'MAR',
//             name: 'Birthday Party',
//             client: 'Neha Gupta',
//             location: 'Farmhouse, Gurgaon',
//             status: 'Execution'
//         }
//     ];

//     const eventPortfolio = [
//         {
//             image: 'https://images.unsplash.com/photo-1469371670807-0138f61d761e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
//             badge: 'Wedding',
//             name: 'Royal Wedding',
//             client: 'Rahul Sharma',
//             date: 'March 15, 2023',
//             status: 'Planning'
//         },
//         {
//             image: 'https://images.unsplash.com/photo-1511578314322-379afb476878?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
//             badge: 'Corporate',
//             name: 'Tech Conference',
//             client: 'ABC Company',
//             date: 'March 22, 2023',
//             status: 'Confirmed'
//         },
//         {
//             image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
//             badge: 'Birthday',
//             name: 'Sweet 16',
//             client: 'Neha Gupta',
//             date: 'March 28, 2023',
//             status: 'Execution'
//         }
//     ];

//     const vendorCoordination = [
//         {
//             image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
//             name: 'Grand Palace Venue',
//             category: 'Venue • Banquet Hall',
//             rating: 4.8,
//             reviews: 128,
//             price: '₹2,50,000'
//         },
//         {
//             image: 'https://images.unsplash.com/photo-1555244162-803834f70033?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
//             name: 'Royal Caterers',
//             category: 'Catering • Multi-Cuisine',
//             rating: 4.9,
//             reviews: 95,
//             price: '₹800/plate'
//         }
//     ];

//     const toolsUtilities = [
//         {
//             icon: 'fas fa-tasks',
//             name: 'To-Do Lists & Checklists',
//             description: 'Create and manage tasks for each event'
//         },
//         {
//             icon: 'fas fa-calculator',
//             name: 'Budget Calculator',
//             description: 'Track expenses and manage budgets'
//         }
//     ];

//     const revenueReports = [
//         {
//             icon: 'fas fa-file-invoice-dollar',
//             name: 'Revenue Report',
//             description: 'Monthly and yearly revenue breakdown'
//         },
//         {
//             icon: 'fas fa-chart-pie',
//             name: 'Commission Report',
//             description: 'Track commission from all events'
//         }
//     ];

//     return (
//         <DashboardLayout
//             userRole="event_manager"
//             dashboardTitle="Event Manager Dashboard"
//         >
//             <div className="stats-grid">
//                 {statsData.map((stat, index) => (
//                     <div key={index} className="stat-card">
//                         <div className={`stat-icon ${stat.color}`}>
//                             <i className={stat.icon}></i>
//                         </div>
//                         <div className="stat-info">
//                             <div className="stat-number">{stat.number}</div>
//                             <div className="stat-label">{stat.label}</div>
//                         </div>
//                     </div>
//                 ))}
//             </div>

//             <div className="card">
//                 <div className="card-header">
//                     <div className="card-title">
//                         <i className="fas fa-users"></i> Managed Clients
//                     </div>
//                     <a href="#" className="btn-primary">View All</a>
//                 </div>
//                 {managedClients.map((client, index) => (
//                     <div key={index} className="client-item">
//                         <div className="client-avatar">
//                             <img src={client.avatar} alt="Client" />
//                         </div>
//                         <div className="client-info">
//                             <div className="client-name">{client.name}</div>
//                             <div className="client-events">
//                                 <i className="fas fa-calendar-alt"></i> {client.events} Events
//                             </div>
//                         </div>
//                         <div className={`client-status status-${client.status.toLowerCase()}`}>
//                             {client.status}
//                         </div>
//                     </div>
//                 ))}
//             </div>

//             <div className="card">
//                 <div className="card-header">
//                     <div className="card-title">
//                         <i className="fas fa-calendar-check"></i> Upcoming Events
//                     </div>
//                     <a href="#" className="btn-primary">View All</a>
//                 </div>
//                 {upcomingEvents.map((event, index) => (
//                     <div key={index} className="event-item">
//                         <div className="event-date">
//                             <div className="event-date-day">{event.day}</div>
//                             <div className="event-date-month">{event.month}</div>
//                         </div>
//                         <div className="event-details">
//                             <div className="event-name">{event.name}</div>
//                             <div className="event-client">Client: {event.client}</div>
//                             <div className="event-location">
//                                 <i className="fas fa-map-marker-alt"></i> {event.location}
//                             </div>
//                         </div>
//                         <div className={`event-status status-${event.status.toLowerCase()}`}>
//                             {event.status}
//                         </div>
//                     </div>
//                 ))}
//             </div>

//             <div className="card">
//                 <div className="card-header">
//                     <div className="card-title">
//                         <i className="fas fa-briefcase"></i> Event Portfolio
//                     </div>
//                     <a href="#" className="btn-primary">View All</a>
//                 </div>
//                 <div className="portfolio-grid">
//                     {eventPortfolio.map((portfolio, index) => (
//                         <div key={index} className="portfolio-card">
//                             <div className="portfolio-image">
//                                 <img src={portfolio.image} alt="Event" />
//                                 <div className="portfolio-badge">{portfolio.badge}</div>
//                             </div>
//                             <div className="portfolio-info">
//                                 <div className="portfolio-name">{portfolio.name}</div>
//                                 <div className="portfolio-client">Client: {portfolio.client}</div>
//                                 <div className="portfolio-date">
//                                     <i className="fas fa-calendar-alt"></i> {portfolio.date}
//                                 </div>
//                                 <div className="portfolio-actions">
//                                     <div className={`portfolio-status status-${portfolio.status.toLowerCase()}`}>
//                                         {portfolio.status}
//                                     </div>
//                                     <button className="portfolio-btn">Manage</button>
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </div>

//             <div className="card">
//                 <div className="card-header">
//                     <div className="card-title">
//                         <i className="fas fa-handshake"></i> Vendor Coordination
//                     </div>
//                     <a href="#" className="btn-primary">Find Vendors</a>
//                 </div>
//                 {vendorCoordination.map((vendor, index) => (
//                     <div key={index} className="vendor-item">
//                         <div className="vendor-image">
//                             <img src={vendor.image} alt="Vendor" />
//                         </div>
//                         <div className="vendor-info">
//                             <div className="vendor-name">{vendor.name}</div>
//                             <div className="vendor-categories">{vendor.category}</div>
//                             <div className="vendor-ratings">
//                                 <i className="fas fa-star"></i> {vendor.rating} ({vendor.reviews} reviews)
//                             </div>
//                         </div>
//                         <div className="vendor-price">{vendor.price}</div>
//                         <div className="vendor-actions">
//                             <button className="vendor-btn vendor-btn-select">Select</button>
//                             <button className="vendor-btn vendor-btn-view">View</button>
//                         </div>
//                     </div>
//                 ))}
//             </div>

//             <div className="card">
//                 <div className="card-header">
//                     <div className="card-title">
//                         <i className="fas fa-tools"></i> Tools & Utilities
//                     </div>
//                 </div>
//                 {toolsUtilities.map((tool, index) => (
//                     <div key={index} className="tool-item">
//                         <div className="tool-icon">
//                             <i className={tool.icon}></i>
//                         </div>
//                         <div className="tool-info">
//                             <div className="tool-name">{tool.name}</div>
//                             <div className="tool-description">{tool.description}</div>
//                         </div>
//                         <button className="tool-btn">Access</button>
//                     </div>
//                 ))}
//             </div>

//             <div className="card">
//                 <div className="card-header">
//                     <div className="card-title">
//                         <i className="fas fa-chart-line"></i> Revenue & Reports
//                     </div>
//                 </div>
//                 {revenueReports.map((report, index) => (
//                     <div key={index} className="report-item">
//                         <div className="report-icon">
//                             <i className={report.icon}></i>
//                         </div>
//                         <div className="report-info">
//                             <div className="report-name">{report.name}</div>
//                             <div className="report-description">{report.description}</div>
//                         </div>
//                         <div className="report-actions">
//                             <button className="report-btn report-btn-download">Download</button>
//                             <button className="report-btn report-btn-view">View</button>
//                         </div>
//                     </div>
//                 ))}
//             </div>
//         </DashboardLayout>
//     );
// };

// export default EventManagerDashboard;

import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import '../../containers/Dashboards/EventManagerDashboard.css';

const EventManagerDashboard = () => {
    const location = useLocation();
    const [showWelcomePopup, setShowWelcomePopup] = useState(false);
    const [hasShownWelcomePopup, setHasShownWelcomePopup] = useState(false); // Add this line


    useEffect(() => {
        if (location.state?.showWelcomePopup && !hasShownWelcomePopup) {
            setShowWelcomePopup(true);
            setHasShownWelcomePopup(true);

            window.history.replaceState({}, document.title);
        }
    }, [location.state, hasShownWelcomePopup]);

    return (
        <>
            {showWelcomePopup && (
                <div className="lo-welcome-popup-overlay">
                    <div className="lo-welcome-popup">

                        <button
                            className="lo-popup-close"
                            onClick={() => {
                                setShowWelcomePopup(false);
                                setHasShownWelcomePopup(true);
                                window.history.replaceState({}, document.title);
                            }}
                        >
                            ✕
                        </button>

                        <h2>🎉 Welcome to the Planner Community!</h2>

                        <hr />

                        <p>
                            Congratulations! You have successfully registered as an <strong> Event Planner</strong>
                        </p>

                        <hr />

                        <p>
                            You can now manage events, collaborate with vendors, and deliver amazing experiences to your clients.            </p>

                        <hr />

                    </div>
                </div>
            )}

            <DashboardLayout
                userRole="event_manager"
                dashboardTitle="Event Planner Dashboard"
            >
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '60vh',
                    textAlign: 'center',
                    padding: '40px'
                }}>
                    <div>
                        {/* <h1 style={{
                        fontSize: '3rem',
                        color: '#351450',
                        marginBottom: '20px',
                        fontFamily: "'Playfair Display', serif"
                    }}>
                        Coming Soon
                    </h1> */}
                        {/* <p style={{
                        fontSize: '1.2rem',
                        color: '#6c757d',
                        maxWidth: '600px',
                        lineHeight: '1.6'
                    }}>
                        The Event Manager Dashboard is currently under development. 
                        We're working hard to bring you an amazing experience with all 
                        the tools and features you need to manage events efficiently.
                    </p> */}
                        <div style={{
                            marginTop: '40px',
                            fontSize: '4rem',
                            color: '#e91e63'
                        }}>
                            {/* <i className="fas fa-tools"></i> */}
                        </div>
                        {/* <p style={{
                        marginTop: '20px',
                        fontSize: '1rem',
                        color: '#9c27b0',
                        fontStyle: 'italic'
                    }}>
                        Check back soon for updates!
                    </p> */}
                    </div>
                </div>
            </DashboardLayout>
        </>
    );
};

export default EventManagerDashboard;