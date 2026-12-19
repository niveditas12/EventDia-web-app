import React, { useState, useEffect } from "react";
import '../../containers/Blog/Blog.css';
import { getAllBlogs, subscribeNewsletter } from "../../api/api";
import { getToken } from "../../utils/auth";
import { useNavigate } from "react-router-dom";

const Blog = () => {
    const [blogs, setBlogs] = useState([]);
    const [popularBlogs, setPopularBlogs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [homeBlogTitle, setHomeBlogTitle] = useState("Latest Blog Posts");
    const [homeBlogDesc, setHomeBlogDesc] = useState("Stay updated with the latest trends, tips, and insights in event management");
    
    const token = getToken();
    const navigate = useNavigate();

    useEffect(() => {
        // Always fetch all blogs initially
        fetchAllBlogs();
    }, []);

    const fetchAllBlogs = async () => {
        try {
            setLoading(true);
            // Fetch all blogs without any category filter
            const response = await getAllBlogs({});

            if (response.success) {
                setBlogs(response.data.items || []);
                setPopularBlogs(response.popular_list || []);
                setCategories(response.categories_with_count || []);
                setHomeBlogTitle(response.home_blog_title || "Latest Blog Posts");
                setHomeBlogDesc(response.home_blog_desc || "Stay updated with the latest trends, tips, and insights in event management");
            } else {
                throw new Error(response.message || 'Failed to fetch blogs');
            }
        } catch (err) {
            console.error("Error fetching blogs:", err);
            setError(err.message || 'Failed to load blogs');
        } finally {
            setLoading(false);
        }
    };

    const fetchBlogsByCategory = async (categoryId) => {
        try {
            setLoading(true);
            // Fetch blogs filtered by category_id
            const response = await getAllBlogs({ 
                category_id: categoryId 
            });

            if (response.success) {
                setBlogs(response.data.items || []);
                setPopularBlogs(response.popular_list || []);
                setCategories(response.categories_with_count || []);
                setHomeBlogTitle(response.home_blog_title || "Latest Blog Posts");
                setHomeBlogDesc(response.home_blog_desc || "Stay updated with the latest trends, tips, and insights in event management");
            } else {
                throw new Error(response.message || 'Failed to fetch blogs');
            }
        } catch (err) {
            console.error("Error fetching blogs by category:", err);
            setError(err.message || 'Failed to load blogs');
        } finally {
            setLoading(false);
        }
    };

    const handleBlogClick = (slug) => {
        navigate(`/blog/${slug}`);
    };

    const handleCategoryClick = (categoryId) => {
        // Only filter blogs by category without changing route
        if (selectedCategoryId === categoryId.toString()) {
            // If clicking the same category, clear the filter
            handleClearCategoryFilter();
        } else {
            // Set selected category and fetch blogs for that category
            setSelectedCategoryId(categoryId.toString());
            fetchBlogsByCategory(categoryId);
        }
    };

    const handleClearCategoryFilter = () => {
        // Clear category filter and fetch all blogs
        setSelectedCategoryId(null);
        fetchAllBlogs();
    };

    const handleTagClick = (slug) => {
        navigate(`/vendor-marketplace/${slug}`);
    };

    const handleNewsletterSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = formData.get('email');

        try {
            const response = await subscribeNewsletter(email);
            if (response.success) {
                alert(response.message);
            } else {
                alert(response.message);
            }
            e.target.reset();
        } catch (error) {
            console.error("Subscription error:", error);
            const errorMessage = error.response?.data?.message || "Failed to subscribe. Please try again later.";
            alert(errorMessage);
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Get category name by ID
    const getCategoryName = (categoryId) => {
        const category = categories.find(cat => cat.id === categoryId);
        return category ? category.title : 'Uncategorized';
    };

    // Filter blogs based on search query (client-side filtering)
    const filteredBlogs = blogs.filter(blog => {
        if (!searchQuery.trim()) return true;

        const searchLower = searchQuery.toLowerCase().trim();
        const titleMatch = blog.title?.toLowerCase().includes(searchLower) || false;
        const descriptionMatch = blog.short_description?.toLowerCase().includes(searchLower) || false;
        const contentMatch = blog.description?.toLowerCase().includes(searchLower) || false;
        const categoryMatch = getCategoryName(blog.category_id)?.toLowerCase().includes(searchLower) || false;

        return titleMatch || descriptionMatch || contentMatch || categoryMatch;
    });

    // Get selected category name
    const getSelectedCategoryName = () => {
        if (!selectedCategoryId) return '';
        const category = categories.find(cat => cat.id === parseInt(selectedCategoryId));
        return category ? category.title : 'Selected Category';
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading blogs...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <h2>Error Loading Blogs</h2>
                <p>{error}</p>
                <button onClick={selectedCategoryId ? () => fetchBlogsByCategory(selectedCategoryId) : fetchAllBlogs} className="retry-button">
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div>
            <section className="blog-hero">
                <div className="container">
                    <div className="hero-content">
                        <h1 className="hero-title">Eventdia Blog</h1>
                        <p className="hero-subtitle">
                            Explore professional event planning tips, emerging trends, actionable guides that save time, vendor insights, and unique ideas to inspire your next memorial event.
                        </p>
                        
                        {/* Show active category filter */}
                        {selectedCategoryId && (
                            <div className="active-filter">
                                <span>
                                    <strong>Filtering by category:</strong> {getSelectedCategoryName()}
                                </span>
                                <button 
                                    onClick={handleClearCategoryFilter}
                                    className="clear-filter"
                                >
                                    Clear Filter ✕
                                </button>
                            </div>
                        )}

                        <form className="search-container" onSubmit={(e) => e.preventDefault()}>
                            <input
                                type="text"
                                className="search-input"
                                placeholder="Search blogs by title, description, or category..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    className="search-clear"
                                    onClick={() => setSearchQuery('')}
                                    style={{
                                        position: 'absolute',
                                        right: '15px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: '#999',
                                        fontSize: '18px'
                                    }}
                                >
                                    ✕
                                </button>
                            )}
                        </form>
                    </div>
                </div>
            </section>

            <section className="blog-content">
                <div className="container" style={{ textAlign: "left" }}>
                    <h2 className="section-title" style={{ textAlign: 'center' }}>
                        {selectedCategoryId ? 
                            `${getSelectedCategoryName()} Articles` : 
                            homeBlogTitle}
                    </h2>
                    <p className="section-intro">
                        {selectedCategoryId ? 
                            `Browse all articles in the ${getSelectedCategoryName()} category` :
                            homeBlogDesc}
                    </p>

                    <div className="blog-layout">
                        <div className="blog-main">
                            {filteredBlogs.length > 0 && (
                                <article
                                    className="featured-post"
                                    onClick={() => handleBlogClick(filteredBlogs[0].slug)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div className="featured-image">
                                        <img
                                            src={filteredBlogs[0].banner_image || filteredBlogs[0].image}
                                            alt={filteredBlogs[0].title}
                                            onError={(e) => {
                                                e.target.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
                                            }}
                                        />
                                        <div className="featured-overlay">
                                            <span className="featured-category">
                                                {getCategoryName(filteredBlogs[0].category_id)}
                                            </span>
                                            <h2 className="featured-title">{filteredBlogs[0].title}</h2>
                                            <div className="post-meta">
                                                <span><i className="far fa-clock"></i> 5 min read</span>
                                                <span><i className="far fa-calendar"></i> {formatDate(filteredBlogs[0].createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            )}

                            <div className="blog-grid">
                                {filteredBlogs.slice(1).map((blog) => (
                                    <article
                                        key={blog.id}
                                        className="blog-card"
                                        onClick={() => handleBlogClick(blog.slug)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="blog-image">
                                            <img
                                                src={blog.image}
                                                alt={blog.title}
                                                onError={(e) => {
                                                    e.target.src = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
                                                }}
                                            />
                                            <span className="blog-category">
                                                {getCategoryName(blog.category_id)}
                                            </span>
                                        </div>
                                        <div className="blog-content-card">
                                            <h3 className="blog-title">{blog.title}</h3>
                                            <p className="blog-excerpt">{blog.short_description}</p>
                                            <div className="blog-meta">
                                                <span><i className="far fa-calendar"></i> {formatDate(blog.createdAt)}</span>
                                                <span><i className="far fa-clock"></i> 5 min read</span>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>

                            {filteredBlogs.length === 0 && (
                                <div className="no-results">
                                    <i className="fas fa-search"></i>
                                    <h3>No articles found</h3>
                                    <p>
                                        {searchQuery ? 
                                            "Try adjusting your search terms" : 
                                            selectedCategoryId ? 
                                                `No articles available in ${getSelectedCategoryName()} category yet` :
                                                "No articles available yet"}
                                    </p>
                                    {(searchQuery || selectedCategoryId) && (
                                        <button 
                                            onClick={() => {
                                                setSearchQuery('');
                                                if (selectedCategoryId) {
                                                    handleClearCategoryFilter();
                                                }
                                            }}
                                            className="clear-filters-btn"
                                        >
                                            Clear all filters
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        <aside className="sidebars">
                            <div className="sidebar-widgets">
                                <h3 className="widget-title">Categories</h3>
                                <ul className="categories-list">
                                    {categories.map((category) => (
                                        <li key={category.id}>
                                            <a
                                                href="#"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleCategoryClick(category.id);
                                                }}
                                                className={selectedCategoryId === category.id.toString() ? 'active' : ''}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {category.title}
                                            </a>
                                            <span className="category-count">{category.count}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="sidebar-widget">
                                <h3 className="widget-title">Popular Posts</h3>
                                <ul className="popular-posts">
                                    {popularBlogs.map((blog) => (
                                        <li
                                            key={blog.id}
                                            className="popular-post"
                                            onClick={() => handleBlogClick(blog.slug)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className="popular-post-image">
                                                <img
                                                    src={blog.image}
                                                    alt={blog.title}
                                                    onError={(e) => {
                                                        e.target.src = 'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80';
                                                    }}
                                                />
                                            </div>
                                            <div className="popular-post-content">
                                                <h4>{blog.title}</h4>
                                                <div className="post-meta">
                                                    <span><i className="far fa-calendar"></i> {formatDate(blog.createdAt)}</span>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="sidebar-widget">
                                <h3 className="widget-title">Tags</h3>
                                <div className="tags-container">
                                    {categories.map((category) => (
                                        <a
                                            key={category.id}
                                            href="#"
                                            className={`tag ${selectedCategoryId === category.id.toString() ? 'active' : ''}`}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleCategoryClick(category.id);
                                            }}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {category.title}
                                        </a>
                                    ))}
                                </div>
                            </div>

                            <div className="sidebar-widget">
                                <h3 className="widget-title">Newsletter</h3>
                                <p>Subscribe to our newsletter for the latest event planning tips and trends.</p>
                                <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                                    <input
                                        type="email"
                                        name="email"
                                        className="newsletter-input"
                                        placeholder="Your email address"
                                        required
                                    />
                                    <button type="submit" className="newsletter-button">
                                        Subscribe
                                    </button>
                                </form>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Blog;