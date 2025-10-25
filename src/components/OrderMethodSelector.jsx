import React from 'react';
import { useCart } from '../context/CartContext';

const OrderMethodSelector = () => {
  const { orderMethod, setOrderMethod } = useCart();

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold mb-3">Select Order Method</h2>
      <div className="grid grid-cols-2 gap-075">
        <button
          onClick={() => {
            try {
              setOrderMethod('delivery');
            } catch (err) {
              console.error('setOrderMethod error:', err);
            }
          }}
          className={`btn ${orderMethod === 'delivery' ? 'btn-success' : 'btn-outline'}`}
        >
          <span className="inherit-color">🚚 Delivery</span>
        </button>
        <button
          onClick={() => {
            try {
              setOrderMethod('pickup');
            } catch (err) {
              console.error('setOrderMethod error:', err);
            }
          }}
          className={`btn ${orderMethod === 'pickup' ? 'btn-success' : 'btn-outline'}`}
        >
          <span className="inherit-color">🏪 Pickup</span>
        </button>
      </div>
      {orderMethod === 'delivery' && (
        <div className="mt-2 text-sm text-muted">We'll deliver to your address</div>
      )}
      {orderMethod === 'pickup' && (
        <div className="mt-2 text-sm text-muted">Ready for pickup in 20–30 mins</div>
      )}
    </div>
  );
};

export default OrderMethodSelector;