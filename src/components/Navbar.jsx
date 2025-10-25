import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthenticationContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar bg-base-100 shadow">
      <div className="flex-1">
        <Link to="/" className="btn btn-ghost text-xl">Smart Restaurant</Link>

        {user?.role === "customer" && (
          <>
            <Link to="/menu" className="btn btn-ghost">Menu</Link>
            <Link to="/cart" className="btn btn-ghost">Cart</Link>
            <Link to="/reservation" className="btn btn-ghost">Reservation</Link>
          </>
        )}

        {user?.role === "admin" && (
          <Link to="/admin/dashboard" className="btn btn-ghost">Admin Dashboard</Link>
        )}
      </div>

      <div className="flex-none gap-2">
        {!user ? (
          <>
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
            <Link to="/signup" className="btn btn-outline btn-sm">Sign Up</Link>
          </>
        ) : (
          <>
            <span className="mr-2 hidden sm:inline">Hello, {user.name}</span>
            <button onClick={handleLogout} className="btn btn-error btn-sm">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
