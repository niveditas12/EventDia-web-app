import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import '../components/BlogDetails.css';
import { getBlogBySlug, subscribeNewsletter, getAllBlogs } from "../api/api";

const BlogDetails = () => {
    const { slug } = useParams();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [popularBlogs, setPopularBlogs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [relatedBlogs, setRelatedBlogs] = useState([]);
    const [filteredByCategory, setFilteredByCategory] = useState(false);

    // Newsletter state
    const [email, setEmail] = useState("");
    const [subscriptionLoading, setSubscriptionLoading] = useState(false);

    const navigate = useNavigate();

    const handleNewsletterSubmit = async (event) => {
        event.preventDefault();
        setSubscriptionLoading(true);

        try {
            const response = await subscribeNewsletter(email);
            if (response.success) {
                alert(response.message || "Successfully subscribed to newsletter!");
                setEmail(""); // Clear email on success
            } else {
                alert(response.message || "Failed to subscribe. Please try again.");
            }
        } catch (error) {
            console.error("Subscription error:", error);
            const errorMessage = error.response?.data?.message || "Failed to subscribe. Please try again later.";
            alert(errorMessage);
        } finally {
            setSubscriptionLoading(false);
        }
    };

    const handleNavigateToContact = () => {
        navigate('/contact-us');
    };

    const handleCategoryClick = async (categoryId) => {
        try {
            setLoading(true);
            // Fetch blogs filtered by category_id
            const response = await getAllBlogs({ 
                category_id: categoryId 
            });

            if (response.success) {
                // Navigate to blog page with filtered results
                navigate('/blog', { 
                    state: { 
                        selectedCategory: categoryId,
                        filteredBlogs: response.data.items 
                    } 
                });
            }
        } catch (err) {
            console.error("Error fetching blogs by category:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleBlogClick = (blogSlug) => {
        navigate(`/blog/${blogSlug}`);
    };

    useEffect(() => {
        const fetchBlogData = async () => {
            try {
                setLoading(true);
                const response = await getBlogBySlug(slug);

                if (response.success) {
                    const data = response.data;
                    setBlog(data.blog_details);
                    setPopularBlogs(data.popular_list || []);
                    setCategories(data.categories_with_count || []);

                    // Get related blogs (all blogs except current one)
                    const allBlogs = data.blog_list || [];
                    const currentBlogId = data.blog_details.id;
                    const related = allBlogs.filter(blog => blog.id !== currentBlogId);
                    setRelatedBlogs(related);
                } else {
                    throw new Error(response.message || 'Failed to fetch blog');
                }
            } catch (err) {
                console.error('Error fetching blog:', err);
                setError(err.response?.data?.message || 'Blog not found or failed to load');
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchBlogData();
        }
    }, [slug]);

    // Format date function
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    // Get category name from category_id
    const getCategoryName = (categoryId) => {
        const category = categories.find(cat => cat.id === categoryId);
        return category ? category.title : 'Event Planning';
    };

    // Calculate reading time
    const calculateReadingTime = (content) => {
        if (!content) return '5 min read';
        const wordsPerMinute = 200;
        const textContent = content.replace(/<[^>]*>/g, ''); // Remove HTML tags
        const wordCount = textContent.split(/\s+/).length;
        const readingTime = Math.ceil(wordCount / wordsPerMinute);
        return `${readingTime} min read`;
    };

    // Get category color
    const getCategoryColor = (categoryId) => {
        const colors = {
            5: '#ff6b6b', // Entertainment
            9: '#4ecdc4', // Venues
            0: '#95e1d3', // Default
        };
        return colors[categoryId] || colors[0];
    };

    // Map popular posts for sidebar
    const popularPosts = popularBlogs.map(blog => ({
        id: blog.id,
        title: blog.title,
        image: blog.image,
        date: formatDate(blog.createdAt),
        slug: blog.slug
    }));

    // Map related blogs for related section
    const mappedRelatedBlogs = relatedBlogs.map(blog => ({
        id: blog.id,
        title: blog.title,
        excerpt: blog.short_description,
        image: blog.image,
        date: formatDate(blog.createdAt),
        readingTime: calculateReadingTime(blog.description),
        category: getCategoryName(blog.category_id),
        categoryColor: getCategoryColor(blog.category_id),
        slug: blog.slug
    }));

    if (loading) {
        return (
            <div className="loading-container">
                <div className="container">
                    <div className="loading-content">
                        <div className="loading-spinner"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <div className="container">
                    <div className="error-content">
                        <i className="fas fa-exclamation-triangle error-icon"></i>
                        <h2>Blog Not Found</h2>
                        <p>{error}</p>
                        <a href="/blog" className="btn btn-primary">Back to Blog</a>
                    </div>
                </div>
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="error-container">
                <div className="container">
                    <div className="error-content">
                        <h2>Blog Not Found</h2>
                        <p>The blog post you're looking for doesn't exist.</p>
                        <a href="/blog" className="btn btn-primary">Back to Blog</a>
                    </div>
                </div>
            </div>
        );
    }

    const categoryName = getCategoryName(blog.category_id);
    const readingTime = calculateReadingTime(blog.description);
    const categoryColor = getCategoryColor(blog.category_id);

    return (
        <div>
            <section className="blog-detail-hero">
                <div className="container">
                    <div className="hero-content">
                        <h1 className="blog-title">{blog.title}</h1>
                        <div className="blog-meta">
                            <span><i className="far fa-user"></i> Eventdia Team</span>
                            <span><i className="far fa-calendar"></i> {formatDate(blog.createdAt)}</span>
                            <span><i className="far fa-clock"></i> {readingTime}</span>
                        </div>
                        <div className="author-info">
                            <div className="author-avatar">
                                <img src="https://randomuser.me/api/portraits/women/32.jpg" alt="Eventdia Team" loading="lazy"
                                    decoding="async" />
                            </div>
                            <div className="author-details">
                                <h4>Eventdia Team</h4>
                                <p>Professional Event Planners & Consultants</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="blog-detail-content" style={{ backgroundColor: "#fefefe", textAlign: "left" }}>
                <div className="container">
                    <div className="blog-layout">
                        <div className="blog-main">
                            {/* Featured Image */}
                            <div className="featured-image">
                                <img
                                    src={blog.banner_image || blog.image || "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"}
                                    alt={blog.title}
                                    onError={(e) => {
                                        e.target.src = "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80";
                                    }}
                                />
                            </div>

                            {/* Blog Body */}
                            <div className="blog-body">
                                {blog.description ? (
                                    <div dangerouslySetInnerHTML={{ __html: blog.description }} />
                                ) : (
                                    <p>{blog.short_description}</p>
                                )}
                            </div>

                            {/* Social Share */}
                            <div className="social-share">
                                <span className="share-label">Share this article:</span>
                                <div className="share-buttons">
                                    <a href="#" className="share-button facebook">
                                        <i className="fab fa-facebook-f"></i>
                                    </a>
                                    <a href="#" className="share-button twitter">
                                        <i className="fab fa-twitter"></i>
                                    </a>
                                    <a href="#" className="share-button linkedin">
                                        <i className="fab fa-linkedin-in"></i>
                                    </a>
                                    <a href="#" className="share-button pinterest">
                                        <i className="fab fa-pinterest-p"></i>
                                    </a>
                                </div>
                            </div>

                            {/* Related Posts */}
                            {mappedRelatedBlogs.length > 0 && (
                                <div className="related-posts">
                                    <h2 className="section-title">You Might Also Like</h2>
                                    <div className="related-grid">
                                        {mappedRelatedBlogs.map(relatedBlog => (
                                            <article key={relatedBlog.id} className="related-card">
                                                <div className="related-image">
                                                    <img
                                                        src={relatedBlog.image}
                                                        alt={relatedBlog.title}
                                                        onError={(e) => {
                                                            e.target.src = "https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80";
                                                        }}
                                                    />
                                                    <span
                                                        className="related-category"
                                                        style={{ backgroundColor: relatedBlog.categoryColor }}
                                                    >
                                                        {relatedBlog.category}
                                                    </span>
                                                </div>
                                                <div className="related-content">
                                                    <h3 className="related-title">
                                                        <a 
                                                            href={`/blog/${relatedBlog.slug}`}
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleBlogClick(relatedBlog.slug);
                                                            }}
                                                            style={{ cursor: 'pointer' }}
                                                        >
                                                            {relatedBlog.title}
                                                        </a>
                                                    </h3>
                                                    <p className="related-excerpt">{relatedBlog.excerpt}</p>
                                                    <div className="related-meta">
                                                        <span><i className="far fa-calendar"></i> {relatedBlog.date}</span>
                                                        <span><i className="far fa-clock"></i> {relatedBlog.readingTime}</span>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <aside className="sidebar-blog">
                            {/* Categories Widget */}
                            {categories.length > 0 && (
                                <div className="sidebar-widget">
                                    <h3 className="widget-title">Categories</h3>
                                    <ul className="categories-list">
                                        {categories.map(category => (
                                            <li key={category.id}>
                                                <a
                                                    href="#"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handleCategoryClick(category.id);
                                                    }}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    {category.title}
                                                </a>
                                                <span className="category-count">{category.count}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Popular Posts Widget */}
                            {popularPosts.length > 0 && (
                                <div className="sidebar-widget">
                                    <h3 className="widget-title">Popular Posts</h3>
                                    <ul className="popular-posts">
                                        {popularPosts.map(post => (
                                            <li key={post.id} className="popular-post">
                                                <div className="popular-post-image">
                                                    <img
                                                        src={post.image}
                                                        alt={post.title}
                                                        onError={(e) => {
                                                            e.target.src = "https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80";
                                                        }}
                                                    />
                                                </div>
                                                <div className="popular-post-content">
                                                    <h4>
                                                        <a
                                                            href={`/blog/${post.slug}`}
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleBlogClick(post.slug);
                                                            }}
                                                            style={{ cursor: 'pointer' }}
                                                        >
                                                            {post.title}
                                                        </a>
                                                    </h4>
                                                    <div className="post-meta">
                                                        <span><i className="far fa-calendar"></i> {post.date}</span>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Newsletter Widget */}
                            <div className="sidebar-widget">
                                <h3 className="widget-title">Newsletter</h3>
                                <p>Subscribe to our newsletter for the latest event planning tips and trends.</p>
                                <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                                    <input
                                        type="email"
                                        className="newsletter-input"
                                        placeholder="Your email address"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={subscriptionLoading}
                                    />
                                    <button
                                        type="submit"
                                        className="newsletter-button"
                                        disabled={subscriptionLoading}
                                    >
                                        {subscriptionLoading ? (
                                            <i className="fas fa-spinner fa-spin"></i>
                                        ) : (
                                            'Subscribe'
                                        )}
                                    </button>
                                </form>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="container">
                    <h2 className="cta-title">Ready to Plan Your Dream Event?</h2>
                    <p className="cta-text">Let our team of professional event planners help you create the perfect celebration that reflects your unique vision.</p>
                    <div style={{ marginTop: '20px' }}>
                        <button
                            onClick={handleNavigateToContact}
                            className="btn btn-accent"
                            style={{ marginRight: '10px' }}
                        >
                            Get In Touch
                        </button>
                        <a
                            href="/vendor-marketplace"
                            className="btn btn-outline"
                            style={{
                                background: 'rgba(255,255,255,0.1)',
                                color: 'white',
                                borderColor: 'white'
                            }}
                        >
                            Browse Vendors
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default BlogDetails;