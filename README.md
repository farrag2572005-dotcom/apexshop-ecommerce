# 🛍️ ApexShop — MEAN Stack E-Commerce (Sprint 01)

A complete, full-stack E-Commerce application built using the **MEAN Stack** (**M**ongoDB, **E**xpress.js, **A**ngular 22, **N**ode.js) following strict **MVC Architecture** for backend and a clean, modern English UI for frontend.

---

## 📋 Sprint 01 Requirements & Deliverables

| Requirement | Implementation Details | Status |
| :--- | :--- | :---: |
| **Backend Architecture** | Node.js + Express.js following strict **MVC** (Models, Views/Responses, Controllers, Routes) | ✅ Done |
| **Frontend Framework** | Angular (Standalone Components, Signals, Reactive Services) | ✅ Done |
| **Language** | English (Clean, modern typography & UI) | ✅ Done |
| **Categories** | Full CRUD, cover images, categorized product filtering | ✅ Done |
| **Items** | Name, description, price, **quantity** (Quantity appears **ONLY** to Manager) | ✅ Done |
| **Users** | One Manager user with secure JWT authentication and password hashing (bcrypt) | ✅ Done |
| **Public Store Pages** | Home, Item Details, Favorites (`localStorage`), Cart (`localStorage`), Buy page | ✅ Done |
| **Order Status** | `opened` (pending call confirmation) and `closed` (completed / delivered) | ✅ Done |
| **Buy & Delivery Workflow** | Phone call confirmation & cash on delivery (Clear notices & telephone triggers) | ✅ Done |
| **Manager Dashboard** | Secure portal: Overview stats, Categories CRUD, Items CRUD + Stock, Orders list + Status + Manager Notes | ✅ Done |

---

## 🔑 Default Manager Credentials

When logging into the **Manager Portal** (`/admin/login`):
- **Email:** `manager@ecommerce.com`
- **Password:** `manager123456`
- *(Or click the 1-click "Fill Demo Credentials" button on the login screen)*

---

## 🚀 How to Run the Project

### 1. Database (MongoDB)
Ensure MongoDB is running locally on default port `27017` or update `backend/.env` with your MongoDB connection string:
```bash
# mongod service running on mongodb://127.0.0.1:27017/ecommerce_db
```

### 2. Seed Demo Data (Categories, Products & Manager)
Run the seeder from the `backend/` folder:
```bash
cd backend
npm run seed
```

### 3. Start the Backend API (Port 5000)
```bash
cd backend
npm run dev
# Server running on http://localhost:5000
```

### 4. Start the Frontend Application (Port 4200)
In a separate terminal:
```bash
cd frontend
npm start
# App running on http://localhost:4200
```

---

## 🏗️ Architecture & Project Structure

```text
d:\E-Commerce-2\
│
├── backend/                       # Node-Express MVC Architecture
│   ├── config/                    # Database connection (Mongoose)
│   ├── models/                    # Mongoose Schemas (User, Category, Item, Order)
│   ├── controllers/               # Controller logic (auth, category, item, order)
│   ├── routes/                    # API Route definitions
│   ├── middlewares/               # JWT auth & role validation
│   ├── utils/                     # Seeder script with rich demo data
│   ├── server.js                  # Main Express entry point
│   └── package.json
│
└── frontend/                      # Angular Frontend (Single language: English)
    ├── src/app/
    │   ├── core/                  # Core Models, Services & AuthGuard
    │   │   ├── models/            # Category, Item, Order, User interfaces
    │   │   ├── services/          # API, Auth, Cart, Favorites, Item, Category, Order
    │   │   └── guards/            # auth.guard.ts (Manager protection)
    │   ├── shared/                # Navbar, Footer (with dynamic badge counts)
    │   ├── pages/                 # Public Storefront Pages
    │   │   ├── home/              # Browse categories, search, products grid
    │   │   ├── item-details/      # Detailed view & Add to Cart/Favorites
    │   │   ├── favorites/         # Stored in LocalStorage
    │   │   ├── cart/              # Stored in LocalStorage with qty controls
    │   │   └── buy/               # Checkout form (Phone, Address, Order notes)
    │   └── admin/                 # Protected Manager Dashboard
    │       ├── login/             # Manager login form
    │       ├── layout/            # Sidebar navigation & Topbar
    │       ├── dashboard/         # Stats overview (opened/closed orders, stock)
    │       ├── categories/        # CRUD categories
    │       ├── items/             # CRUD items (with Quantity field)
    │       └── orders/            # Orders list, details, phone trigger, status toggle & manager notes
```

---

## 🔒 Special Business Logic & Notes

1. **Item Quantity Privacy**:
   - The exact stock `quantity` is **never exposed to public users**.
   - Public APIs project only `inStock: boolean` (or hide the quantity field entirely).
   - Only authenticated requests carrying the Manager's Bearer JWT receive and can edit the `quantity` value.

2. **Cart & Favorites in LocalStorage**:
   - Items added to the cart or favorites persist across browser refreshes using `localStorage`.
   - Dynamic badge counters in the top navigation update instantly.

3. **Buy & Phone Delivery Flow**:
   - Customers provide their Name, Phone number, and Full delivery address.
   - Once submitted, order status is initialized to **`opened`**.
   - Clear instructions explain that our team will call the customer to verify order and schedule delivery.
   - In the Manager Dashboard, orders display clickable `tel:` links to call customers directly.
   - Managers can update status from **`opened`** to **`closed`** and record internal notes in **`managerNotes`**.

