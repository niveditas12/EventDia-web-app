import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBlogs } from "../api/api";

const BlogSection = () => {
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const categoryColors = {
    "Sustainability": "bg-yellow-600",
    "Entertainment": "bg-red-600",
    "Venues": "bg-indigo-600",
    "default": "bg-blue-600"
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getCategoryFromTitle = (title) => {
    if (title.includes('Eco-Friendly') || title.includes('Sustainability')) {
      return 'Sustainability';
    } else if (title.includes('Entertainment')) {
      return 'Entertainment';
    } else if (title.includes('Venue')) {
      return 'Venues';
    }
    return 'Event Planning';
  };

  const handleBlogClick = (slug) => {
    navigate(`/blog/${slug}`);
  };

  const handleViewAllBlogs = () => {
    navigate('/blog');
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const response = await getAllBlogs();

        if (response.success && response.data && response.data.items) {
          // Transform API data to match component structure
          const transformedBlogs = response.data.items.map(blog => {
            const category = getCategoryFromTitle(blog.title);
            return {
              id: blog.id,
              title: blog.title,
              excerpt: blog.short_description,
              image: blog.image,
              category: category,
              categoryColor: categoryColors[category] || categoryColors.default,
              date: formatDate(blog.createdAt),
              author: "Eventdia Team", // Default author since API doesn't provide
              slug: blog.slug,
              description: blog.description,
              bannerImage: blog.banner_image
            };
          });
          setBlogPosts(transformedBlogs.slice(0, 3));
        } else {
          throw new Error('Failed to fetch blogs');
        }
      } catch (err) {
        console.error('Error fetching blogs:', err);
        setError('Failed to load blog posts. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <section id="blogs" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6 text-left">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-light mb-4 playfair">Latest Blog Posts</h2>
            <div className="w-24 h-1 mx-auto" style={{ backgroundColor: "var(--accent-color-1)" }}></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white rounded-lg overflow-hidden shadow-md animate-pulse">
                <div className="bg-gray-300 h-48 w-full"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                  <div className="h-6 bg-gray-300 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="blogs" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6 text-center">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-light mb-4 playfair">Latest Blog Posts</h2>
            <div className="w-24 h-1 mx-auto" style={{ backgroundColor: "var(--accent-color-1)" }}></div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-2xl mx-auto">
            <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
            <h3 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Blog Posts</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="blogs" className="py-20 bg-gray-50">
      <div className="container mx-auto px-6 text-left">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-light mb-4 playfair">Latest Blog Posts</h2>
          <div className="w-24 h-1 mx-auto" style={{ backgroundColor: "var(--accent-color-1)" }}></div>
          <p className="mt-6 max-w-2xl mx-auto text-gray-600">
            Stay updated with the latest trends, tips, and insights in event management
          </p>
        </div>

        {/* Blog Posts Grid */}
        {blogPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post) => (
              <article
                key={post.id}
                className="blog-card bg-white rounded-lg overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer"
                onClick={() => handleBlogClick(post.slug)}
              >
                <div className="relative">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80";
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className={`${post.categoryColor} text-white text-xs font-semibold px-2.5 py-0.5 rounded`}>
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center text-gray-500 text-sm mb-3">
                    <span>{post.date}</span>
                    <span className="mx-2">•</span>
                    <span>By {post.author}</span>
                  </div>

                  <h3 className="text-xl font-semibold mb-3 hover:text-blue-600 transition-colors">{post.title}</h3>
                  <p className="text-gray-600 mb-4">{post.excerpt}</p>

                  <div className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium">
                    Read more <i className="fas fa-arrow-right ml-2"></i>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <i className="fas fa-newspaper text-gray-400 text-6xl mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Blog Posts Available</h3>
            <p className="text-gray-500">Check back later for new blog posts.</p>
          </div>
        )}

        {/* View All Button */}
        {blogPosts.length > 0 && (
          <div className="text-center mt-12">
            <button
              onClick={handleViewAllBlogs}
              className="inline-block px-8 py-3 border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white transition-all duration-300 uppercase tracking-wider text-sm cursor-pointer"
            >
              View All Blog Posts
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default BlogSection;