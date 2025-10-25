import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import CartItem from "../../components/CartItem";
import OrderMethodSelector from "../../components/OrderMethodSelector";
import DeliveryAddressForm from "../../components/DeliveryAddressForm";
import PaymentModal from "../../components/PaymentModal";
import { formatCurrency } from "../../utils/format.js";

const DELIVERY_FEE = 5.00; // Example delivery fee

const Cart = () => {
  const { 
    cartItems, 
    removeFromCart, 
    clearCart, 
    total, 
    addToCart,
    orderMethod,
    checkStock,
    placeOrder
  } = useCart();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState(null);
  const [itemAdded, setItemAdded] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState("");

  // Animation effect when items are added
  useEffect(() => {
    if (itemAdded) {
      const timer = setTimeout(() => setItemAdded(null), 500);
      return () => clearTimeout(timer);
    }
  }, [itemAdded]);

  const finalTotal = orderMethod === 'delivery' ? total + DELIVERY_FEE : total;

  const handleUpdateQuantity = (item, delta) => {
    try {
      if (item.quantity + delta <= 0) {
        handleRemoveItem(item.id);
      } else {
        if (delta > 0 && !checkStock(item.id, item.quantity + delta)) {
          throw new Error("Sorry, not enough stock available.");
        }
        if (delta > 0) {
          addToCart(item);
          setItemAdded(item.id);
        } else {
          removeFromCart(item.id, true);
        }
      }
    } catch (error) {
      setError("Failed to update quantity. Please try again.");
      console.error("Failed to update quantity:", error);
    }
  };

  const handleRemoveItem = (itemId) => {
    if (window.confirm("Are you sure you want to remove this item?")) {
      try {
        removeFromCart(itemId);
      } catch (error) {
        setError("Failed to remove item. Please try again.");
        console.error("Failed to remove item:", error);
      }
    }
  };

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear your entire cart?")) {
      try {
        clearCart();
      } catch (error) {
        setError("Failed to clear cart. Please try again.");
        console.error("Failed to clear cart:", error);
      }
    }
  };

  const handleCheckout = async () => {
    // validate order method
    if (!orderMethod) {
      setError("Please select an order method before proceeding to checkout");
      return;
    }

    // if delivery, ensure address is present
    if (orderMethod === 'delivery') {
      if (!deliveryAddress || !deliveryAddress.name || !deliveryAddress.address || !deliveryAddress.phone) {
        // Set empty error in the delivery form
        setDeliveryAddress(prev => ({
          ...prev,
          _error: { empty: true }  // Special flag to trigger empty field highlighting
        }));
        setError('Please fill in all required delivery address fields before proceeding to checkout.');
        // Scroll to the delivery form
        document.querySelector('.delivery-address-form')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    // open payment modal for simulated payment
    setError(null);
    setPaymentOpen(true);
  };

  // payment modal callbacks
  const handlePaymentSuccess = (paymentInfo) => {
    // assemble order data and place order via context
    try {
      const orderData = {
        paymentInfo,
        deliveryFee: orderMethod === 'delivery' ? DELIVERY_FEE : 0,
        total: finalTotal,
        deliveryAddress: orderMethod === 'delivery' ? deliveryAddress : undefined,
        specialInstructions: specialInstructions?.trim() || undefined,
      };
      const newOrder = placeOrder(orderData);
      // navigate to confirmation
      navigate(`/order/confirmation/${newOrder.id}`);
    } catch (err) {
      console.error('Place order failed:', err);
      setError('Failed to place order. Please try again.');
    } finally {
      setPaymentOpen(false);
      setIsCheckingOut(false);
    }
  };

  const handlePaymentCancel = () => {
    setPaymentOpen(false);
  };

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <h1 className="text-2xl font-semibold mb-4">Your Cart</h1>

      {error && (
        <div className="alert alert-error mb-4">
          <span className="flex-1">{error}</span>
          <button
            onClick={() => setError(null)}
            className="btn btn-sm"
            aria-label="Dismiss error"
          >
            Dismiss
          </button>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="card shadow text-center p-6">
          <div className="text-2xl mb-2">🛒</div>
          <p className="text-muted mb-2">Your cart is empty.</p>
          <Link to="/menu" className="btn btn-primary">Browse our menu</Link>
        </div>
      ) : (
        <>
          <OrderMethodSelector />
          {orderMethod === 'delivery' && (
            <DeliveryAddressForm value={deliveryAddress} onChange={setDeliveryAddress} />
          )}

          <div className="grid grid-auto-fit-xl gap-1 mb-6">
            <div>
              {cartItems.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemove={handleRemoveItem}
                />
              ))}
            </div>

            <div>
              <div className="card shadow mb-4">
                <div className="card-body">
                  <h2 className="card-title mb-2">Special Instructions</h2>
                  <p className="text-sm text-muted mb-2">Add any special requests or dietary notes (optional)</p>
                  <textarea
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="e.g., No onions, extra sauce on the side..."
                    rows={3}
                    className="textarea w-full"
                  />
                </div>
              </div>

              <div className="card shadow">
                <div className="card-body">
                  <h2 className="card-title mb-2">Order Summary</h2>
                  <div className="flex justify-between mb-2"><span>Subtotal</span><span>{formatCurrency(total)}</span></div>
                  {orderMethod === 'delivery' && (
                    <div className="flex justify-between text-sm text-muted mb-2">
                      <span>Delivery Fee</span><span>{formatCurrency(DELIVERY_FEE)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-semibold mb-4">
                    <span>Total</span><span className="text-success">{formatCurrency(finalTotal)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <button
                      onClick={handleClearCart}
                      className="btn btn-outline"
                      disabled={isCheckingOut}
                    >
                      Clear Cart
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isCheckingOut || !orderMethod}
                className={`btn btn-success w-full mt-4 ${isCheckingOut || !orderMethod ? 'btn-disabled' : ''}`}
              >
                {isCheckingOut ? 'Processing…' : 'Proceed to Checkout'}
              </button>
            </div>
          </div>

          <PaymentModal
            open={paymentOpen}
            onClose={handlePaymentCancel}
            onSuccess={handlePaymentSuccess}
            amount={finalTotal}
          />
        </>
      )}
    </div>
  );
};

export default Cart;
