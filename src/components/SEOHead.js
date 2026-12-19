import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEOHead = ({ title = "About Us | Eventdia - Event Management Platform" }) => {
  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      
      {/* SEO Meta Tags */}
      <meta 
        name="description" 
        content="Learn about Eventdia's journey, values, and the team behind our comprehensive event management platform connecting you with the best vendors in Delhi NCR." 
      />
      <meta 
        name="keywords" 
        content="about eventdia, event management company, our story, our team, event planning values, Delhi NCR vendors" 
      />
      <meta name="author" content="Eventdia" />
      <link rel="canonical" href="https://www.eventdia.in/about" />

      {/* Open Graph Meta Tags */}
      <meta property="og:title" content={title} />
      <meta 
        property="og:description" 
        content="Learn about Eventdia's journey, values, and the team behind our comprehensive event management platform." 
      />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://www.eventdia.in/about" />
      <meta property="og:image" content="https://www.eventdia.in/assets/images/about-og-image.jpg" />
      <meta property="og:site_name" content="Eventdia" />

      {/* Twitter Card Meta Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta 
        name="twitter:description" 
        content="Learn about Eventdia's journey, values, and the team behind our comprehensive event management platform." 
      />
      <meta name="twitter:image" content="https://www.eventdia.in/assets/images/about-og-image.jpg" />
      <meta name="twitter:site" content="@eventdia" />

      {/* Preconnect to External Domains */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
      <link rel="preconnect" href="https://cdnjs.cloudflare.com" />
      <link rel="preconnect" href="https://cdn.jsdelivr.net" />

      {/* Additional Meta Tags */}
      <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
      <meta name="robots" content="index, follow" />
      <meta name="language" content="English" />
      <meta name="revisit-after" content="7 days" />
      <meta name="theme-color" content="#351450" />
      <meta name="msapplication-TileColor" content="#351450" />
    </Helmet>
  );
};

export default SEOHead;