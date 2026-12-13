# TechMart — Electronics E-Commerce Web Application

A modern full-stack electronics e-commerce web application built with **React 19**, **Redux Toolkit**, **React Router DOM**, **GSAP**, **Node.js**, **Express**, and **MongoDB**.

## Key Features
- **Interactive Lamp Auth (`/login`, `/register`)**
  - Interactive SVG hanging lamp powered by **GSAP** (bounce drop-in, elastic cord pull & sway, wire snap-tight, bulb flicker, traveling light pulse, ambient light particles, 3D cursor tilt, and login success burst)
  - 7 glow color modes: `Auto`, `Cyan`, `Violet`, `Magenta`, `Amber`, `Lime`, and `Original`
  - `OFFLINE` / `ONLINE` power lock (flip between Login and Register anytime; forms unlock once the lamp powers the panel on)
  - Email/Password login & signup with **Gmail OTP Verification** (`nodemailer`), **Forgot Password**, show/hide password toggle, and **GitHub / Google** sign-in options
- **Product Browsing, Search & Filtering** by category, keyword, and sort order
- **Product Details (`/product/:id`)** with technical specifications and stock status
- **Wishlist & Shopping Cart** persisted via `localStorage` and Redux Toolkit
- **Checkout & Order Placement** with **Navi UPI QR Code** / UPI / Card / COD options and automatic stock updates
- **Profile, Saved Addresses, Order History & Contact** management
- **Day / Night Theme Switch** with smooth animated transitions
- **Admin Dashboard (`/admin`)** for **Product** (Add/Edit/Delete), **User** (Role & Delete), and **Order** (Status updates) management

## Technologies Used
- **Frontend:** React 19, Redux Toolkit, React Router DOM, GSAP, Lucide React, HTML5, CSS3, Vite
- **Backend:** Node.js, Express, MongoDB (Mongoose), Nodemailer, CORS, dotenv

## Demo Credentials
- **Customer:** `alex@techmart.com` / `user123`
- **Admin:** `admin@techmart.com` / `admin123`

## Running Locally
1. Install all dependencies:
   ```bash
   npm run install:all
   ```
2. Configure `server/.env` with your MongoDB URI and Gmail credentials (for OTP verification emails).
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
