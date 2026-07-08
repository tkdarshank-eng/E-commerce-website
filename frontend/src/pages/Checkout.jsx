import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, CreditCard, Send, MapPin, Loader2 } from "lucide-react";

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    cartItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    saveShippingAddress,
    savePaymentMethod,
    clearCart,
  } = useCart();

  // Multi-step Checkout navigation
  const [step, setStep] = useState(1); // 1 = Shipping, 2 = Payment & Place Order

  // Form states - Shipping
  const [address, setAddress] = useState(shippingAddress.address || "");
  const [city, setCity] = useState(shippingAddress.city || "");
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || "");
  const [country, setCountry] = useState(shippingAddress.country || "");
  const [shippingError, setShippingError] = useState("");

  // Form states - Payment (Credit Card Mock)
  const [selectedMethod, setSelectedMethod] = useState(paymentMethod || "Credit Card");
  const [cardNumber, setCardNumber] = useState("4111 2222 3333 4444");
  const [cardName, setCardName] = useState(user ? user.name.toUpperCase() : "JOHN DOE");
  const [cardExpiry, setCardExpiry] = useState("12/29");
  const [cardCvv, setCardCvv] = useState("321");

  // Submission loaders
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [orderError, setOrderError] = useState("");

  // Shipping Form Validator
  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!address || !city || !postalCode || !country) {
      setShippingError("Please fill out all shipping fields");
      return;
    }
    saveShippingAddress({ address, city, postalCode, country });
    setStep(2);
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Payment Form & Place Order Submission
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    try {
      setPaymentLoading(true);
      setOrderError("");

      // 1. Create order in our database
      const orderBody = {
        orderItems: cartItems.map((item) => ({
          name: item.name,
          qty: item.qty,
          image: item.image,
          price: item.price,
          product: item.product,
        })),
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: selectedMethod,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
      };

      const createResponse = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(orderBody),
      });

      const orderData = await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(orderData.message || "Failed to create order");
      }

      // 2. Initialize Razorpay SDK Overlay
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error("Razorpay payment gateway failed to load. Please check your internet connection.");
      }

      // 3. Request Razorpay order credentials from backend
      const gatewayResponse = await fetch("/api/payments/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ amount: totalPrice }),
      });

      const gatewayData = await gatewayResponse.json();

      if (!gatewayResponse.ok) {
        throw new Error(gatewayData.message || "Failed to initialize payment session");
      }

      // 4. Fire Razorpay transaction overlay dialog
      const options = {
        key: gatewayData.key,
        amount: gatewayData.amount,
        currency: gatewayData.currency,
        name: "D Store",
        description: `Order Payment for #${orderData._id.substring(18)}`,
        order_id: gatewayData.id,
        handler: async function (response) {
          try {
            setPaymentLoading(true);
            
            // Send payment details to backend to verify signature and mark paid
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${user.token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: orderData._id,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(verifyData.message || "Payment cryptographic signature verification failed");
            }

            clearCart();
            navigate(`/order/${orderData._id}`);
          } catch (err) {
            setOrderError(err.message);
            setPaymentLoading(false);
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: "9999999999",
        },
        theme: {
          color: "#aa3bff",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response) {
        setOrderError(response.error.description || "Transaction failed");
        setPaymentLoading(false);
      });
      rzp.open();
      
      // Keep loading spinner active until Razorpay opens/closes
      setPaymentLoading(false);
    } catch (err) {
      setOrderError(err.message);
      setPaymentLoading(false);
    }
  };

  if (cartItems.length === 0 && step === 1) {
    return (
      <div className="main-container">
        <div className="alert alert-danger" style={{ textAlign: "center" }}>
          You have no items in your cart to checkout.
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      {/* Checkout step stepper navigation */}
      <ul className="checkout-steps">
        <li className={`step-node ${step >= 1 ? "active" : ""}`} onClick={() => step > 1 && setStep(1)}>
          <span className="step-num">1</span>
          <span>Shipping Details</span>
        </li>
        <li className={`step-node ${step >= 2 ? "active" : ""}`}>
          <span className="step-num">2</span>
          <span>Payment & Order</span>
        </li>
      </ul>

      {/* STEP 1: Shipping details form */}
      {step === 1 && (
        <div className="auth-wrapper" style={{ padding: "0" }}>
          <form onSubmit={handleShippingSubmit} className="auth-card" style={{ maxWidth: "550px" }}>
            <h2 style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
              <MapPin size={22} style={{ color: "var(--primary)" }} /> Shipping Information
            </h2>

            {shippingError && <div className="alert alert-danger">{shippingError}</div>}

            <div className="form-group">
              <label htmlFor="address-input">Street Address</label>
              <input
                id="address-input"
                type="text"
                className="form-control"
                placeholder="123 tech park way"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div className="form-group">
                <label htmlFor="city-input">City</label>
                <input
                  id="city-input"
                  type="text"
                  className="form-control"
                  placeholder="Silicon Valley"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="postal-code-input">Postal Code</label>
                <input
                  id="postal-code-input"
                  type="text"
                  className="form-control"
                  placeholder="94025"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="country-input">Country</label>
              <input
                id="country-input"
                type="text"
                className="form-control"
                placeholder="United States"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>

            <button type="submit" className="btn" style={{ width: "100%", marginTop: "16px" }}>
              Continue to Payment
            </button>
          </form>
        </div>
      )}

      {/* STEP 2: Payment options, review, and order placement */}
      {step === 2 && (
        <div className="cart-wrapper">
          <div className="cart-items-card" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <h2>Payment Method</h2>

            <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
              <button
                type="button"
                className={`category-btn ${selectedMethod === "Credit Card" ? "active" : ""}`}
                onClick={() => setSelectedMethod("Credit Card")}
              >
                Credit / Debit Card
              </button>
              <button
                type="button"
                className={`category-btn ${selectedMethod === "Google Pay" ? "active" : ""}`}
                onClick={() => setSelectedMethod("Google Pay")}
              >
                Google Pay
              </button>
            </div>

            {selectedMethod === "Credit Card" ? (
              <div>
                {/* Visual Premium Credit Card */}
                <div className="payment-card-visual">
                  <div className="card-logo">VISA</div>
                  <div className="card-number">{cardNumber || "•••• •••• •••• ••••"}</div>
                  <div className="card-footer">
                    <div>
                      <div className="card-label">Card Holder</div>
                      <div className="card-val">{cardName || "YOUR NAME"}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="card-label">Expires</div>
                      <div className="card-val">{cardExpiry || "MM/YY"}</div>
                    </div>
                  </div>
                </div>

                {/* Form fields that update card visually */}
                <div className="form-card-auth">
                  <div className="form-group">
                    <label htmlFor="card-name-input">Cardholder Name</label>
                    <input
                      id="card-name-input"
                      type="text"
                      className="form-control"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="card-number-input">Card Number</label>
                    <input
                      id="card-number-input"
                      type="text"
                      className="form-control"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div className="form-group">
                      <label htmlFor="card-expiry-input">Expiration Date</label>
                      <input
                        id="card-expiry-input"
                        type="text"
                        className="form-control"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="card-cvv-input">CVV</label>
                      <input
                        id="card-cvv-input"
                        type="password"
                        className="form-control"
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "20px",
                  padding: "40px 20px",
                  border: "1px dashed var(--border)",
                  borderRadius: "16px",
                  backgroundColor: "rgba(170, 59, 255, 0.02)",
                }}
              >
                {/* Premium Simulated Google Pay Button */}
                <div
                  style={{
                    backgroundColor: "#000",
                    color: "#fff",
                    padding: "12px 32px",
                    borderRadius: "99px",
                    fontWeight: "600",
                    fontSize: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    cursor: "pointer",
                    width: "fit-content",
                  }}
                >
                  <span style={{ fontSize: "14px", fontWeight: "400" }}>Buy with</span>
                  <span style={{ fontWeight: "700", letterSpacing: "-0.5px" }}>
                    <span style={{ color: "#4285F4" }}>G</span>
                    <span style={{ color: "#EA4335" }}>o</span>
                    <span style={{ color: "#FBBC05" }}>o</span>
                    <span style={{ color: "#4285F4" }}>g</span>
                    <span style={{ color: "#34A853" }}>l</span>
                    <span style={{ color: "#EA4335" }}>e</span> Pay
                  </span>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: "14px", textAlign: "center", maxWidth: "320px" }}>
                  Google Pay sandbox active. Confirming the order will simulate secure UPI authentication.
                </p>
              </div>
            )}

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "24px" }}>
              <h2 style={{ marginBottom: "16px" }}>Shipping Destination</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "15px" }}>
                <strong>Address:</strong> {address}, {city}, {postalCode}, {country}
              </p>
            </div>
          </div>

          {/* Checkout Totals Summary Card */}
          <div className="cart-summary-card">
            <h2 className="summary-title">Verify & Place Order</h2>

            {orderError && <div className="alert alert-danger">{orderError}</div>}

            <div className="summary-row">
              <span>Items Total</span>
              <span>Rs. {itemsPrice.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <span>{shippingPrice === 0 ? "Free" : `Rs. ${shippingPrice.toFixed(2)}`}</span>
            </div>

            <div className="summary-row">
              <span>Tax (15%)</span>
              <span>Rs. {taxPrice.toFixed(2)}</span>
            </div>

            <div className="summary-row total">
              <span>Total Bill</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>

            <button
              onClick={handlePlaceOrder}
              className="btn"
              style={{ width: "100%", marginTop: "24px", gap: "10px" }}
              disabled={paymentLoading}
            >
              {paymentLoading ? (
                <>
                  <Loader2 size={18} className="spinner" style={{ border: "none" }} /> Processing payment...
                </>
              ) : (
                <>
                  <ShieldCheck size={18} /> Confirm and Pay Rs. {totalPrice.toFixed(2)}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
