import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogIn, Key, Mail } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Parse redirect query param
  const queryParams = new URLSearchParams(location.search);
  const redirect = queryParams.get("redirect") || "";

  useEffect(() => {
    if (user) {
      navigate("/" + redirect);
    }
  }, [user, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await login(email, password);
      // navigation will occur via useEffect
    } catch (err) {
      setError(err.message || "Invalid credentials");
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <LogIn size={40} style={{ color: "var(--primary)", marginBottom: "12px" }} />
          <h1 className="auth-title">Sign In</h1>
          <p className="auth-link">Access your premium account</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} className="form-card-auth">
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

          <button type="submit" className="btn" style={{ width: "100%", marginTop: "16px" }} disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div style={{ marginTop: "24px", textAlign: "center", fontSize: "14px" }}>
          Don't have an account?{" "}
          <Link to={`/register${redirect ? `?redirect=${redirect}` : ""}`} style={{ fontWeight: "600" }}>
            Register Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
