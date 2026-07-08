import { Link } from "react-router-dom";
import { Star, StarHalf, ShoppingCart, Heart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const StarRating = ({ rating }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 !== 0;

  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      stars.push(<Star key={i} size={14} fill="#fbbf24" stroke="#fbbf24" />);
    } else if (i === fullStars + 1 && hasHalf) {
      stars.push(<StarHalf key={i} size={14} fill="#fbbf24" stroke="#fbbf24" />);
    } else {
      stars.push(<Star key={i} size={14} stroke="#fbbf24" />);
    }
  }
  return <div className="rating-stars">{stars}</div>;
};

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const isWishlisted = isInWishlist(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product, 1);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    if (isWishlisted) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="product-img-wrapper">
        <img src={product.image} alt={product.name} className="product-img" />
        
        {/* Heart Wishlist Toggle Button */}
        <button
          onClick={handleWishlistToggle}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            zIndex: 10,
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "var(--shadow)",
            transition: "transform 0.2s",
            color: isWishlisted ? "var(--error)" : "var(--text-muted)",
          }}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart size={16} fill={isWishlisted ? "var(--error)" : "none"} />
        </button>

        {product.countInStock === 0 && (
          <div className="product-badge" style={{ backgroundColor: "var(--error)" }}>
            Sold Out
          </div>
        )}
      </div>
      <div className="product-info">
        <span className="product-cat">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        
        <div className="product-meta">
          <StarRating rating={product.rating} />
          <span className="rating-text">({product.numReviews})</span>
        </div>

        <div className="product-footer">
          <span className="product-price">Rs. {product.price.toFixed(2)}</span>
          {product.countInStock > 0 && (
            <button
              onClick={handleAddToCart}
              className="btn-icon"
              title="Add to Cart"
              aria-label="Add to Cart"
            >
              <ShoppingCart size={18} />
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
export { StarRating };
