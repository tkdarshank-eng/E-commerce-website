import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
import { Heart, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const Wishlist = () => {
  const { wishlistItems } = useWishlist();

  return (
    <div className="wishlist-page">
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
        <Heart size={28} fill="var(--primary)" stroke="var(--primary)" />
        <h1>My Wishlist</h1>
      </div>

      {wishlistItems.length === 0 ? (
        <div
          className="alert"
          style={{
            backgroundColor: "var(--bg-card)",
            border: "1px dashed var(--border)",
            padding: "48px",
            textAlign: "center",
          }}
        >
          <Heart size={48} style={{ color: "var(--text-muted)", marginBottom: "16px" }} />
          <h2 style={{ marginBottom: "8px" }}>Your Wishlist is Empty</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
            Save your favorite tech products to view them here later.
          </p>
          <Link to="/" className="btn">
            <ArrowLeft size={16} /> Explore Products
          </Link>
        </div>
      ) : (
        <div className="products-grid">
          {wishlistItems.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
