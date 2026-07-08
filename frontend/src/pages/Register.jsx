import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserPlus, Key, Mail, User } from "lucide-react";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const redirect = queryParams.get("redirect") || "";

  useEffect(() => {
    if (user) {
      navigate("/" + redirect);
    }
  }, [user, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await register(name, email, password);
    } catch (err) {
      setError(err.message || "Failed to create account");
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <UserPlus size={40} style={{ color: "var(--primary)", marginBottom: "12px" }} />
          <h1 className="auth-title">Register</h1>
          <p className="auth-link">Create a new premium account</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} className="form-card-auth">
          <div className="form-group">
            <label htmlFor="name-input" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <User size={14} /> Full Name
            </label>
            <input
              id="name-input"
              type="text"
              className="form-control"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email-input" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Mail size={14} /> Email Address
            </label>
            <input
              id="email-input"
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password-input" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Key size={14} /> Password
            </label>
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
            <label htmlFor="confirm-password-input" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Key size={14} /> Confirm Password
            </label>
            <input
              id="confirm-password-input"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn" style={{ width: "100%", marginTop: "16px" }} disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div style={{ marginTop: "24px", textAlign: "center", fontSize: "14px" }}>
          Already have an account?{" "}
          <Link to={`/login${redirect ? `?redirect=${redirect}` : ""}`} style={{ fontWeight: "600" }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
