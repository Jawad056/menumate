# MenuMate – Digital Restaurant Menu & Online Ordering

Full-stack app: **FastAPI + SQLAlchemy + SQLite** backend, **React + Vite + TypeScript + Tailwind** frontend.
Customers browse a live menu, order (Cash on Delivery) and track orders; admins manage menu, categories, orders and customers.

## Features
- **Customer site:** home, searchable/filterable/sortable menu (category, veg/non-veg, price, popularity), food details, cart with tax, checkout, order tracking with status stepper, register/login (JWT), profile + order history, favourites, QR menu page, print receipt, WhatsApp button, dark/light mode, skeletons, empty states, toasts, page transitions.
- **Admin dashboard (`/admin`):** real-DB stats, revenue chart, popular dishes, recent orders; menu item CRUD with image upload; category CRUD; order search / filter / status update / cancel; customers with order history. Role-based: only `admin` users can call admin APIs.
- **Security:** bcrypt hashing, JWT, prices & totals calculated on the server (client prices ignored), Pydantic validation, CORS from env, secrets in `.env`.

## Tech stack
Python 3.12+, FastAPI, SQLAlchemy 2, SQLite, Pydantic v2, PyJWT, bcrypt, Uvicorn · React 18, Vite, TypeScript, Tailwind 3, Framer Motion, Lucide, React Router 6, Axios, Recharts, react-hot-toast, qrcode.react.

## Run on Windows 10/11
**Prerequisites:** Python 3.12+ and Node.js 18+ (LTS).

### 1) Backend
```
cd MenuMate\backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python seed.py
uvicorn app.main:app --reload --port 8000
```
(PowerShell "scripts disabled" error on activate? Run `Set-ExecutionPolicy -Scope Process Bypass` first, or use CMD.)
API: http://localhost:8000 · Swagger UI: http://localhost:8000/docs

> `python seed.py` **drops and recreates** all tables, then inserts demo data. Re-run it any time to reset.

### 2) Frontend (new terminal)
```
cd MenuMate\frontend
npm install
copy .env.example .env
npm run dev
```
Open http://localhost:5173

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin (`/admin/login`) | admin@menumate.pk | Admin@123 |
| Customer | customer@menumate.pk | Customer@123 |

Seed data: 7 categories, 23 dishes (PKR), 10 users, 40 orders over ~17 days (so dashboard charts are populated).

## How to test (demo script)
1. **Menu:** search "chicken", filter Veg, sort by price.
2. Open a dish → add to cart → **Cart** → **Checkout** → place order → note the order number on the tracking page.
3. Register a new account, log in, place another order, check **Profile → Order history**; try the ♥ favourites.
4. `/admin/login` as admin → **Orders** → open your order → set *Confirmed → Preparing → Ready → Delivered*; refresh the customer tracking page.
5. **Menu Items** → add a dish with an uploaded image, toggle availability/featured. **Dashboard** reflects real data.
6. `/qr` for the QR menu; **Print receipt** on any order page.

## Structure
```
MenuMate/
├── backend/
│   ├── app/{main.py, database.py, models/, schemas/, routers/, services/, dependencies/, utils/}
│   ├── uploads/  requirements.txt  seed.py  .env.example
├── frontend/src/{components, pages (+admin), layouts, context, services, types, App.tsx}
├── README.md  .gitignore
```

## Database
`users(id, full_name, email, phone, hashed_password, role, created_at)` ·
`categories(id, name, description, image)` ·
`menu_items(id, name, description, price, image, category_id→categories, ingredients, is_available, is_featured, food_type, created_at)` ·
`orders(id, order_number, user_id→users?, customer_name, phone, email, delivery_address, subtotal, tax, total, payment_method, status, notes, created_at)` ·
`order_items(id, order_id→orders, menu_item_id→menu_items?, item_name, quantity, price, subtotal)` ·
`favorites(id, user_id→users, menu_item_id→menu_items)` (extra table for the wishlist).
`order_items.item_name` is a snapshot so order history survives deleting a dish.

## API endpoints (prefix `/api`)
| Group | Endpoints |
|---|---|
| auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/admin-login` · `GET /auth/me` |
| users | `PUT /users/me` · `GET /users/me/favorites` · `POST/DELETE /users/me/favorites/{id}` |
| categories | `GET /categories` · `POST` · `PUT /{id}` · `DELETE /{id}` (writes = admin) |
| menu | `GET /menu?q&category_id&food_type&sort&featured&limit` · `GET /menu/{id}` · `POST` · `PUT /{id}` · `DELETE /{id}` · `POST /menu/upload` (admin) |
| orders | `GET /orders/config` · `POST /orders` (guest or logged in) · `GET /orders/my` · `GET /orders/track/{number}` · `POST /orders/{number}/cancel` |
| admin | `GET /admin/orders?status&q` · `GET /admin/orders/{id}` · `PATCH /admin/orders/{id}/status` · `GET /admin/customers` · `GET /admin/customers/{id}` |
| dashboard | `GET /dashboard/stats` · `GET /dashboard/revenue?days=` · `GET /dashboard/popular` |

## Configuration
`backend/.env`: `SECRET_KEY` (change it!), `ACCESS_TOKEN_EXPIRE_MINUTES`, `DATABASE_URL`, `CORS_ORIGINS`, `TAX_RATE` (default 0.05).
`frontend/.env`: `VITE_API_URL`, `VITE_WHATSAPP_NUMBER`.

## Notes
- Food photos load from Unsplash; if one fails (or you're offline) a styled fallback is shown. Replace any image via Admin → Menu Items → Upload.
- Guest order tracking uses the order number as the lookup key; a production system should add phone/OTP verification.
