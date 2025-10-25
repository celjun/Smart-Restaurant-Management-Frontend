import React, { useState, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthenticationContext";

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Get the return URL from location state or default to menu
  const from = location.state?.from?.pathname || "/menu";
  const validateForm = () => {
    if (!email) {
      setError("Email is required");
      return false;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!password) {
      setError("Password is required");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      // pass isAdmin as third param so AuthContext can use it if implemented
      const result = login(email, password, isAdmin);

      if (result.success) {
        // Redirect based on role or return URL
        if (result.user?.role === "admin") {
          navigate("/admin/dashboard");
        } else {
          navigate(from);
        }
      } else {
        setError(result.message || "Invalid email or password");
      }
    } catch (err) {
      setError("An error occurred during login. Please try again.");
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card w-full max-w-sm">
        <div className="card-body">
          <h2 className="card-title text-center">Welcome Back</h2>
          <p className="text-center text-sm text-muted">
            Or <Link to="/signup" className="text-primary no-underline">create a new account</Link>
          </p>

          <form onSubmit={handleSubmit}>
            {error && (
              <div role="alert" className="alert alert-error mt-4 mb-4">
                <span className="flex-1">{error}</span>
              </div>
            )}

            <label className="form-control mt-3">
              <div className="label"><span className="label-text">Email address</span></div>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
              />
            </label>

            <label className="form-control mt-3">
              <div className="label"><span className="label-text">Password</span></div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
              />
            </label>

            <div className="form-control mt-2">
              <label className="label flex items-center gap-05 cursor-pointer">
                <input
                  id="login-as-admin"
                  type="checkbox"
                  checked={isAdmin}
                  onChange={(e) => setIsAdmin(e.target.checked)}
                />
                <span className="label-text">Login as admin</span>
              </label>
            </div>

            <div className="mt-4">
              <button type="submit" disabled={isLoading} className={`btn btn-primary w-full ${isLoading ? 'btn-disabled' : ''}`}>
                {isLoading ? 'Signing in…' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}