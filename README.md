# Multi-Restaurant Food Delivery Platform (MERN + Razorpay)

A three-sided food delivery ecosystem containing:
1. **Customer Web App** — Browse approved kitchens, order meals, pay online.
2. **Restaurant Owner Panel** — Onboard kitchens, manage menu cards, update delivery queues.
3. **Super Admin Panel** — Process applications, monitor platforms stats, toggle operational flags.

---

## Technical Stack
- **Backend:** Node.js + Express.js + Mongoose + MongoDB Atlas
- **Frontend:** React.js (Vite) + Tailwind CSS + Context API + React Router
- **Auth:** JSON Web Tokens (JWT) + bcryptjs
- **Media Storage:** Multer (Local static folder `/uploads`)
- **Payments:** Razorpay Orders API + Signature verification

---

## Directory Structure
```
ziggy/
├── backend/                  # REST API server & database seeders
├── customer-frontend/        # Customer React App
├── restaurant-frontend/      # Restaurant Owner React App
├── admin-frontend/           # Super Admin React App
├── README.md
└── .gitignore
```

---

## Installation & Setup

### Prerequisites
- Node.js installed locally.
- MongoDB running locally (default fallback `mongodb://127.0.0.1:27017/ziggy`) or a MongoDB Atlas URI connection string.

### 1. Environment Configuration
Navigate to `backend/` and modify/verify the `.env` parameters:
```env
MONGO_URI=mongodb://127.0.0.1:27017/ziggy
JWT_SECRET=super_secret_jwt_key_for_ziggy_food_delivery
RAZORPAY_KEY_ID=rzp_test_placeholder_key_id
RAZORPAY_KEY_SECRET=rzp_test_placeholder_key_secret
PORT=4000
```

### 2. Dependency Installations
Run installations in all workspaces (Backend and Frontends):
```bash
# Install backend packages
cd backend
npm install

# Install customer frontend packages
cd ../customer-frontend
npm install

# Install restaurant frontend packages
cd ../restaurant-frontend
npm install

# Install admin frontend packages
cd ../admin-frontend
npm install
```

### 3. Seed Super Admin User
Run the seeding command inside the `backend/` directory to insert the Platform Admin user:
```bash
cd backend
npm run seed
```
**Seeded Credentials:**
- **Email:** `admin@ziggy.com`
- **Password:** `admin123`

---

## Running the Applications Locally

You can launch each workspace terminal using development scripts:

### Start REST Backend
```bash
cd backend
npm run start
# OR (with hot reloading if nodemon is installed globally/locally)
npm run dev
```
*API will run on: `http://localhost:4000`*

### Start Customer Frontend
```bash
cd customer-frontend
npm run dev
```
*Accessible on Vite dev server (e.g., `http://localhost:5173`)*

### Start Restaurant Owner Panel
```bash
cd restaurant-frontend
npm run dev
```
*Accessible on Vite dev server (e.g., `http://localhost:5174`)*

### Start Super Admin Panel
```bash
cd admin-frontend
npm run dev
```
*Accessible on Vite dev server (e.g., `http://localhost:5175`)*

---

## Testing & Mock Payment Option (Test Mode)
If you do not have active Razorpay Key pairs, the checkout process includes an automatic **Mock Checkout Bypass** feature. 
1. Place items from a single restaurant in your cart.
2. Advance to the checkout page.
3. Click the **Demo Checkout (Mock Payment)** button.
4. The system will securely call backend controllers to verify a mock HMAC transaction signature, clear the local cart, and complete your order.
