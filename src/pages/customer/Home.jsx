import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="container">
      {/* Hero Section */}
      <section className="text-center mb-8" style={{ paddingTop: '3rem' }}>
        <h1 className="text-2xl font-semibold mb-4">Welcome to Smart Restaurant</h1>
        <p className="text-lg text-muted mb-6" style={{ maxWidth: '600px', margin: '0 auto 1.5rem' }}>
          Experience the finest dining with our carefully curated menu. 
          Order online, reserve a table, or dine in—your perfect meal awaits.
        </p>
        <div className="flex justify-center gap-1">
          <Link to="/menu" className="btn btn-primary">View Menu</Link>
          <Link to="/reservation" className="btn btn-outline">Reserve a Table</Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-center mb-6">Why Choose Us</h2>
        <div className="grid grid-auto-fit-lg gap-1">
          <div className="card shadow">
            <div className="card-body text-center">
              <div className="text-2xl mb-2">🍽️</div>
              <h3 className="card-title">Fresh Ingredients</h3>
              <p className="text-sm text-muted">
                We source the finest local ingredients to ensure every dish is fresh and flavorful.
              </p>
            </div>
          </div>
          <div className="card shadow">
            <div className="card-body text-center">
              <div className="text-2xl mb-2">⚡</div>
              <h3 className="card-title">Fast Delivery</h3>
              <p className="text-sm text-muted">
                Quick and reliable delivery service to bring your favorite meals right to your door.
              </p>
            </div>
          </div>
          <div className="card shadow">
            <div className="card-body text-center">
              <div className="text-2xl mb-2">📅</div>
              <h3 className="card-title">Easy Reservations</h3>
              <p className="text-sm text-muted">
                Book your table in seconds with our simple online reservation system.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="card shadow mb-8" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none' }}>
        <div className="card-body text-center">
          <h2 className="text-xl font-semibold mb-2" style={{ color: 'white' }}>Ready to Order?</h2>
          <p className="mb-4" style={{ color: 'rgba(255,255,255,0.9)' }}>
            Browse our menu and place your order for pickup or delivery today.
          </p>
          <Link to="/menu" className="btn" style={{ background: 'white', color: '#667eea', border: 'none' }}>
            Explore Menu
          </Link>
        </div>
      </section>
    </div>
  );
}
