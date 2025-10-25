import React, { useEffect, useMemo, useState } from "react";
import { formatCurrency } from "../../utils/format.js";

/**
 * AdminOrders - View and manage all customer orders
 * 
 * PHASE 1: Reads orders from localStorage
 * PHASE 2 (Backend Integration):
 * - Replace localStorage with GET /api/orders (admin can see all orders)
 * - Status updates: PATCH /api/orders/:id { status }
 * - Add real-time order notifications (WebSocket)
 * - Implement pagination for large order lists
 * - Add search/filter by customer, date range, status
 * 
 * @teammate: Replace useEffect load and updateStatus with API calls
 */
const STATUS = ["preparing", "ready", "delivered"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const os = JSON.parse(localStorage.getItem("orders") || "[]");
    setOrders(os);
  }, []);

  const save = (next) => {
    setOrders(next);
    localStorage.setItem("orders", JSON.stringify(next));
  };

  const updateStatus = (id, status) => {
    const next = orders.map(o => o.id === id ? { ...o, status } : o);
    save(next);
  };

  const filtered = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter(o => o.status === filter);
  }, [orders, filter]);

  return (
    <div className="container">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin: Orders</h1>
        <div className="flex items-center gap-05">
          <label className="text-sm">Filter</label>
          <select className="select" value={filter} onChange={e=>setFilter(e.target.value)}>
            <option value="all">All</option>
            {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card shadow text-center p-6">
          <div className="text-2xl mb-2">📦</div>
          <p className="text-muted">
            {filter === 'all' ? 'No orders yet.' : `No ${filter} orders.`}
          </p>
          {filter !== 'all' && (
            <button onClick={() => setFilter('all')} className="btn btn-primary mt-4">
              View All Orders
            </button>
          )}
        </div>
      ) : (
        <div className="card shadow">
          <div className="card-body pt-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Created</th>
                  <th>Items</th>
                  <th>Method</th>
                  <th className="text-right">Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.createdAt ? new Date(o.createdAt).toLocaleString() : '-'}</td>
                    <td>{o.items?.map(i => `${i.name} x${i.quantity}`).join(', ')}</td>
                    <td>{o.orderMethod || '-'}</td>
                    <td className="text-right">{formatCurrency(o.total ?? o.subtotal)}</td>
                    <td>
                      <select className="select text-xs" value={o.status || 'preparing'} onChange={e=>updateStatus(o.id, e.target.value)}>
                        {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
