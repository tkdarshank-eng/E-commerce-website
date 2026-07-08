import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ClipboardList, Clock, Truck, ShieldCheck, CheckCircle2, ArrowLeft } from "lucide-react";

const OrderTracking = () => {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/orders/${id}`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load order");
        }

        setOrder(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    if (user) {
      fetchOrder();
    }
  }, [id, user]);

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

  // Calculate timeline stepper properties
  const statusSteps = ["Pending", "Paid", "Processing", "Shipped", "Delivered"];
  const currentStatusIndex = statusSteps.indexOf(order.status);
  
  // Calculate percentage width of the stepper line
  let progressPercentage = 0;
  if (order.status === "Paid") progressPercentage = 25;
  else if (order.status === "Processing") progressPercentage = 50;
  else if (order.status === "Shipped") progressPercentage = 75;
  else if (order.status === "Delivered") progressPercentage = 100;

  const getStepIcon = (index) => {
    switch (index) {
      case 0: return <ClipboardList size={18} />;
      case 1: return <ShieldCheck size={18} />;
      case 2: return <Clock size={18} />;
      case 3: return <Truck size={18} />;
      case 4: return <CheckCircle2 size={18} />;
      default: return <ClipboardList size={18} />;
    }
  };

  return (
    <div className="order-tracking-page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1>Track Order #{order._id.substring(18)}</h1>
        <Link to="/profile" className="btn btn-secondary">
          View All Orders
        </Link>
      </div>

      {/* Stepper Timeline Progress Bar */}
      <div className="cart-items-card" style={{ padding: "40px 24px", marginBottom: "32px" }}>
        <h2 style={{ textAlign: "center", marginBottom: "24px" }}>Shipment Progress</h2>
        
        <div className="tracking-stepper">
          {/* Stepper Line Background */}
          <div
            className="stepper-progress"
            style={{ width: `${progressPercentage}%` }}
          />

          {statusSteps.map((stepName, idx) => {
            const isCompleted = idx < currentStatusIndex || order.status === "Delivered";
            const isActive = idx === currentStatusIndex;
            
            return (
              <div
                key={stepName}
                className={`tracking-node ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
              >
                <div className="node-icon-circle">
                  {getStepIcon(idx)}
                </div>
                <div className="node-label">{stepName}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid split showing items and addresses */}
      <div className="cart-wrapper">
        <div className="cart-items-card">
          <h2 style={{ marginBottom: "20px" }}>Ordered Items</h2>
          {order.orderItems.map((item) => (
            <div
              key={item._id}
              className="cart-item"
              style={{ padding: "12px 0" }}
            >
              <img
                src={item.image}
                alt={item.name}
                className="cart-item-img"
                style={{ width: "60px", height: "60px" }}
              />
              <div className="cart-item-details">
                <span className="cart-item-name" style={{ fontSize: "15px" }}>
                  {item.name}
                </span>
                <div className="rating-text">
                  Quantity: {item.qty} x Rs. {item.price.toFixed(2)}
                </div>
              </div>
              <div className="cart-item-price">
                Rs. {(item.qty * item.price).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary-card">
          <h2 className="summary-title" style={{ marginBottom: "20px" }}>Order Information</h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", fontSize: "14px" }}>
            <div>
              <strong>Customer:</strong> {order.user.name} ({order.user.email})
            </div>
            <div>
              <strong>Destination:</strong>
              <div className="rating-text" style={{ marginTop: "4px" }}>
                {order.shippingAddress.address}<br />
                {order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />
                {order.shippingAddress.country}
              </div>
            </div>
            <div>
              <strong>Payment:</strong> {order.paymentMethod} ({order.isPaid ? "Paid" : "Unpaid"})
            </div>
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px" }}>
              <div className="summary-row" style={{ marginBottom: "8px" }}>
                <span>Subtotal</span>
                <span>Rs. {order.itemsPrice.toFixed(2)}</span>
              </div>
              <div className="summary-row" style={{ marginBottom: "8px" }}>
                <span>Shipping</span>
                <span>Rs. {order.shippingPrice.toFixed(2)}</span>
              </div>
              <div className="summary-row" style={{ marginBottom: "8px" }}>
                <span>Tax</span>
                <span>Rs. {order.taxPrice.toFixed(2)}</span>
              </div>
              <div className="summary-row total" style={{ paddingTop: "12px" }}>
                <span>Grand Total</span>
                <span>Rs. {order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
