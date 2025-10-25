import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthenticationContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { cartItems, lastAdded } = useCart();
  const [bump, setBump] = useState(false);

  // total quantity in cart
  const cartQty = useMemo(() => cartItems.reduce((sum, i) => sum + (i.quantity || 0), 0), [cartItems]);

  // brief bump animation when item added
  useEffect(() => {
    if (!lastAdded) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 300);
    return () => clearTimeout(t);
  }, [lastAdded]);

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
            <Link to="/cart" className="btn btn-ghost" style={{ position: 'relative' }}>
              Cart
              {cartQty > 0 && (
                <span
                  className="badge badge-primary"
                  style={{ position: 'absolute', top: -4, right: -8, transform: bump ? 'scale(1.15)' : 'scale(1)', transition: 'transform 120ms ease' }}
                >
                  {cartQty}
                </span>
              )}
            </Link>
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
