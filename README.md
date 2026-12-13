# TechMart — Electronics E-Commerce Web Application

A modern full-stack electronics e-commerce web application built with **React 19**, **Redux Toolkit**, **React Router DOM**, **GSAP**, **Node.js**, **Express**, and **MongoDB**.

## Key Features
- **Interactive Lamp Auth (`/login`, `/register`)**
  - Interactive SVG hanging lamp powered by **GSAP** (bounce drop-in, elastic cord pull & sway, wire snap-tight, bulb flicker, traveling light pulse, ambient light particles, 3D cursor tilt, and login success burst)
  - 7 glow color modes: `Auto`, `Cyan`, `Violet`, `Magenta`, `Amber`, `Lime`, and `Original`
  - `OFFLINE` / `ONLINE` power lock (flip between Login and Register anytime; forms unlock once the lamp powers the panel on)
  - **HS256 JWT Authentication**, **Google & GitHub OAuth 2.0**, **Gmail OTP Verification** (`nodemailer`), **Forgot Password**, and show/hide password toggle
- **Role-Based Backend Security**
  - `requireAuth`, `requireAdmin`, and `requireSelfOrAdmin` middleware protecting admin, user profile, address, product, and order routes
  - Signed email verification tokens and server-side order price, shipping, and stock validation
- **Product Browsing, Search & Filtering** by category, keyword, and sort order
- **Product Details (`/product/:id`)** with technical specifications, ratings, and customer reviews
- **Wishlist & Shopping Cart** persisted via `localStorage` and Redux Toolkit
- **Checkout & Payment Integration (`/checkout`)**
  - **Razorpay (UPI / Card)**: Razorpay Checkout integration supporting sandbox payment testing and server-side payment signature verification (`/payments/create-order`, `/payments/verify`)
  - **RuPay Card**: Interactive RuPay card preview and checkout interface
  - **UPI Payment / BHIM UPI** QR Code and **Cash on Delivery (COD)**
- **Profile, Saved Addresses, Order History, About & Contact** pages with split-showcase **About** hero card
- **Day / Night Theme Switch** with smooth animated transitions
- **Admin Dashboard (`/admin`)** for **Product** (Add/Edit/Delete), **User** (Role & Delete), and **Order** (Status updates) management

## Technologies Used
- **Frontend:** React 19, Redux Toolkit, React Router DOM, GSAP, Lucide React, HTML5, CSS3, Vite
- **Backend:** Node.js, Express, MongoDB (Mongoose), HS256 JWT (`node:crypto`), Razorpay REST API, Google & GitHub OAuth 2.0, Nodemailer, CORS, dotenv

## Demo Access
- **Customer Demo:** `alex@techmart.com` / `user123`
- **Admin Access:** Seeded locally in MongoDB on first server start; configure or rotate admin credentials privately in your local database rather than publishing them.

## Running Locally
1. Install all dependencies:
   ```bash
   npm run install:all
   ```
2. Create your local environment file (Windows PowerShell):
   ```powershell
   Copy-Item server\.env.example server\.env
   ```
   Configure the credentials you need in `server/.env` (each integration is configured separately):
   - **Database & Auth:** `MONGODB_URI`, `JWT_SECRET`
   - **Gmail OTP / Verification:** `GMAIL_USER`, `GMAIL_APP_PASSWORD`
   - **Razorpay Sandbox / Live:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
   - **Google & GitHub OAuth 2.0:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
3. Start the Express + MongoDB backend (`http://localhost:5000`):
   ```bash
   npm run dev:server
   ```
4. In a second terminal, start the React frontend (`http://localhost:5173`):
   ```bash
   npm run dev:client
   ```
5. Build the frontend for production:
   ```bash
   npm run build
   ```
