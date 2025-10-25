import React, { useEffect, useMemo, useState } from "react";

/**
 * AdminReservations - View and manage all reservations
 * 
 * PHASE 1: Reads reservations from localStorage
 * PHASE 2 (Backend Integration):
 * - Replace localStorage with GET /api/reservations (admin sees all)
 * - Status updates: PATCH /api/reservations/:id { status, rejectedReason? }
 * - Backend enforces capacity and prevents double bookings
 * - Add email/SMS notifications when approving/rejecting
 * - Implement calendar view for better visualization
 * 
 * @teammate: Replace useEffect load and setStatus/rejectReservation with API calls
 */
const STATUS = ["pending", "approved", "rejected", "canceled"];

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const rs = JSON.parse(localStorage.getItem("reservations") || "[]");
    setReservations(rs);
  }, []);

  const save = (next) => {
    setReservations(next);
    localStorage.setItem("reservations", JSON.stringify(next));
  };

  const setStatus = (id, status) => {
    const timestampField =
      status === 'approved' ? 'approvedAt' : status === 'canceled' ? 'canceledAt' : undefined;
    const next = reservations.map(r => (
      r.id === id
        ? { ...r, status, ...(timestampField ? { [timestampField]: new Date().toISOString() } : {}) }
        : r
    ));
    save(next);
  };

  const rejectReservation = (id) => {
    const reason = window.prompt("Enter a reason for rejection (optional):") || "";
    const next = reservations.map(r => (
      r.id === id
        ? { ...r, status: 'rejected', rejectedReason: reason, rejectedAt: new Date().toISOString() }
        : r
    ));
    save(next);

    // Optional: record a simple notification for the customer (if email captured)
    try {
      const r = reservations.find(x => x.id === id);
      const notifKey = 'notifications';
      const existing = JSON.parse(localStorage.getItem(notifKey) || '[]');
      existing.push({
        id: `notif_${Date.now()}`,
        type: 'reservation_rejected',
        to: r?.email || null,
        reservationId: id,
        message: `Your reservation on ${r?.date} at ${r?.time} was rejected${reason ? `: ${reason}` : '.'}`,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem(notifKey, JSON.stringify(existing));
    } catch {
      console.warn('Failed to record notification for reservation rejection');
    }
  };

  const filtered = useMemo(() => {
    if (filter === 'all') return reservations;
    return reservations.filter(r => (r.status || 'pending') === filter);
  }, [reservations, filter]);

  return (
    <div className="container">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin: Reservations</h1>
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
          <div className="text-2xl mb-2">📅</div>
          <p className="text-muted">
            {filter === 'all' ? 'No reservations yet.' : `No ${filter} reservations.`}
          </p>
          {filter !== 'all' && (
            <button onClick={() => setFilter('all')} className="btn btn-primary mt-4">
              View All Reservations
            </button>
          )}
        </div>
      ) : (
        <div className="card shadow">
          <div className="card-body pt-0">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Name</th>
                  <th>Guests</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td>{r.date} {r.time}</td>
                    <td>{r.name}</td>
                    <td>{r.guests}</td>
                    <td>{r.type || 'Standard'}</td>
                    <td>{r.status || 'pending'}</td>
                    <td className="text-right">
                      <div className="flex justify-end gap-05">
                        <button
                          onClick={()=>setStatus(r.id, 'approved')}
                          disabled={(r.status||'pending') !== 'pending'}
                          className={`btn btn-sm ${((r.status||'pending') !== 'pending') ? 'btn-disabled' : 'btn-success'}`}
                        >Approve</button>
                        <button
                          onClick={()=>rejectReservation(r.id)}
                          disabled={(r.status||'pending') !== 'pending'}
                          className={`btn btn-sm ${((r.status||'pending') !== 'pending') ? 'btn-disabled' : ''}`}
                        >Reject</button>
                        <button
                          onClick={()=>setStatus(r.id, 'canceled')}
                          disabled={(r.status||'pending') === 'canceled'}
                          className={`btn btn-sm ${((r.status||'pending') === 'canceled') ? 'btn-disabled' : 'btn-error'}`}
                        >Cancel</button>
                      </div>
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
