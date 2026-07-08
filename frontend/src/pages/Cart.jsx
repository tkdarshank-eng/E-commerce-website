import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { Trash2, ArrowLeft, ArrowRight, ShoppingCart } from "lucide-react";

const Cart = () => {
  const {
    cartItems,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    addToCart,
    removeFromCart,
  } = useCart();
  const navigate = useNavigate();

  const handleQtyChange = (item, direction) => {
    if (direction === "inc") {
      addToCart(item, Math.min(item.qty + 1, item.countInStock));
    } else {
      addToCart(item, Math.max(item.qty - 1, 1));
    }
  };

  const handleCheckoutClick = () => {
    navigate("/login?redirect=checkout");
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <div className="cart-page">
      <h1 style={{ marginBottom: "24px" }}>Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div
          className="alert"
          style={{
            backgroundColor: "var(--bg-card)",
            border: "1px dashed var(--border)",
            padding: "48px",
            textAlign: "center",
          }}
        >
          <ShoppingCart size={48} style={{ color: "var(--text-muted)", marginBottom: "16px" }} />
          <h2 style={{ marginBottom: "8px" }}>Your Cart is Empty</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link to="/" className="btn">
            <ArrowLeft size={16} /> Return to Shop
          </Link>
        </div>
      ) : (
        <div className="cart-wrapper">
          <div className="cart-items-card">
            {cartItems.map((item) => (
              <div key={item.product} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-img" />

                <div className="cart-item-details">
                  <Link to={`/product/${item.product}`} className="cart-item-name">
                    {item.name}
                  </Link>
                  <div className="cart-item-price">Rs. {item.price.toFixed(2)}</div>
                </div>

                <div className="qty-select">
                  <button
                    onClick={() => handleQtyChange(item, "dec")}
                    className="qty-btn"
                    disabled={item.qty <= 1}
                  >
                    -
                  </button>
                  <span className="qty-val">{item.qty}</span>
                  <button
                    onClick={() => handleQtyChange(item, "inc")}
                    className="qty-btn"
                    disabled={item.qty >= item.countInStock}
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.product)}
                  className="btn-icon btn-danger"
                  style={{ color: "white" }}
                  title="Remove from Cart"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary-card">
            <h2 className="summary-title">Order Summary</h2>

            <div className="summary-row">
              <span>Items ({totalItems})</span>
              <span>Rs. {itemsPrice.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span>{shippingPrice === 0 ? "Free" : `Rs. ${shippingPrice.toFixed(2)}`}</span>
            </div>

            <div className="summary-row">
              <span>Estimated Tax (15%)</span>
              <span>Rs. {taxPrice.toFixed(2)}</span>
            </div>

            <div className="summary-row total">
              <span>Total Price</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>

            <button
              onClick={handleCheckoutClick}
              className="btn"
              style={{ width: "100%", marginTop: "24px" }}
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
