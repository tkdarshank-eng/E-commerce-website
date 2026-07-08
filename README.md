# D Store - Premium Tech E-Commerce Platform

D Store is a fully featured, production-ready MERN stack e-commerce web application designed for browsing, ordering, and managing premium tech gadgets and accessories. 

The system comprises an Express REST API backend connected to MongoDB Atlas and a responsive React (Vite) frontend styled with a custom modern design system.

---

## 🚀 Key Features

*   **Secure Authentication 🔐**: User register and sign-in flow utilizing `bcrypt` password hashing, stateless `JWT` sessions, and protected routes for buyer profiles and admin actions.
*   **Product Management 🛍️**: Curated tech catalog searchable by keyword, filterable by categories (Audio, Wearables, Electronics, Accessories), and sortable by price and ratings. Includes user rating reviews and stock limits.
*   **Customer Features 👤**: Save favorites to a persistent **Wishlist** synced with `localStorage`, and manage shopping items in the **Shopping Cart** with auto-aggregating cart totals (subtotal, shipping, and tax).
*   **Secure Razorpay Payments 💳**: Integrated with the **Razorpay Payment Gateway SDK**. Supports order creation, dynamic transaction overlays, and backend cryptographic signature verification (`razorpay_signature`) via HMAC SHA256.
*   **Real-time Order Stepper 📦**: Track orders through a linear progress timeline stepper (`Pending` ➔ `Paid` ➔ `Processing` ➔ `Shipped` ➔ `Delivered`).
*   **Executive Admin Dashboard 📊**:
    *   *Executive Summary*: Displays key business metrics (Total Sales Revenue, Order Volumes, Customers count, Out of stock items count) and a recent transactions logger.
    *   *Catalog Manager*: Add products, delete listings, and upload images locally using `multer` file disk storage.
    *   *Orders Monitor*: Track all customer order details and update shipment statuses in real-time.
    *   *Accounts Directory*: Oversee registered customer registrations with delete privilege safeguards.

---

## 🛠️ Technology Stack

*   **Frontend**: React (Vite), React Router v6, Lucide Icons, Vanilla CSS (dynamic HSL variable tokens, glassmorphism, responsive grids).
*   **Backend**: Node.js, Express.js, Multer (image storage), Razorpay SDK (payments), Mongoose/MongoDB Atlas.

---

## ⚙️ Local Development Setup

### 1. Clone & Configure Backend
Create a `.env` file in the `/backend` directory:
```env
PORT=5001
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 2. Populate Database
Seed the database with 10 default products, an administrator account, and a test customer:
```bash
cd backend
node seed.js
```

### 3. Run Backend API
```bash
npm run dev
```
The server will start running at `http://localhost:5001/`.

### 4. Run Frontend App
Configure the API proxy target to `http://127.0.0.1:5001` in `vite.config.js`, then boot the dev server:
```bash
cd frontend
npm run dev
```
The application will launch at `http://localhost:5174/`.

---

## 🔑 Test Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `john@example.com` | `password123` |
| **Administrator** | `admin@example.com` | `password123` |
