import React from 'react';
import { formatCurrency } from '../utils/format.js';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  return (
    <div className="card shadow mb-4">
      <div className="card-body p-4">
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1">
            <span className="font-semibold">{item.name}</span>
            <div className="flex items-center gap-05">
              <button
                onClick={() => onUpdateQuantity(item, -1)}
                className="btn btn-sm"
                aria-label={`Decrease quantity of ${item.name}`}
              >
                −
              </button>
              <span className="badge">{item.quantity}</span>
              <button
                onClick={() => onUpdateQuantity(item, 1)}
                className="btn btn-sm"
                aria-label={`Increase quantity of ${item.name}`}
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="badge badge-lg">{formatCurrency(item.price * item.quantity)}</span>
            <button
              onClick={() => onRemove(item.id)}
              className="btn btn-error btn-sm"
              aria-label={`Remove ${item.name} from cart`}
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
