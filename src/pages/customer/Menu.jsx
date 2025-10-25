import React, { useState, useEffect } from "react";
import { useCart } from "../../context/CartContext";
import menuItems from "../../data/menuItems";
import { formatCurrency } from "../../utils/format.js";

/**
 * Menu Page - Browse and filter menu items
 * 
 * PHASE 1: Loads menu from localStorage (synced with AdminMenu)
 * PHASE 2 (Backend Integration):
 * - Replace localStorage with GET /api/menu-items
 * - Add real-time availability updates (WebSocket or polling)
 * - Implement server-side filtering for better performance with large menus
 * 
 * @teammate: Main integration is useEffect - replace with API fetch
 */
const Menu = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [dietary, setDietary] = useState("All");
  const [priceRange, setPriceRange] = useState("All");
  const [sourceItems, setSourceItems] = useState([]);
  const { addToCart } = useCart();

  // Categories matching the requirements
  const categories = ["Starters", "Mains", "Desserts", "Beverages"];
  
  // Initialize menu items from localStorage or static data
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('menuItems'));
      if (Array.isArray(stored) && stored.length > 0) {
        setSourceItems(stored);
      } else {
        // Initialize localStorage with static menu items if empty
        const initialItems = menuItems.map(item => ({ ...item, available: true }));
        localStorage.setItem('menuItems', JSON.stringify(initialItems));
        setSourceItems(initialItems);
      }
    } catch {
      setSourceItems(menuItems);
    }
  }, []);

  // Filter items based on search, category, dietary restrictions, and price, and availability
  const filteredItems = sourceItems.filter((item) => {
    // Search match (name, description, or ingredients)
    const matchSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.ingredients && item.ingredients.some(ing => 
        ing.toLowerCase().includes(searchTerm.toLowerCase())
      ));

    // Category match
  const matchCategory = category === "All" || item.category === category;

    // Dietary restrictions match
    const matchDietary = dietary === "All" || 
      (item.dietary && item.dietary.some(diet => 
        diet.toLowerCase().includes(dietary.toLowerCase())
      ));

    // Price range match
    const matchPrice =
      priceRange === "All" ||
      (priceRange === "Under $10" && item.price < 10) ||
      (priceRange === "$10 - $20" && item.price >= 10 && item.price <= 20) ||
      (priceRange === "Over $20" && item.price > 20);

    // treat missing available as true
    const isAvailable = item.available !== false;
    return matchSearch && matchCategory && matchDietary && matchPrice && isAvailable;
  });

  return (
    <div className="container">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-semibold mb-2">Our Menu</h1>
        <p className="text-muted">Discover our carefully curated selection of dishes</p>
      </div>

      {/* Search and Filters */}
      <div className="card shadow mb-6">
        <div className="card-body">
          <div className="grid grid-cols-2 gap-1" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <label className="form-control">
              <div className="label"><span className="label-text">Search Menu</span></div>
              <input
                type="text"
                placeholder="Search dishes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
              />
            </label>

            <label className="form-control">
              <div className="label"><span className="label-text">Category</span></div>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)} 
                className="select"
              >
                <option value="All">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>

            <label className="form-control">
              <div className="label"><span className="label-text">Dietary Restrictions</span></div>
              <select 
                value={dietary} 
                onChange={(e) => setDietary(e.target.value)} 
                className="select"
              >
                <option value="All">All Options</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Gluten-Free">Gluten-Free</option>
                <option value="Dairy-Free">Dairy-Free</option>
              </select>
            </label>

            <label className="form-control">
              <div className="label"><span className="label-text">Price Range</span></div>
              <select 
                value={priceRange} 
                onChange={(e) => setPriceRange(e.target.value)} 
                className="select"
              >
                <option value="All">All Prices</option>
                <option value="Under $10">Under $10</option>
                <option value="$10 - $20">$10 - $20</option>
                <option value="Over $20">Over $20</option>
              </select>
            </label>
          </div>

          {/* Active Filters Summary */}
          {(searchTerm || category !== "All" || dietary !== "All" || priceRange !== "All") && (
            <div className="flex items-center gap-05 mt-4 flex-wrap">
              <span className="text-sm text-muted">Active filters:</span>
              {searchTerm && <span className="badge badge-primary">{searchTerm}</span>}
              {category !== "All" && <span className="badge badge-primary">{category}</span>}
              {dietary !== "All" && <span className="badge badge-primary">{dietary}</span>}
              {priceRange !== "All" && <span className="badge badge-primary">{priceRange}</span>}
              <button
                onClick={() => {
                  setSearchTerm("");
                  setCategory("All");
                  setDietary("All");
                  setPriceRange("All");
                }}
                className="btn btn-ghost btn-sm text-xs"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted">
          Showing <span className="font-semibold text-primary">{filteredItems.length}</span> {filteredItems.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {/* Menu List */}
      {filteredItems.length === 0 ? (
        <div className="card shadow text-center p-6">
          <div className="text-2xl mb-2">🍽️</div>
          <p className="text-muted mb-4">No menu items found matching your criteria.</p>
          <button
            onClick={() => {
              setSearchTerm("");
              setCategory("All");
              setDietary("All");
              setPriceRange("All");
            }}
            className="btn btn-primary"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-auto-fit-lg gap-1">
          {filteredItems.map((item) => (
            <div key={item.id} className="card shadow">
              <div className="card-body">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h2 className="card-title">{item.name}</h2>
                    <p className="text-xs text-muted">{item.category}</p>
                  </div>
                  <div className="badge badge-lg badge-primary">{formatCurrency(item.price)}</div>
                </div>

                {item.description && (
                  <p className="text-sm mb-3">{item.description}</p>
                )}

                {item.ingredients && item.ingredients.length > 0 && (
                  <div className="text-xs mb-3">
                    <p className="font-semibold text-muted mb-1">Ingredients:</p>
                    <p className="text-muted">{item.ingredients.join(", ")}</p>
                  </div>
                )}

                {item.dietary && item.dietary.length > 0 && (
                  <div className="flex flex-wrap gap-05 mb-3">
                    {item.dietary.map((diet) => (
                      <span key={diet} className="badge text-xs">{diet}</span>
                    ))}
                  </div>
                )}

                <div className="mt-auto">
                  <button onClick={() => addToCart(item)} className="btn btn-primary w-full">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Menu;