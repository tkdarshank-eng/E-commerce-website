import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import Wishlist from "./pages/Wishlist";

function App() {
  const [searchKeyword, setSearchKeyword] = useState("");

  return (
    <>
      <Navbar searchKeyword={searchKeyword} setSearchKeyword={setSearchKeyword} />
      
      <main className="main-container">
        <Routes>
          <Route path="/" element={<Home searchKeyword={searchKeyword} />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderTracking />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>

      <footer
        style={{
          borderTop: "1px solid var(--border)",
          padding: "24px",
          textAlign: "center",
          fontSize: "14px",
          color: "var(--text-muted)",
          backgroundColor: "var(--bg-card)",
          marginTop: "auto",
        }}
      >
        <p>&copy; {new Date().getFullYear()} D Store. All rights reserved.</p>
      </footer>
    </>
  );
}

export default App;
