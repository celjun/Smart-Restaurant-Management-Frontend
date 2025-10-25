import React, { createContext, useState, useContext, useEffect } from "react";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

/**
 * CartProvider - Manages shopping cart state and checkout
 * 
 * PHASE 1: Cart persisted to localStorage, stock limits are hardcoded
 * PHASE 2 (Backend Integration):
 * - Keep cart client-side until checkout (better UX)
 * - On checkout: POST /api/orders with cart data
 * - Backend validates stock, calculates totals, stores order in DB
 * - Stock checks should query real inventory from backend
 * - Add real-time stock updates via WebSocket if needed
 * 
 * @teammate: Main integration point is placeOrder() - connect to your orders API there
 */

// PHASE 1: Simulated stock levels
// PHASE 2 TODO: Replace with API call to GET /api/inventory/:itemId
const STOCK_LIMITS = {
  default: 20, // Default stock limit for items
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [orderMethod, setOrderMethod] = useState(() => {
    const saved = localStorage.getItem('orderMethod');
    return saved || '';
  });

  // @teammate: UI indicator support — whenever an item is added, we capture it here
  // Components like Navbar or a Toast can react to this and show feedback.
  // Resets automatically by consumers after showing the indicator.
  const [lastAdded, setLastAdded] = useState(null);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Persist order method
  useEffect(() => {
    localStorage.setItem('orderMethod', orderMethod);
  }, [orderMethod]);

  const checkStock = (itemId, quantity) => {
    const limit = STOCK_LIMITS[itemId] || STOCK_LIMITS.default;
    return quantity <= limit;
  };

  const addToCart = (item) => {
    if (!checkStock(item.id, (cartItems.find(i => i.id === item.id)?.quantity || 0) + 1)) {
      throw new Error('Not enough stock available');
    }

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id);
      if (existingItem) {
        const updated = prevItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
        // mark indicator
        setLastAdded({ id: item.id, name: item.name, price: item.price, at: Date.now() });
        return updated;
      }
      const updated = [...prevItems, { ...item, quantity: 1 }];
      setLastAdded({ id: item.id, name: item.name, price: item.price, at: Date.now() });
      return updated;
    });
  };

  const removeFromCart = (id, decrementOnly = false) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === id);
      
      // If we're only decrementing and item exists
      if (decrementOnly && existingItem) {
        // If quantity is 1, remove the item
        if (existingItem.quantity === 1) {
          return prevItems.filter((i) => i.id !== id);
        }
        // Otherwise decrease quantity by 1
        return prevItems.map((i) =>
          i.id === id ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      
      // If not decrementing, remove the item entirely
      return prevItems.filter((i) => i.id !== id);
    });
  };

  const clearCart = () => setCartItems([]);

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  /**
   * Place order - creates order from current cart
   * 
   * PHASE 1: Saves to localStorage
   * PHASE 2 TODO: Replace with API call to POST /api/orders
   * 
   * @teammate: This is the main checkout integration point.
   * Send cart items, orderMethod, deliveryAddress, and specialInstructions to backend.
   * Backend should:
   * - Validate stock availability
   * - Calculate totals server-side (don't trust client totals)
   * - Create order in database
   * - Return order ID and confirmation
   * 
   * Example API call:
   * return fetch('/api/orders', {
   *   method: 'POST',
   *   headers: { 'Content-Type': 'application/json' },
   *   credentials: 'include',
   *   body: JSON.stringify({
   *     items: cartItems,
   *     orderMethod,
   *     deliveryAddress: orderData.deliveryAddress,
   *     specialInstructions: orderData.specialInstructions,
   *     paymentInfo: orderData.paymentInfo
   *   })
   * }).then(res => res.json());
   */
  const placeOrder = (orderData) => {
    // PHASE 1: localStorage implementation
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const id = Date.now().toString(36);
    const newOrder = {
      id,
      items: cartItems,
      subtotal: total,
      orderMethod,
      ...orderData,
      status: 'preparing', // Backend should set initial status
      createdAt: new Date().toISOString(),
    };
    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    // Clear cart after placing order
    setCartItems([]);
    return newOrder;
  };

  return (
    <CartContext.Provider
      value={{ 
        cartItems, 
        addToCart, 
        removeFromCart, 
        clearCart, 
        total,
        orderMethod,
        setOrderMethod,
        checkStock,
        placeOrder,
        lastAdded,
        setLastAdded
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
