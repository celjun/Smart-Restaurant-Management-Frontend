# Smart Restaurant - Frontend

React + Vite frontend with menu, cart, reservations, admin dashboard, and an AI assistant (Phase 1: localStorage; Phase 2: API).

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Modern browser (Chrome, Firefox, Safari, Edge)

### Installation
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` (or the port Vite assigns).

### Build for Production
```bash
npm run build
npm run preview  # Test production build locally
```

### Lint
```bash
npm run lint
```

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   ├── context/          # React Context providers (Auth, Cart)
│   ├── data/             # Static menu data (seed data)
│   ├── pages/
│   │   ├── customer/     # Customer-facing pages
│   │   └── admin/        # Admin dashboard pages
│   ├── services/         # API integration layer (Phase 2)
│   ├── utils/            # Shared formatters (currency, dates)
│   ├── App.jsx           # Main app component with routing
│   └── index.css         # Global styles + custom CSS toolkit
```

---

## 👤 Default Accounts (Phase 1 - Development)

### Admin Account
- **Email:** `admin@restaurant.com`
- **Password:** `admin123`

### Customer Account
- Sign up at `/signup` to create a new customer account

**⚠️ Phase 2:** Replace with real authentication and hashed passwords.

---

## 🎯 Features

### Customer Features
- ✅ Browse menu with filters (category, dietary, price)
- ✅ Add items to cart
- ✅ Choose delivery or pickup
- ✅ Checkout with simulated payment
- ✅ Make reservations
- ✅ AI assistant for recommendations and queries

### Admin Features
- ✅ Dashboard with analytics
- ✅ Manage menu items (CRUD)
- ✅ View and update order status
- ✅ Approve/reject reservations

---

## 🔄 Phase 2 Migration Guide (Backend Integration)

**Phase 1** uses localStorage for all data. **Phase 2** will connect to a REST API.

### Code Comments for Teammates
Throughout the codebase, look for:
- **`PHASE 1:`** Current implementation (localStorage)
- **`PHASE 2 TODO:`** Where to add backend API calls
- **`@teammate:`** Specific guidance for integration

### Key Integration Points:

#### 1. Authentication (`src/context/AuthenticationContext.jsx`)
- Replace `signup()`, `login()`, `logout()` with API calls
- Add `GET /api/auth/me` to restore session
- Implement JWT or session cookies

#### 2. Cart & Orders (`src/context/CartContext.jsx`)
- Replace `placeOrder()` with `POST /api/orders`
- Backend validates stock and calculates totals

#### 3. Menu Items
- Customer: `GET /api/menu-items`
- Admin: `POST/PATCH/DELETE /api/menu-items`

#### 4. Reservations
- Customer: `POST/GET /api/reservations`
- Admin: `GET/PATCH /api/reservations` (approve/reject)

#### 5. AI Assistant (`src/components/AIAssistant.jsx`)
- Replace `processQuery()` with `POST /api/ai/chat`
- See `src/services/ai.js` for API stubs

---

## 🛠️ Debugging Tips

### localStorage Data
Open DevTools → Application → Local Storage

**Keys:**
- `currentUser` - Logged-in user
- `users` - All registered users
- `cart`, `orders`, `reservations`, `menuItems`

### Clear All Data
```javascript
localStorage.clear()
location.reload()
```

---

## 🤝 Collaboration Workflow

### Git Workflow
1. Clone the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "Add feature"`
4. Push and open a Pull Request

### Branch Naming
- `feature/feature-name` - New features
- `fix/bug-name` - Bug fixes
- `refactor/component-name` - Refactoring

---

## 📝 Notes

- Phase 1 is fully functional with localStorage
- All UI pages are complete and styled
- Zero ESLint warnings
- Ready for backend integration (Phase 2)

---

**Happy coding! 🚀**
