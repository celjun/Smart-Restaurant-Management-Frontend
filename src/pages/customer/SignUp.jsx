import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthenticationContext";

export default function SignUp() {
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    if (!name || name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters)");
      return false;
    }
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    try {
      setIsLoading(true);
      const result = signup(name.trim(), email.trim(), password);
      if (result.success) {
        navigate("/login", { state: { justSignedUp: true } });
      } else {
        setError(result.message || "Sign up failed. Please try again.");
      }
    } catch (err) {
      console.error("Signup error", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card w-full max-w-sm">
        <div className="card-body">
          <h2 className="card-title text-center">Create account</h2>
          <p className="text-center text-sm text-muted">
            Already have an account? <Link to="/login" className="text-primary no-underline">Sign in</Link>
          </p>

          <form onSubmit={handleSubmit}>
            {error && (
              <div role="alert" className="alert alert-error mt-4 mb-4">
                <span className="flex-1">{error}</span>
              </div>
            )}

            <label className="form-control mt-3">
              <div className="label"><span className="label-text">Full Name</span></div>
              <input
                type="text"
                className="input"
                placeholder="John Doe"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
              />
            </label>

            <label className="form-control mt-3">
              <div className="label"><span className="label-text">Email</span></div>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
              />
            </label>

            <label className="form-control mt-3">
              <div className="label"><span className="label-text">Password</span></div>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
              />
            </label>

            <div className="mt-4">
              <button type="submit" disabled={isLoading} className={`btn btn-primary w-full ${isLoading ? 'btn-disabled' : ''}`}>
                {isLoading ? 'Creating account…' : 'Create account'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
