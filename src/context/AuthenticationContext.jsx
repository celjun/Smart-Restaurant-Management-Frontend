import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

/**
 * AuthProvider - Manages user authentication state
 * 
 * PHASE 1: Uses localStorage for demo/development
 * PHASE 2 (Backend Integration):
 * - Replace localStorage with API calls to /auth/login, /auth/signup, /auth/logout
 * - Store JWT token or use HttpOnly cookies for session management
 * - Add /auth/me endpoint to restore session on page refresh
 * - Implement role-based access control on the backend
 * 
 * @teammate: When adding the backend, update login/signup/logout functions
 * to call your API endpoints instead of reading/writing localStorage.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // PHASE 1: Load user from localStorage
    const savedUser = JSON.parse(localStorage.getItem("currentUser"));
    if (savedUser) setUser(savedUser);

    // PHASE 2 TODO: Replace with API call to /auth/me to restore session
    // fetch('/api/auth/me', { credentials: 'include' })
    //   .then(res => res.json())
    //   .then(data => setUser(data.user))
    //   .catch(() => setUser(null));

    // Initialize with predefined admin account if no users exist
    const users = JSON.parse(localStorage.getItem("users")) || [];
    if (users.length === 0) {
      const defaultAdmin = {
        name: "Admin",
        email: "admin@restaurant.com",
        password: "admin123", // PHASE 2: Hash passwords on backend
        role: "admin"
      };
      localStorage.setItem("users", JSON.stringify([defaultAdmin]));
      console.log("✅ Default admin account created:");
      console.log("   Email: admin@restaurant.com");
      console.log("   Password: admin123");
    }
  }, []);

  /**
   * Sign up a new customer
   * @teammate: Replace with POST /api/auth/signup in Phase 2
   */
  const signup = (name, email, password) => {
    // PHASE 1: localStorage implementation
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const exists = users.find(u => u.email === email);
    if (exists) return { success: false, message: "User already exists" };

    const newUser = { name, email, password, role: "customer" };
    localStorage.setItem("users", JSON.stringify([...users, newUser]));
    return { success: true, user: newUser };

    // PHASE 2 TODO: Replace with API call
    // return fetch('/api/auth/signup', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ name, email, password })
    // }).then(res => res.json());
  };

  /**
   * Login user (customer or admin)
   * @teammate: Replace with POST /api/auth/login in Phase 2
   * Backend should return user object + token/session
   */
  const login = (email, password, isAdmin = false) => {
    // PHASE 1: localStorage implementation
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const foundUser = users.find(u => u.email === email && u.password === password);
    if (!foundUser) return { success: false, message: "Invalid email or password" };

    // Role validation for admin login
    if (isAdmin && foundUser.role !== 'admin') {
      return { success: false, message: "This login requires an admin account" };
    }

    setUser(foundUser);
    localStorage.setItem("currentUser", JSON.stringify(foundUser));
    return { success: true, user: foundUser };

    // PHASE 2 TODO: Replace with API call
    // return fetch('/api/auth/login', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email, password, isAdmin }),
    //   credentials: 'include' // if using cookies
    // }).then(res => res.json())
    //   .then(data => {
    //     setUser(data.user);
    //     return { success: true, user: data.user };
    //   });
  };

  /**
   * Logout current user
   * @teammate: Replace with POST /api/auth/logout in Phase 2
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem("currentUser");

    // PHASE 2 TODO: Add API call to invalidate session
    // fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  };

  return (
    <AuthContext.Provider value={{ user, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

