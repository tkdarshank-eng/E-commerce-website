import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { ShoppingBag, User, LogOut, Search, Settings, ShieldAlert, ShoppingCart, Heart } from "lucide-react";
import { useState } from "react";

const Navbar = ({ searchKeyword, setSearchKeyword }) => {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();
  const [localSearch, setLocalSearch] = useState(searchKeyword || "");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (setSearchKeyword) {
      setSearchKeyword(localSearch);
    }
    navigate("/");
  };

  const handleLogoutClick = () => {
    logout();
    navigate("/login");
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <ShoppingBag size={28} className="logo-icon" style={{ color: "var(--primary)" }} />
          <span>D</span>Store
        </Link>

        <form onSubmit={handleSearchSubmit} className="nav-search">
          <input
            type="text"
            placeholder="Search premium tech..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
          <button type="submit" style={{ display: "none" }} />
          <Search size={18} />
        </form>

        <ul className="nav-menu">
          <li>
            <Link to="/" className="nav-item">
              Shop
            </Link>
          </li>

          <li>
            <Link to="/wishlist" className="nav-item">
              <Heart size={20} />
              <span className="nav-label">Wishlist</span>
            </Link>
          </li>

          <li>
            <Link to="/cart" className="nav-item cart-icon-container">
              <ShoppingCart size={20} />
              <span className="nav-label">Cart</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          </li>

          {user ? (
            <li className="dropdown">
              <div className="nav-item">
                <User size={20} />
                <span>{user.name.split(" ")[0]}</span>
              </div>
              <div className="dropdown-menu">
                <Link to="/profile" className="dropdown-item">
                  <User size={16} />
                  My Profile
                </Link>
                {user.isAdmin && (
                  <Link to="/admin" className="dropdown-item">
                    <ShieldAlert size={16} />
                    Admin Portal
                  </Link>
                )}
                <div onClick={handleLogoutClick} className="dropdown-item" style={{ borderTop: "1px solid var(--border)" }}>
                  <LogOut size={16} />
                  Logout
                </div>
              </div>
            </li>
          ) : (
            <li>
              <Link to="/login" className="nav-item">
                <User size={20} />
                Sign In
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
