import React, { useEffect, useMemo, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthenticationContext";

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    const os = JSON.parse(localStorage.getItem("orders") || "[]");
    const rs = JSON.parse(localStorage.getItem("reservations") || "[]");
    setOrders(os);
    setReservations(rs);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const todayISO = useMemo(() => new Date().toISOString().split("T")[0], []);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total ?? o.subtotal ?? 0)), 0);
    const lastOrderAt = orders.length ? orders[orders.length - 1].createdAt : null;

    const totalReservations = reservations.length;
    const upcomingReservations = reservations.filter(r => (r.date ?? "") >= todayISO).length;

    return { totalOrders, totalRevenue, lastOrderAt, totalReservations, upcomingReservations };
  }, [orders, reservations, todayISO]);

  const recentOrders = useMemo(() => {
    const list = [...orders].sort((a,b) => new Date(b.createdAt||0) - new Date(a.createdAt||0));
    return list.slice(0,5);
  }, [orders]);

  const recentReservations = useMemo(() => {
    const list = [...reservations].sort((a,b) => new Date(`${b.date||''} ${b.time||'00:00'}`) - new Date(`${a.date||''} ${a.time||'00:00'}`));
    return list.slice(0,5);
  }, [reservations]);

  const currency = (n) => `$${Number(n||0).toFixed(2)}`;

  // Analytics: Orders per day (last 7 days) and popular items
  const sevenDayAnalytics = useMemo(() => {
    if (!orders?.length) return { days: [], byDate: [], popular: [] };

    const fmtDate = (d) => {
      const yy = d.getFullYear();
      const mm = String(d.getMonth()+1).padStart(2,'0');
      const dd = String(d.getDate()).padStart(2,'0');
      return `${yy}-${mm}-${dd}`;
    };

    // Build last 7 days range (including today)
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0,0,0,0);
      d.setDate(d.getDate() - (6 - i));
      return fmtDate(d);
    });

    const byDateMap = new Map(days.map(d => [d, { date: d, orders: 0, revenue: 0 }]));

    for (const o of orders) {
      const dt = o.createdAt ? new Date(o.createdAt) : null;
      if (!dt || isNaN(dt)) continue;
      dt.setHours(0,0,0,0);
      const key = fmtDate(dt);
      if (byDateMap.has(key)) {
        const rec = byDateMap.get(key);
        rec.orders += 1;
        rec.revenue += Number(o.total ?? o.subtotal ?? 0);
      }
    }

    const byDate = days.map(d => byDateMap.get(d));

    // Popular items across all orders
    const itemAgg = new Map();
    for (const o of orders) {
      for (const it of (o.items || [])) {
        const key = `${it.id}::${it.name}`;
        const cur = itemAgg.get(key) || { id: it.id, name: it.name, qty: 0, revenue: 0 };
        cur.qty += Number(it.quantity || 0);
        cur.revenue += Number(it.price || 0) * Number(it.quantity || 0);
        itemAgg.set(key, cur);
      }
    }
    const popular = Array.from(itemAgg.values())
      .sort((a,b) => b.qty - a.qty || b.revenue - a.revenue)
      .slice(0, 5);

    return { days, byDate, popular };
  }, [orders]);

  return (
    <div className="container">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <button onClick={loadData} className="btn btn-sm">Refresh</button>
      </div>

      {user && user.role !== 'admin' && (
        <div className="alert mb-4">
          You are not logged in as an admin. Some data or actions may be restricted.
        </div>
      )}

      {loading ? (
        <div>Loading…</div>
      ) : (
        <>
          {/* Stats */}
          <div className="mb-6 grid grid-auto-fit gap-1">
            <div className="card shadow">
              <div className="card-body">
                <div className="card-title">Total Orders</div>
                <div className="text-xl font-semibold">{stats.totalOrders}</div>
              </div>
            </div>
            <div className="card shadow">
              <div className="card-body">
                <div className="card-title">Total Revenue</div>
                <div className="text-xl font-semibold text-success">{currency(stats.totalRevenue)}</div>
              </div>
            </div>
            <div className="card shadow">
              <div className="card-body">
                <div className="card-title">Reservations</div>
                <div className="text-xl font-semibold">{stats.totalReservations}</div>
              </div>
            </div>
            <div className="card shadow">
              <div className="card-body">
                <div className="card-title">Upcoming Reservations</div>
                <div className="text-xl font-semibold">{stats.upcomingReservations}</div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="mb-8 grid grid-auto-fit-lg gap-1">
            <Link to="/admin/menu" className="card shadow no-underline inherit-color">
              <div className="card-body">
                <div className="card-title">Manage Menu</div>
                <div className="text-muted text-sm">Add, edit, or remove items</div>
              </div>
            </Link>
            <Link to="/admin/orders" className="card shadow no-underline inherit-color">
              <div className="card-body">
                <div className="card-title">Manage Orders</div>
                <div className="text-muted text-sm">Review and fulfill orders</div>
              </div>
            </Link>
            <Link to="/admin/reservations" className="card shadow no-underline inherit-color">
              <div className="card-body">
                <div className="card-title">Manage Reservations</div>
                <div className="text-muted text-sm">View upcoming bookings</div>
              </div>
            </Link>
          </div>

          {/* Recent Orders */}
          <div className="mb-8">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent Orders</h2>
              <Link to="/admin/orders" className="text-primary text-sm">View all</Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="text-muted">No orders yet.</div>
            ) : (
              <div className="card shadow">
                <div className="card-body pt-0">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Created</th>
                        <th>Items</th>
                        <th className="text-right">Total</th>
                        <th>Method</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map(o => (
                        <tr key={o.id}>
                          <td>{o.id}</td>
                          <td>{o.createdAt ? new Date(o.createdAt).toLocaleString() : '-'}</td>
                          <td>{o.items?.map(i => i.name).join(', ')}</td>
                          <td className="text-right">{currency(o.total ?? o.subtotal)}</td>
                          <td>{o.orderMethod || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Recent Reservations */}
          <div className="mb-8">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent Reservations</h2>
              <Link to="/admin/reservations" className="text-primary text-sm">View all</Link>
            </div>
            {recentReservations.length === 0 ? (
              <div className="text-muted">No reservations yet.</div>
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
                      </tr>
                    </thead>
                    <tbody>
                      {recentReservations.map(r => (
                        <tr key={r.id || `${r.name}-${r.date}-${r.time}` }>
                          <td>{r.date} {r.time}</td>
                          <td>{r.name}</td>
                          <td>{r.guests}</td>
                          <td>{r.type || r.status || 'Standard'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Analytics: Orders per day (7d) and Popular Items */}
          <div className="mb-8 grid gap-1">
            <div className="card shadow">
              <div className="card-body">
                <h2 className="card-title">Orders (Last 7 Days)</h2>
                <table className="table mt-2">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Orders</th>
                      <th className="text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sevenDayAnalytics.byDate.map(row => (
                      <tr key={row.date}>
                        <td>{row.date}</td>
                        <td>{row.orders}</td>
                        <td className="text-right">{currency(row.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card shadow">
              <div className="card-body">
                <h2 className="card-title">Popular Menu Items</h2>
                {sevenDayAnalytics.popular.length === 0 ? (
                  <div className="text-muted mt-2">No items ordered yet.</div>
                ) : (
                  <table className="table mt-2">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th className="text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sevenDayAnalytics.popular.map(it => (
                        <tr key={it.id + it.name}>
                          <td>{it.name}</td>
                          <td>{it.qty}</td>
                          <td className="text-right">{currency(it.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
