import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/format.js';

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const found = orders.find(o => o.id === orderId);
    setOrder(found || null);
  }, [orderId]);

  if (!order) return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="alert alert-error">
        <span>Order not found.</span>
      </div>
      <div className="mt-4">
        <Link to="/" className="btn btn-primary">Go back home</Link>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="alert alert-success mb-4">
        <span>Your order has been placed successfully.</span>
      </div>

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <h1 className="card-title">Order Confirmed</h1>
          <p className="opacity-70">Order ID: <strong>{order.id}</strong></p>
          <p className="opacity-70">Placed at: {new Date(order.createdAt).toLocaleString()}</p>

          <div className="overflow-x-auto mt-2">
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.name}</td>
                    <td>x{it.quantity}</td>
                    <td className="text-right">{formatCurrency(it.price * it.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-2">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            {order.orderMethod === 'delivery' && (
              <div className="flex justify-between"><span>Delivery Fee</span><span>{formatCurrency(order.deliveryFee ?? 0)}</span></div>
            )}
            <div className="flex justify-between font-semibold"><span>Total</span><span>{formatCurrency(order.total ?? order.subtotal)}</span></div>
          </div>

          {order.orderMethod === 'delivery' && (
            <div className="mt-3">
              <h3 className="font-medium">Delivery Details</h3>
              <div className="opacity-80">
                <p>{order.deliveryAddress?.name}</p>
                <p>{order.deliveryAddress?.phone}</p>
                <p>{order.deliveryAddress?.address}</p>
              </div>
            </div>
          )}

          <div className="card-actions justify-end mt-4">
            <Link to="/" className="btn btn-primary">Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
