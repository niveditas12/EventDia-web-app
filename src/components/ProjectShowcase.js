import React, { useState } from "react";

const ProjectShowcase = () => {
  const [activeFilter, setActiveFilter] = useState("all");

  const projects = [
    {
      id: 1,
      title: "Enchanted Garden Wedding",
      category: "wedding",
      description: "A romantic outdoor celebration surrounded by nature's beauty",
      fullDescription: "A breathtaking garden wedding with floral installations and elegant decor",
      image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      date: "June 15, 2024",
      tag: "Wedding"
    },
    {
      id: 2,
      title: "Tech Summit 2024",
      category: "corporate",
      description: "Innovative conference experience for industry leaders",
      fullDescription: "A cutting-edge corporate event with interactive tech installations",
      image: "assets/img/tech-summit-1.jpg",
      date: "May 20, 2024",
      tag: "Corporate"
    },
    {
      id: 3,
      title: "Golden Anniversary",
      category: "social",
      description: "A memorable 50th anniversary celebration",
      fullDescription: "An elegant celebration honoring 50 years of love and commitment",
      image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      date: "April 10, 2024",
      tag: "Social"
    },
    {
      id: 4,
      title: "Modern Art Showcase",
      category: "exhibition",
      description: "Contemporary art exhibition with immersive installations",
      fullDescription: "An immersive exhibition featuring cutting-edge contemporary artists",
      image: "https://images.unsplash.com/photo-1551818255-e6e10975bc17?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      date: "March 25, 2024",
      tag: "Exhibition"
    },
    {
      id: 5,
      title: "Seaside Elegance",
      category: "wedding",
      description: "Romantic beach wedding with ocean views",
      fullDescription: "A breathtaking beach wedding with sunset ceremony and oceanfront reception",
      image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      date: "February 14, 2024",
      tag: "Wedding"
    },
    {
      id: 6,
      title: "Product Launch Gala",
      category: "corporate",
      description: "Exclusive launch event for innovative tech product",
      fullDescription: "A high-energy launch event with interactive displays and celebrity appearances",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      date: "January 30, 2024",
      tag: "Corporate"
    }
  ];

  const filters = [
    { key: "all", label: "All Projects" },
    { key: "wedding", label: "Weddings" },
    { key: "corporate", label: "Corporate" },
    { key: "social", label: "Social" },
    { key: "exhibition", label: "Exhibitions" }
  ];

  const filteredProjects = activeFilter === "all"
    ? projects
    : projects.filter(project => project.category === activeFilter);

  const handleFilterClick = (filter) => {
    setActiveFilter(filter);
  };

  return (
    <>
      <section id="projects" className="py-20 bg-white">
        <div className="container mx-auto px-6 text-left">
          <div className="text-center mb-16 ">
            <h2 className="text-4xl md:text-5xl font-light mb-4 playfair">Project Showcase</h2>
            <div className="w-24 h-1 mx-auto mb-6" style={{ backgroundColor: "var(--accent-color-1)" }}></div>
            <p className="max-w-2xl mx-auto text-gray-600">
              Explore our portfolio of exceptional events that showcase our creativity and attention to detail
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-1 sm:gap-2 mb-8 sm:mb-12">
            {filters.map((filter) => (
              <button
                key={filter.key}
                className={`filter-btn px-4 py-2.5 sm:px-6 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${activeFilter === filter.key ? "active" : ""
                  }`}
                onClick={() => handleFilterClick(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="project-card relative  rounded-xl shadow-sm group"
                data-category={project.category}
              >
                <div className="relative h-64 ">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                  <div className="absolute top-4 right-4">
                    <span className="bg-white/90 text-gray-800 text-xs font-semibold px-3 py-1 rounded-full">
                      {project.tag}
                    </span>
                  </div>
                </div>

                <div className="p-6 bg-white">
                  <h3 className="text-xl font-bold mb-2">{project.title}</h3>
                  <p className="text-gray-600 mb-4">{project.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-500">
                      <i className="far fa-calendar-alt mr-2"></i>
                      <span>{project.date}</span>
                    </div>
                    <a href="#" className="text-blue-600 hover:text-blue-800 font-medium flex items-center">
                      View Project <i className="fas fa-arrow-right ml-2 text-sm"></i>
                    </a>
                  </div>
                </div>

                <div className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="text-center text-white p-6">
                    <h3 className="text-2xl font-bold mb-4">{project.title}</h3>
                    <p className="mb-6 max-w-md">{project.fullDescription}</p>
                    <a
                      href="#"
                      className="inline-block px-6 py-3 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                    >
                      View Details
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <a
              href="#"
              className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm"
            >
              View All Projects
            </a>
          </div>
        </div>
      </section>

      <section className="next-page v-dark section-padding">
        <div className="container">
          <div className="tob-box d-flex justify-content-between align-items-end border-bottom pb-50 mb-50">
            <h2 className="title text-upper" style={{ textAlign: "left" }}>
              time to <br /> plan your event!
            </h2>

            <div className="dsn-btn dsn-btn-shape d-flex">
              <a className="button background-main v-light effect-ajax" href="#contact">
                <span
                  className="title-btn p-relative z-index-1 heading-color"
                  data-animate-text="Let's talk!"
                >
                  <span>Let's talk!</span>
                </span>
              </a>

              <span className="icon background-main v-light">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
                  <path d="M328 96h24v288h-48V177.9L81 401l-17 17-33.9-34 17-17 223-223H64V96h264z"></path>
                </svg>
              </span>
            </div>
          </div>
        </div>

        <div className="container dsn-container dsn-right-container over-hidden">
          <div className="bottom-box">
            <div className="d-flex custom-width">
              <div className="text">
                <h4 className="title-block mb-15">
                  IS YOUR EVENT READY <br /> TO BE MEMORABLE?
                </h4>
                <p>
                  DON'T HESITATE. CONNECT WITH US TO CREATE EXTRAORDINARY EXPERIENCES
                  FOR YOUR NEXT EVENT
                </p>
              </div>

              <div className="p-relative dsn-marquee over-hidden">
                <div className="js-marquee-wrapper">
                  {[...Array(8)].map((_, index) => (
                    <div className="js-marquee" key={index}>
                      <h2 className="dsn-text-marquee d-flex title-lg">EVENTDIA</h2>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ProjectShowcase;