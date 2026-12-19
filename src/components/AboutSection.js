import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import event1 from "../assets/images/img/Immersive event.webp";
import vendor1 from "../assets/images/img/Entertainment.webp";
import vendor2 from "../assets/images/img/singer.webp";
import vendor3 from "../assets/images/img/Video.webp";
import AppointmentModal from "./AppoinmentModal";
import collaborationIcon from "../assets/images/img/collaboration.svg";
import qualityIcon from "../assets/images/img/quality.svg";
import { getHomePageData } from "../api/api";

const AboutSection = () => {
  const animatedElementsRef = useRef([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const response = await getHomePageData();
        if (response.success && response.data) {
          setAboutData(response.data);
        } else if (response.about_title) {
          setAboutData(response);
        } else if (response.data?.about_title) {
          setAboutData(response.data);
        } else {
          console.error("Unexpected API response structure in AboutSection:", response);
        }
      } catch (error) {
        console.error("Error fetching about data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    animatedElementsRef.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      animatedElementsRef.current.forEach((el) => {
        if (el) observer.unobserve(el);
      });
    };
  }, [aboutData]);

  const addToRefs = (el) => {
    if (el && !animatedElementsRef.current.includes(el)) {
      animatedElementsRef.current.push(el);
    }
  };

  const handleOpenKnowMore = () => {
    navigate('/about-us');
  };

  const handleJoinUsClick = () => {
    navigate('/signup');
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const features = [
    {
      id: 1,
      image: collaborationIcon,
      title: aboutData?.about_first_point,
      description: aboutData?.about_first_point_desc
    },
    {
      id: 2,
      image: qualityIcon,
      title: aboutData?.about_second_point,
      description: aboutData?.about_second_point_desc
    }
  ];

  const marqueeItems = Array(6).fill("Plan, Book Celebrate");

  if (loading) {
    return (
      <section
        id="about-us"
        className="about-section pt-120 pb-90"
        style={{ backgroundColor: "var(--base-color)" }}
      >
        <div className="space">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-8 text-center">
                <div className="text-white">
                  Loading...
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section
        id="about-us"
        className="about-section pt-120 pb-90"
        style={{ backgroundColor: "var(--base-color)" }}
      >
        <div className="space">
          <div className="container">
            <div className="row justify-content-between">
              <div className="col-lg-6">
                <div
                  className="about-thumb mb-5 mb-lg-0 text-lg-end fade_left"
                  ref={addToRefs}
                >
                  <img
                    className="about-img-1"
                    src={event1}
                    alt="event"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>

              <div className="col-lg-6">
                <div className="about-content-wrap ms-xxl-4 ps-xxl-4" style={{ textAlign: "left" }}>
                  <div className="title-area">
                    <span
                      className="sub-title style2 text-white fw-normal fade_left"
                      ref={addToRefs}
                    >
                      About Us
                    </span>
                    <h2
                      className="sec-title text-white title-anim"
                      ref={addToRefs}
                    >
                      {aboutData?.about_title}
                      <span className="style-italic">
                        {aboutData?.about_title && aboutData.about_title.includes}
                      </span>
                    </h2>
                    <p
                      className="subtitle-text text-white mt-2 mb-4 fade_left"
                      ref={addToRefs}
                      style={{ fontSize: "1.2rem", fontStyle: "italic" }}
                    >
                      {aboutData?.about_subtitle}
                    </p>
                    <p
                      className="sec-text fade_left"
                      ref={addToRefs}
                    >
                      {aboutData?.about_desc}
                    </p>
                  </div>

                  {features.map(feature => (
                    <div
                      key={feature.id}
                      className="about-single-wrap fade_left"
                      ref={addToRefs}
                    >
                      <div className="icon">
                        <img
                          src={feature.image}
                          alt={`${feature.title} icon`}
                          loading="lazy"
                          decoding="async"

                        />
                      </div>
                      <div className="wrap-details">
                        <h4>{feature.title}</h4>
                        <p>{feature.description}</p>
                      </div>
                    </div>
                  ))}

                  <div
                    className="btn-wrap pt-25 fade_left"
                    ref={addToRefs}
                  >
                    <button
                      onClick={handleOpenKnowMore}
                      className="btn style4 booking-btn"
                    >
                      KNOW MORE
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container-fluid p-0">
          <div className="marquee-wrap style2">
            <div className="marquee__group" style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              whiteSpace: 'nowrap',
              flexWrap: 'nowrap'
            }}>
              {marqueeItems.map((item, index) => (
                <React.Fragment key={index}>
                  <div
                    className="m-item"
                    style={{
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      padding: '0 10px'
                    }}
                  >
                    Plan, Book & <span className="text-white">Celebrate</span>
                  </div>
                  {index < marqueeItems.length - 1 && (
                    <div
                      style={{
                        margin: '0 20px',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: 'white',
                        flexShrink: 0
                      }}></div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* <AppointmentModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      /> */}

      <section id="vendor-section" className="vendor-section py-20 bg-white ">
        <div className="container mx-auto px-6 animate-slide-up">
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col items-center md:items-start justify-center gap-6 md:gap-8">
              <h2
                className="text-3xl md:text-5xl font-semibold playfair text-left "
                ref={addToRefs}
              >
                {aboutData?.about_vendor_heading}
              </h2>
              <p
                className="md:text-left text-base md:text-xl text-gray-600 "
                ref={addToRefs}
              >
                {aboutData?.about_vendor_desc}
              </p>
              <button
                onClick={handleJoinUsClick}
                className="group flex items-center gap-2 rounded-2xl border-2 px-10 py-3 text-lg font-bold md:px-12 md:text-xl transition-all duration-300 hover:scale-105"
                style={{
                  borderColor: "var(--primary-color)",
                  color: "var(--primary-color)",
                  textDecoration: "none",
                  background: "transparent",
                  cursor: "pointer"
                }}
                ref={addToRefs}
              >
                <span>Join us</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-transform duration-500 group-hover:translate-x-1"
                >
                  <path d="m9 18 6-6-6-6"></path>
                </svg>
              </button>
            </div>

            <div className="hidden md:flex items-center justify-center py-10">
              <div className="relative h-72 w-96">
                <img
                  src={vendor1}
                  alt="DJ Services"
                  className="vendor-images main absolute w-full h-full border-4 border-white object-cover rounded-lg shadow-lg "
                  loading="lazy"
                  decoding="async"
                  ref={addToRefs}
                />
                <div className="vendor-images-top absolute -left-8 -top-8">
                  <div className="relative h-44 w-44">
                    <img
                      src={vendor2}
                      alt="Wedding Venue"
                      className="vendor-images border-4 border-white w-full h-full object-cover rounded-lg shadow-lg"
                      loading="lazy"
                      decoding="async"
                      ref={addToRefs}
                    />
                  </div>
                </div>
                <div className="vendor-images-bottom absolute -bottom-8 -right-8">
                  <div className="relative h-56 w-56">
                    <img
                      src={vendor3}
                      alt="Photography Services"
                      className="vendor-images border-4 border-white w-full h-full object-cover rounded-lg shadow-lg "
                      loading="lazy"
                      decoding="async"
                      ref={addToRefs}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutSection;