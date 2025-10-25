import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AIAssistant from "./components/AIAssistant";
import CartToast from "./components/CartToast";
import { AuthContext } from "./context/AuthenticationContext";

// Customer Pages
import Home from "./pages/customer/Home";
import Menu from "./pages/customer/Menu";
import Cart from "./pages/customer/Cart";
import Reservation from "./pages/customer/Reservation";
import SignUp from "./pages/customer/SignUp";
import Login from "./pages/customer/Login";
import OrderConfirmation from "./pages/customer/OrderConfirmation";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminMenu from "./pages/admin/AdminMenu";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminReservations from "./pages/admin/AdminReservations";

export default function App() {
  const { user } = useContext(AuthContext);

  return (
    <div>
      <Navbar />
      <div className="min-h-screen p-4">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Customer-only routes */}
          <Route path="/menu" element={user?.role === "customer" ? <Menu /> : <Navigate to="/login" />} />
          <Route path="/cart" element={user?.role === "customer" ? <Cart /> : <Navigate to="/login" />} />
          <Route path="/reservation" element={user?.role === "customer" ? <Reservation /> : <Navigate to="/login" />} />
          <Route path="/order/confirmation/:orderId" element={user?.role === "customer" ? <OrderConfirmation /> : <Navigate to="/login" />} />

          {/* Admin-only routes */}
          <Route path="/admin/dashboard" element={user?.role === "admin" ? <AdminDashboard /> : <Navigate to="/login" />} />
          <Route path="/admin/menu" element={user?.role === "admin" ? <AdminMenu /> : <Navigate to="/login" />} />
          <Route path="/admin/orders" element={user?.role === "admin" ? <AdminOrders /> : <Navigate to="/login" />} />
          <Route path="/admin/reservations" element={user?.role === "admin" ? <AdminReservations /> : <Navigate to="/login" />} />
        </Routes>
      </div>
      <Footer />
      {/* AI Assistant available to customers */}
      {user?.role === "customer" && <AIAssistant />}
      {/* Cart add indicator */}
      {user?.role === "customer" && <CartToast />}
    </div>
  );
}
