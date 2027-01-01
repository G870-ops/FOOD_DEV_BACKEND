# ⚙️ QuickBite Backend API

RESTful API server for **QuickBite** built with **Node.js, Express 5, MongoDB (Mongoose), JWT, Bcrypt, Multer, and Stripe**.

## 🔗 Core Endpoints

- **Auth & Profile**:
  - `POST /api/user/register` — Register user
  - `POST /api/user/login` — Login with email & password
  - `POST /api/user/demo-login` — 1-Click HR Demo User login
  - `POST /api/user/profile` — Get authenticated user profile
  - `POST /api/user/favorite` — Toggle favorite dish
- **Food & Reviews**:
  - `GET /api/food/list` — List all food items
  - `POST /api/food/add` — Add food item (multipart image upload)
  - `POST /api/food/update` — Update food details
  - `POST /api/food/remove` — Remove food item
  - `POST /api/food/review` — Add customer rating & review
- **Cart & Orders**:
  - `POST /api/cart/add` | `/remove` | `/get` — Persistent user cart
  - `POST /api/order/place` — Create Stripe Checkout session
  - `POST /api/order/place-cod` — Place Cash on Delivery order
  - `POST /api/order/verify` — Verify payment & clean up cancelled orders
  - `POST /api/order/userorders` — Get customer orders
  - `GET /api/order/list` — List all orders (Admin)
  - `POST /api/order/status` — Accept, reject, or update order status
