import React, { useEffect, useState } from 'react';
import { getCountdownSectionData } from '../api/api';

const OurValues = () => {
  const values = [
    {
      icon: 'fas fa-handshake',
      title: 'TRANSPARENCY',
      description: 'We believe clarity builds trust. From pricing to process, everything is open and straightforward.',
      delay: '0'
    },
    {
      icon: 'fas fa-lightbulb',
      title: 'CUSTOMER-CENTRIC',
      description: 'We remove stress, take care of our esteemed customers’ needs, and ensure experiences that inspire loyalty, trust, and shine.',
      delay: '100'
    },
    {
      icon: 'fas fa-users',
      title: 'EFFICIENCY',
      description: 'Time is precious. We simplify event management to be quick, smooth, and seamless.',
      delay: '200'
    },
    {
      icon: 'fas fa-award',
      title: 'TRUSTWORTHINESS',
      description: 'We believe in honesty, consistency, and reliability. Our every interaction reflects genuine integrity.',
      delay: '0'
    },
    {
      icon: 'fas fa-heart',
      title: 'INNOVATION',
      description: 'We inculcate the latest innovations, creative party ideas, and smarter solutions to redefine the event experience.',
      delay: '100'
    },
   
  ];

  const [countdownData, setCountdownData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    const fetchCountdownData = async () => {
      try {
        setLoading(true);
        const response = await getCountdownSectionData();

        let dataToSet = null;

        if (response.success && response.data) {
          dataToSet = response.data;
        } else if (response.about_count_down_title) {
          dataToSet = response;
        } else if (response.data?.about_count_down_title) {
          dataToSet = response.data;
        } else {
          setError("Invalid API response structure");
          console.error("Unexpected API response structure:", response);
          return;
        }

        setCountdownData(dataToSet);

        const statsFromAPI = [];

        if (dataToSet.verified_vendors) {
          statsFromAPI.push({
            number: `${dataToSet.verified_vendors}+`,
            text: 'Verified Vendors',
            delay: '0'
          });
        }

        if (dataToSet.successful_events) {
          statsFromAPI.push({
            number: `${dataToSet.successful_events}+`,
            text: 'Successful Events',
            delay: '100'
          });
        }

        if (dataToSet.happy_customers) {
          statsFromAPI.push({
            number: `${dataToSet.happy_customers}+`,
            text: 'Happy Customers',
            delay: '200'
          });
        }

        if (dataToSet.cities) {
          statsFromAPI.push({
            number: `${dataToSet.cities}+`,
            text: 'Cities Across India',
            delay: '300'
          });
        }

        setStats(statsFromAPI);

      } catch (err) {
        console.error("Error fetching countdown data:", err);
        setError("Failed to load countdown data");
      } finally {
        setLoading(false);
      }
    };

    fetchCountdownData();
  }, []);

  const formatNumber = (num) => {
    if (!num) return '';

    const hasPlus = num.includes('+');
    const numStr = num.replace(/[^0-9]/g, '');
    const number = parseInt(numStr, 10);

    if (isNaN(number)) return num;

    const formatted = number.toLocaleString('en-IN');
    return hasPlus ? `${formatted}+` : formatted;
  };

  if (loading) {
    return (
      <section className="stats-section py-16 bg-purple-700">
        <div className="container mx-auto px-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-white opacity-90">Loading stats data...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="stats-section py-16 bg-purple-700">
        <div className="container mx-auto px-6 text-center">
          <p className="text-red-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-white text-purple-700 rounded hover:bg-gray-100 transition-colors"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="values-section py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="section-title text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Core Values </h2>
            <div className="title-divider w-20 h-1 bg-purple-600 mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do at Eventdia
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <div 
                key={index}
                className=""
                data-aos-delay={value.delay}
              >
                <div className="value-card rounded-lg p-6 h-full hover:shadow-lg transition-shadow duration-300 border border-gray-100">
                  <div className="value-icon  text-3xl mb-4">
                    <i className={value.icon}></i>
                  </div>
                  <h4 className="text-xl font-semibold text-gray-800 mb-3">
                    {value.title}
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="stats-section py-16 bg-purple-700">
        <div className="container mx-auto px-6">
          <div className="section-title text-center mb-12">
            {countdownData?.about_count_down_title && (
              <h2 className="text-4xl font-bold text-white mb-4">
                {countdownData.about_count_down_title}
              </h2>
            )}

            {countdownData?.about_count_down_title && (
              <div className="title-divider w-20 h-1  mx-auto mb-4"></div>
            )}

            {countdownData?.about_count_down_desc && (
              <p className="text-lg text-white opacity-90 max-w-2xl mx-auto">
                {countdownData.about_count_down_desc}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div
                key={index}
                className=""
                data-aos-delay={stat.delay}
              >
                <div className="stat-item text-center">
                  <div className="stat-numbers text-4xl md:text-5xl font-bold mb-2">
                    {formatNumber(stat.number)}
                  </div>
                  <div className="stat-text text-white opacity-90 font-medium">
                    {stat.text}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default OurValues;