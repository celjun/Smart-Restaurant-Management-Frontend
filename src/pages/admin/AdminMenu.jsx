import React, { useEffect, useMemo, useState } from "react";
import staticMenuItems from "../../data/menuItems";
import { formatCurrency } from "../../utils/format.js";

/**
 * AdminMenu - CRUD operations for menu items
 * 
 * PHASE 1: Syncs menu items to localStorage (shared with customer Menu page)
 * PHASE 2 (Backend Integration):
 * - Replace localStorage with REST API:
 *   - GET /api/menu-items (load menu)
 *   - POST /api/menu-items (create item)
 *   - PATCH /api/menu-items/:id (update item)
 *   - DELETE /api/menu-items/:id (delete item)
 * - Add image upload for menu item photos
 * - Implement batch operations (enable/disable multiple items)
 * 
 * @teammate: Replace save() function with API calls to your menu endpoints
 */
const defaultCategories = ["Starters", "Mains", "Desserts", "Beverages"];

export default function AdminMenu() {
  const [items, setItems] = useState([]);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [form, setForm] = useState({
    name: "",
    category: "Mains",
    price: "",
    description: "",
    ingredients: "",
    dietary: "",
    available: true,
  });

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("menuItems") || "null");
    if (Array.isArray(stored) && stored.length > 0) {
      setItems(stored);
    } else {
      // Initialize with static menu items if localStorage is empty
      const initialItems = staticMenuItems.map(item => ({ ...item, available: true }));
      setItems(initialItems);
      localStorage.setItem("menuItems", JSON.stringify(initialItems));
    }
  }, []);

  const save = (next) => {
    setItems(next);
    localStorage.setItem("menuItems", JSON.stringify(next));
  };

  const resetForm = () => {
    setForm({ name: "", category: "Mains", price: "", description: "", ingredients: "", dietary: "", available: true });
    setEditingIndex(-1);
  };

  const parseList = (text) => text.split(",").map(s => s.trim()).filter(Boolean);

  const handleSubmit = (e) => {
    e.preventDefault();
    const priceNum = Number(form.price);
    if (!form.name.trim() || !form.category || Number.isNaN(priceNum)) return;
    const nextItem = {
      id: editingIndex >= 0 ? items[editingIndex].id : Date.now(),
      name: form.name.trim(),
      category: form.category,
      price: priceNum,
      description: form.description.trim(),
      ingredients: parseList(form.ingredients),
      dietary: parseList(form.dietary),
      available: !!form.available,
    };
    if (editingIndex >= 0) {
      const next = items.slice();
      next[editingIndex] = nextItem;
      save(next);
    } else {
      save([...(items||[]), nextItem]);
    }
    resetForm();
  };

  const edit = (idx) => {
    const it = items[idx];
    setEditingIndex(idx);
    setForm({
      name: it.name,
      category: it.category,
      price: String(it.price),
      description: it.description || "",
      ingredients: (it.ingredients || []).join(", "),
      dietary: (it.dietary || []).join(", "),
      available: it.available !== false,
    });
  };

  const remove = (idx) => {
    if (!window.confirm("Delete this item?")) return;
    const next = items.slice();
    next.splice(idx, 1);
    save(next);
    if (editingIndex === idx) resetForm();
  };

  // removed unused toggleAvailability (use toggleAvail instead)

  const toggleAvail = (idx) => {
    const next = items.slice();
    const current = next[idx];
    next[idx] = { ...current, available: current.available === false ? true : false };
    save(next);
  };

  const categories = useMemo(() => defaultCategories, []);

  return (
    <div className="container">
      <h1 className="text-2xl font-semibold mb-4">Admin: Menu Management</h1>

      <div className="mb-6 grid grid-auto-fit-xl gap-1">
        {/* Form */}
        <form onSubmit={handleSubmit} className="card shadow">
          <div className="card-body">
            <h2 className="card-title">
              {editingIndex >= 0 ? "Edit Item" : "Add New Item"}
            </h2>

            <div className="form-control">
              <label className="label"><span className="label-text">Name *</span></label>
              <input className="input" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-075">
              <div className="form-control">
                <label className="label"><span className="label-text">Category *</span></label>
                <select className="select" value={form.category} onChange={e=>setForm({...form, category: e.target.value})}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text">Price (USD) *</span></label>
                <input type="number" step="0.01" className="input" value={form.price} onChange={e=>setForm({...form, price: e.target.value})} />
              </div>
            </div>

            <div className="form-control">
              <label className="label"><span className="label-text">Description</span></label>
              <textarea rows={3} className="textarea" value={form.description} onChange={e=>setForm({...form, description: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-075">
              <div className="form-control">
                <label className="label"><span className="label-text">Ingredients (comma-separated)</span></label>
                <input className="input" value={form.ingredients} onChange={e=>setForm({...form, ingredients: e.target.value})} />
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text">Dietary tags (comma-separated)</span></label>
                <input className="input" value={form.dietary} onChange={e=>setForm({...form, dietary: e.target.value})} />
              </div>
            </div>

            <div className="form-control flex items-center gap-05">
              <input id="available" type="checkbox" checked={!!form.available} onChange={e=>setForm({...form, available: e.target.checked})} />
              <label htmlFor="available" className="label-text">Available</label>
            </div>

            <div className="flex gap-05 mt-2">
              <button type="submit" className="btn btn-primary">{editingIndex >= 0 ? 'Save Changes' : 'Add Item'}</button>
              {editingIndex >= 0 && (
                <button type="button" onClick={resetForm} className="btn btn-outline">Cancel</button>
              )}
            </div>
          </div>
        </form>

        {/* List */}
        <div className="card shadow">
          <div className="card-body">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="card-title">Menu Items</h2>
              <button onClick={()=>localStorage.removeItem('menuItems') || setItems([])} className="btn btn-outline btn-sm">Clear All</button>
            </div>
            {(!items || items.length === 0) ? (
              <div className="text-muted">No items yet. Add your first item using the form.</div>
            ) : (
              <div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th className="text-right">Price</th>
                      <th>Available</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, idx) => (
                      <tr key={it.id}>
                        <td>{it.name}</td>
                        <td>{it.category}</td>
                        <td className="text-right">{formatCurrency(Number(it.price))}</td>
                        <td>
                          <button onClick={()=>toggleAvail(idx)} className={`btn btn-sm ${it.available === false ? 'btn-error' : 'btn-success'}`}>
                            {it.available === false ? 'Unavailable' : 'Available'}
                          </button>
                        </td>
                        <td className="text-right">
                          <div className="flex gap-05 justify-end">
                            <button onClick={()=>edit(idx)} className="btn btn-sm">Edit</button>
                            <button onClick={()=>remove(idx)} className="btn btn-error btn-sm">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
 }