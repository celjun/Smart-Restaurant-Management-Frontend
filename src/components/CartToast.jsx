import React, { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/format";

/**
 * CartToast - small toast indicator when an item is added to cart
 * Appears for ~2 seconds in the bottom-right.
 */
export default function CartToast() {
  const { lastAdded, setLastAdded } = useCart();
  const [visible, setVisible] = useState(false);
  const [payload, setPayload] = useState(null);

  useEffect(() => {
    if (!lastAdded) return;
    setPayload(lastAdded);
    setVisible(true);
    const t = setTimeout(() => {
      setVisible(false);
      // small delay to clear payload after animation ends
      const t2 = setTimeout(() => setLastAdded(null), 200);
      return () => clearTimeout(t2);
    }, 2000);
    return () => clearTimeout(t);
  }, [lastAdded, setLastAdded]);

  if (!visible || !payload) return null;

  return (
    <div
      style={{
        position: "fixed",
        right: "16px",
        bottom: "16px",
        zIndex: 50,
      }}
    >
      <div className="card shadow" style={{ minWidth: 260 }}>
        <div className="card-body" style={{ padding: "10px 12px" }}>
          <div className="flex items-center gap-05">
            <span style={{ fontSize: 20 }}>🛒</span>
            <div>
              <div className="text-sm"><strong>Added to cart</strong></div>
              <div className="text-xs text-muted">
                {payload.name} · {formatCurrency(payload.price)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
