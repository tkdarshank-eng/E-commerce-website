import { useState, useEffect } from "react";
import ProductCard from "../components/ProductCard";
import { Sparkles } from "lucide-react";

const Home = ({ searchKeyword }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");

  const categories = ["All", "Audio", "Wearables", "Electronics", "Accessories"];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let url = `/api/products?`;
        
        if (searchKeyword) {
          url += `keyword=${encodeURIComponent(searchKeyword)}&`;
        }
        if (selectedCategory && selectedCategory !== "All") {
          url += `category=${encodeURIComponent(selectedCategory)}&`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load products");
        }

        setProducts(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchKeyword, selectedCategory]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  // Sort products locally
  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === "price-low") {
      return a.price - b.price;
    } else if (sortBy === "price-high") {
      return b.price - a.price;
    } else if (sortBy === "rating") {
      return b.rating - a.rating;
    }
    // Recommended (default order)
    return 0;
  });

  return (
    <div className="home-container">
      {/* Premium Hero Banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <h1 className="hero-title">
            Unlock the Next Era of <span>Premium Tech</span>
          </h1>
          <p className="hero-desc">
            Explore our curated catalog of next-generation gadgets, audio devices, smart wearables, and sleek accessories designed to elevate your lifestyle.
          </p>
          <div style={{ display: "flex", gap: "12px" }}>
            <button className="btn" onClick={() => setSelectedCategory("All")}>
              Browse Store
            </button>
            <button className="btn btn-secondary" onClick={() => setSelectedCategory("Audio")}>
              Explore Audio
            </button>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            right: "5%",
            top: "50%",
            transform: "translateY(-50%)",
            opacity: 0.1,
            zIndex: 1,
          }}
        >
          <Sparkles size={250} color="var(--primary)" />
        </div>
      </div>

      {/* Category filters & Sorting controls */}
      <div className="category-container">
        <div className="category-list">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`category-btn ${selectedCategory === cat ? "active" : ""}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select className="sort-select" value={sortBy} onChange={handleSortChange}>
          <option value="recommended">Recommended</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Product Grid / Error / Loading States */}
      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : sortedProducts.length === 0 ? (
        <div className="alert alert-danger" style={{ textAlign: "center", padding: "40px" }}>
          No products found matching your criteria. Try another search or filter.
        </div>
      ) : (
        <div className="products-grid">
          {sortedProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
