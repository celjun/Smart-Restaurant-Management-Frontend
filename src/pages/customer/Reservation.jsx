import React, { useState, useEffect, useContext, useCallback } from "react";
import { AuthContext } from "../../context/AuthenticationContext";

/**
 * Reservation Page - Create and manage table reservations
 * 
 * PHASE 1: Stores reservations in localStorage
 * PHASE 2 (Backend Integration):
 * - Replace localStorage with POST /api/reservations (create)
 * - GET /api/reservations (fetch user's reservations)
 * - PATCH /api/reservations/:id (cancel by customer)
 * - Backend should enforce capacity limits and prevent double bookings
 * - Add email/SMS notifications when status changes
 * 
 * @teammate: Key integration points:
 * 1. handleSubmit - POST new reservation
 * 2. loadMyReservations - GET user's reservations
 * 3. cancelReservation - PATCH to cancel
 */
export default function Reservation() {
  const todayISO = new Date().toISOString().split("T")[0];
  const { user } = useContext(AuthContext);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [reservationType, setReservationType] = useState("Standard");
  const [eventDetails, setEventDetails] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);
  const [myReservations, setMyReservations] = useState([]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    // Prefill from logged-in user
    if (user) {
      setName((prev) => prev || user.name || "");
      setEmail((prev) => prev || user.email || "");
    }
  }, []);

  useEffect(() => {
    // Keep form synced if user changes during session
    if (user) {
      setName((prev) => prev || user.name || "");
      setEmail((prev) => prev || user.email || "");
    }
  }, [user]);

  const loadMyReservations = useCallback(() => {
    const all = JSON.parse(localStorage.getItem("reservations") || "[]");
    if (!user?.email) {
      setMyReservations([]);
      return;
    }
    const mine = all.filter((r) => r.userEmail === user.email || r.email === user.email);
    mine.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    setMyReservations(mine);
  }, [user?.email]);

  useEffect(() => {
    loadMyReservations();
    const onStorage = (e) => {
      if (e.key === "reservations") loadMyReservations();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [loadMyReservations]);

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = "Name is required.";
    if (!date) errs.date = "Date is required.";
    else if (new Date(date) < new Date(todayISO)) errs.date = "Date cannot be in the past.";
    if (!time) errs.time = "Time is required.";
    const g = parseInt(guests, 10);
    if (Number.isNaN(g) || g < 1) errs.guests = "Guests must be at least 1.";
    if (g > 50) errs.guests = "For parties larger than 50, please contact us.";
    if (reservationType !== "Standard" && !eventDetails.trim()) errs.eventDetails = "Please describe the event.";
    if (email && !/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const saveReservation = (reservation) => {
    const key = "reservations";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push(reservation);
    localStorage.setItem(key, JSON.stringify(existing));
    loadMyReservations();
  };

  const notifyConfirmed = (reservation) => {
    setSuccess(
      `Reservation request submitted — ID: ${reservation.id}. Status: pending. We'll notify you once it's approved or rejected.`
    );
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Reservation Request Submitted", {
        body: `Request ${reservation.id} for ${reservation.date} at ${reservation.time} is pending approval.`,
      });
    } else {
      console.log("Simulated notification sent:", reservation);
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setSuccess(null);
    if (!validate()) {
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      return;
    }

    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 600));

      const reservation = {
        id: `res_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        date,
        time,
        guests: parseInt(guests, 10),
        type: reservationType,
        eventDetails: eventDetails.trim() || null,
        status: "pending",
        userEmail: user?.email || null,
        createdAt: new Date().toISOString(),
      };

      saveReservation(reservation);
      notifyConfirmed(reservation);

      // clear form (keep date as today/default)
      setName("");
      setEmail("");
      setPhone("");
      setDate(todayISO);
      setTime("");
      setGuests(2);
      setReservationType("Standard");
      setEventDetails("");
      setErrors({});
    } catch (err) {
      console.error("Failed to save reservation:", err);
      setErrors({ submit: "Failed to save reservation. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const isFormValid = () => {
    return (
      name.trim() &&
      date &&
      time &&
      !Number.isNaN(parseInt(guests, 10)) &&
      (reservationType === "Standard" || eventDetails.trim())
    );
  };

  const cancelReservation = (id) => {
    const all = JSON.parse(localStorage.getItem("reservations") || "[]");
    const next = all.map((r) =>
      r.id === id && (r.status === "pending" || r.status === "approved")
        ? { ...r, status: "canceled", canceledAt: new Date().toISOString(), canceledBy: "customer" }
        : r
    );
    localStorage.setItem("reservations", JSON.stringify(next));
    loadMyReservations();
  };

  const statusBadge = (s) => {
    const status = s || "pending";
    const cls =
      status === "approved"
        ? "badge-success"
        : status === "rejected"
        ? "badge-error"
        : status === "canceled"
        ? "badge-neutral"
        : "badge-primary";
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    return <span className={`badge ${cls}`}>{label}</span>;
  };

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-semibold mb-2">Reserve a Table</h1>
        <p className="text-muted">Book your dining experience with us</p>
      </div>

      {success && (
        <div role="alert" className="alert alert-success mb-4">
          <span className="flex-1">{success}</span>
          <button onClick={() => setSuccess(null)} className="btn btn-sm">
            Dismiss
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card shadow mb-8">
        <div className="card-body">
          <h2 className="card-title mb-4">Reservation Details</h2>

          {errors.submit && (
            <div className="alert alert-error mb-4">
              <span>{errors.submit}</span>
            </div>
          )}

          <div className="form-control">
            <label className="label">
              <span className="label-text">Full name *</span>
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`input ${errors.name ? "input-error" : ""}`}
              placeholder="John Doe"
            />
            {errors.name && <div className="text-xs text-error mt-2">{errors.name}</div>}
          </div>

          <div className="grid grid-cols-3 gap-1">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Date *</span>
              </label>
              <input
                type="date"
                min={todayISO}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`input ${errors.date ? "input-error" : ""}`}
              />
              {errors.date && <div className="text-xs text-error mt-2">{errors.date}</div>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Time *</span>
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={`input ${errors.time ? "input-error" : ""}`}
              />
              {errors.time && <div className="text-xs text-error mt-2">{errors.time}</div>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Guests *</span>
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className={`input ${errors.guests ? "input-error" : ""}`}
              />
              {errors.guests && <div className="text-xs text-error mt-2">{errors.guests}</div>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Contact email</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`input ${errors.email ? "input-error" : ""}`}
                placeholder="you@example.com"
              />
              {errors.email && <div className="text-xs text-error mt-2">{errors.email}</div>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Phone (optional)</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Reservation type</span>
            </label>
            <select
              value={reservationType}
              onChange={(e) => setReservationType(e.target.value)}
              className="select"
            >
              <option value="Standard">Standard Dining</option>
              <option value="Birthday">Birthday Celebration</option>
              <option value="Corporate">Corporate Event</option>
              <option value="Other">Other / Special Event</option>
            </select>
          </div>

          {reservationType !== "Standard" && (
            <div className="form-control">
              <label className="label">
                <span className="label-text">Event details *</span>
              </label>
              <textarea
                value={eventDetails}
                onChange={(e) => setEventDetails(e.target.value)}
                rows={4}
                className={`textarea ${errors.eventDetails ? "textarea-error" : ""}`}
                placeholder="Tell us about your event (e.g., cake, AV needs, seating arrangement)"
              />
              {errors.eventDetails && (
                <div className="text-xs text-error mt-2">{errors.eventDetails}</div>
              )}
              <p className="text-xs text-muted mt-2">
                Help us prepare for your special occasion by providing any specific requirements.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between mt-4">
            <button
              type="submit"
              disabled={saving || !isFormValid()}
              className={`btn btn-primary ${saving || !isFormValid() ? "btn-disabled" : ""}`}
            >
              {saving ? "Submitting..." : "Submit Reservation"}
            </button>

            <button
              type="button"
              onClick={() => {
                setName("");
                setEmail("");
                setPhone("");
                setDate(todayISO);
                setTime("");
                setGuests(2);
                setReservationType("Standard");
                setEventDetails("");
                setErrors({});
                setSuccess(null);
              }}
              className="btn btn-ghost btn-sm"
            >
              Clear Form
            </button>
          </div>
        </div>
      </form>

      {user?.email && (
        <div>
          <h2 className="text-xl font-semibold mb-4">My Reservations</h2>
          {myReservations.length === 0 ? (
            <div className="card shadow text-center p-6">
              <div className="text-2xl mb-2">📅</div>
              <p className="text-muted">You have no reservations yet.</p>
              <p className="text-sm text-muted mt-2">Book your first table above to get started!</p>
            </div>
          ) : (
            <div className="card shadow">
              <div className="card-body pt-0">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="text-xs">ID</th>
                      <th>When</th>
                      <th>Guests</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Details</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myReservations.map((r) => (
                      <tr key={r.id}>
                        <td className="text-xs text-muted">{r.id.split('_')[1]}</td>
                        <td className="font-semibold">
                          {r.date} <span className="text-muted">@</span> {r.time}
                        </td>
                        <td>{r.guests}</td>
                        <td className="text-sm">{r.type || "Standard"}</td>
                        <td>{statusBadge(r.status)}</td>
                        <td className="text-xs text-muted" style={{ maxWidth: '200px' }}>
                          {r.status === "rejected" && r.rejectedReason ? (
                            <span className="text-error" title={r.rejectedReason}>
                              Reason: {r.rejectedReason.length > 30 ? r.rejectedReason.substring(0, 30) + '...' : r.rejectedReason}
                            </span>
                          ) : r.eventDetails ? (
                            <span title={r.eventDetails}>
                              {r.eventDetails.length > 30 ? r.eventDetails.substring(0, 30) + '...' : r.eventDetails}
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="text-right">
                          <button
                            onClick={() => cancelReservation(r.id)}
                            disabled={!["pending", "approved"].includes(r.status || "pending")}
                            className={`btn btn-sm ${
                              !["pending", "approved"].includes(r.status || "pending")
                                ? "btn-disabled"
                                : "btn-error"
                            }`}
                          >
                            Cancel
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}