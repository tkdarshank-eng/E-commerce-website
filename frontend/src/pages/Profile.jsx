import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { User, ClipboardList, Check, X, ShieldAlert } from "lucide-react";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  // Profile update form states
  const [name, setName] = useState(user ? user.name : "");
  const [email, setEmail] = useState(user ? user.email : "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);

  // Orders list states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        setOrdersLoading(true);
        const response = await fetch("/api/orders/myorders", {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load order history");
        }

        setOrders(data);
        setOrdersLoading(false);
      } catch (err) {
        setOrdersError(err.message);
        setOrdersLoading(false);
      }
    };

    if (user) {
      fetchMyOrders();
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      setUpdateError("Passwords do not match");
      return;
    }

    try {
      setUpdateLoading(true);
      setUpdateError("");
      setUpdateSuccess("");

      const body = { name, email };
      if (password) {
        body.password = password;
      }

      await updateProfile(body);
      setUpdateSuccess("Profile updated successfully!");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setUpdateError(err.message);
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <h1 style={{ marginBottom: "32px" }}>My Account</h1>

      <div className="cart-wrapper" style={{ gridTemplateColumns: "1fr 2fr" }}>
        {/* Profile Details Update Form */}
        <div className="cart-summary-card" style={{ width: "100%" }}>
          <h2 style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
            <User size={22} style={{ color: "var(--primary)" }} /> User Profile
          </h2>

          <form onSubmit={handleProfileSubmit} className="form-card-auth">
            {updateError && <div className="alert alert-danger">{updateError}</div>}
            {updateSuccess && <div className="alert alert-success">{updateSuccess}</div>}

            <div className="form-group">
              <label htmlFor="name-input">Name</label>
              <input
                id="name-input"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email-input">Email Address</label>
              <input
                id="email-input"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password-input">New Password (leave blank to keep current)</label>
              <input
                id="password-input"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirm-password-input">Confirm New Password</label>
              <input
                id="confirm-password-input"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn" style={{ width: "100%", marginTop: "12px" }} disabled={updateLoading}>
              {updateLoading ? "Saving Changes..." : "Update Profile"}
            </button>
          </form>
        </div>

        {/* Order History Listing */}
        <div className="cart-items-card">
          <h2 style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
            <ClipboardList size={22} style={{ color: "var(--primary)" }} /> Order History
          </h2>

          {ordersLoading ? (
            <div className="loading-spinner-container" style={{ minHeight: "150px" }}>
              <div className="spinner"></div>
            </div>
          ) : ordersError ? (
            <div className="alert alert-danger">{ordersError}</div>
          ) : orders.length === 0 ? (
            <div
              className="alert"
              style={{
                backgroundColor: "var(--bg-card)",
                border: "1px dashed var(--border)",
                textAlign: "center",
                padding: "40px",
                color: "var(--text-muted)",
              }}
            >
              You haven't placed any orders yet. Click "Shop" to start browsing!
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="admin-table" style={{ fontSize: "14px" }}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date</th>
                    <th>Total Price</th>
                    <th>Paid</th>
                    <th>Delivered</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td>#{o._id.substring(18)}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td>Rs. {o.totalPrice.toFixed(2)}</td>
                      <td>
                        {o.isPaid ? (
                          <Check size={16} style={{ color: "var(--success)" }} />
                        ) : (
                          <X size={16} style={{ color: "var(--error)" }} />
                        )}
                      </td>
                      <td>
                        {o.isDelivered ? (
                          <Check size={16} style={{ color: "var(--success)" }} />
                        ) : (
                          <X size={16} style={{ color: "var(--error)" }} />
                        )}
                      </td>
                      <td style={{ fontWeight: "600" }}>{o.status}</td>
                      <td>
                        <Link to={`/order/${o._id}`} className="btn btn-secondary" style={{ padding: "4px 10px", fontSize: "12px", borderRadius: "8px" }}>
                          Track
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
