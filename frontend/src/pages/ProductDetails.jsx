import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { StarRating } from "../components/ProductCard";
import { ArrowLeft, ShoppingCart, Star, MessageSquare } from "lucide-react";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load product details");
      }

      setProduct(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const handleQtyChange = (direction) => {
    if (direction === "inc") {
      setQty((prev) => Math.min(prev + 1, product.countInStock));
    } else {
      setQty((prev) => Math.max(prev - 1, 1));
    }
  };

  const handleAddToCartClick = () => {
    addToCart(product, qty);
    navigate("/cart");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment) {
      setReviewError("Please write a comment for your review");
      return;
    }

    try {
      setReviewLoading(true);
      setReviewError("");
      setReviewSuccess("");

      const response = await fetch(`/api/products/${id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ rating, comment }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit review");
      }

      setReviewSuccess("Review submitted successfully!");
      setComment("");
      setRating(5);
      
      // Reload product details to show new review
      fetchProductDetails();
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="main-container">
        <div className="alert alert-danger">{error}</div>
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="product-details-page">
      <Link to="/" className="btn btn-secondary" style={{ marginBottom: "24px" }}>
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="details-container">
        <div className="details-gallery">
          <div className="details-img-card">
            <img src={product.image} alt={product.name} />
          </div>
        </div>

        <div className="details-info">
          <span className="details-category">{product.category}</span>
          <h1 className="details-title">{product.name}</h1>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <StarRating rating={product.rating} />
            <span className="rating-text">
              ({product.numReviews} review{product.numReviews !== 1 && "s"})
            </span>
          </div>

          <div className="details-price">Rs. {product.price.toFixed(2)}</div>

          <div>
            <span
              className={`details-status ${
                product.countInStock > 0 ? "in-stock" : "out-of-stock"
              }`}
            >
              {product.countInStock > 0 ? "In Stock" : "Out of Stock"}
            </span>
            {product.countInStock > 0 && (
              <span className="rating-text" style={{ marginLeft: "12px" }}>
                {product.countInStock} items remaining
              </span>
            )}
          </div>

          <p className="details-desc">{product.description}</p>

          {product.countInStock > 0 && (
            <div className="details-actions">
              <div className="qty-select">
                <button
                  onClick={() => handleQtyChange("dec")}
                  className="qty-btn"
                  disabled={qty <= 1}
                >
                  -
                </button>
                <span className="qty-val">{qty}</span>
                <button
                  onClick={() => handleQtyChange("inc")}
                  className="qty-btn"
                  disabled={qty >= product.countInStock}
                >
                  +
                </button>
              </div>

              <button onClick={handleAddToCartClick} className="btn">
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews and Ratings Section */}
      <div className="reviews-section">
        <div className="review-list">
          <h2>Customer Reviews</h2>
          {product.reviews.length === 0 ? (
            <div
              className="alert"
              style={{
                backgroundColor: "var(--bg-card)",
                border: "1px dashed var(--border)",
                color: "var(--text-muted)",
              }}
            >
              No reviews yet. Be the first to share your thoughts!
            </div>
          ) : (
            product.reviews.map((rev) => (
              <div key={rev._id} className="review-card">
                <div className="review-header">
                  <span className="review-user">{rev.name}</span>
                  <span className="review-date">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ marginBottom: "8px" }}>
                  <StarRating rating={rev.rating} />
                </div>
                <p className="review-comment">{rev.comment}</p>
              </div>
            ))
          )}
        </div>

        <div className="review-form-card">
          <h2>Write a Review</h2>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="form-card-auth">
              {reviewError && <div className="alert alert-danger">{reviewError}</div>}
              {reviewSuccess && <div className="alert alert-success">{reviewSuccess}</div>}

              <div className="form-group">
                <label htmlFor="rating-select">Rating</label>
                <select
                  id="rating-select"
                  className="form-control"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Good</option>
                  <option value="3">3 - Average</option>
                  <option value="2">2 - Fair</option>
                  <option value="1">1 - Poor</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="comment-textarea">Comment</label>
                <textarea
                  id="comment-textarea"
                  rows="4"
                  className="form-control"
                  placeholder="Share your experience with this tech..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                ></textarea>
              </div>

              <button type="submit" className="btn" disabled={reviewLoading}>
                <MessageSquare size={16} /> {reviewLoading ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          ) : (
            <div
              className="alert"
              style={{
                backgroundColor: "var(--bg-card)",
                border: "1px solid var(--border)",
                color: "var(--text-muted)",
              }}
            >
              Please{" "}
              <Link to={`/login?redirect=product/${id}`} style={{ fontWeight: "600" }}>
                Sign In
              </Link>{" "}
              to leave a product review.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
