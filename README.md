# TechMart — Electronics E-Commerce Web Application

A modern full-stack electronics e-commerce web application built with **React 19**, **Redux Toolkit**, **React Router DOM**, **GSAP**, **Node.js**, **Express**, and **MongoDB**.

## System Architecture

TechMart follows a layered client-server architecture. The React frontend communicates with the Express REST API, which handles authentication, authorization, business logic, payment verification, and data persistence.

### Architecture Diagram

```mermaid
flowchart TB
    USER["Customer / Administrator"]

    subgraph FRONTEND["Frontend — React 19 + Vite"]
        PAGES["React Pages & Components"]
        ROUTER["React Router DOM"]
        STATE["Redux Toolkit"]
        LOCAL[("Browser localStorage")]
        PAGES --> ROUTER
        PAGES <--> STATE
        STATE <--> LOCAL
    end

    subgraph BACKEND["Backend — Node.js + Express"]
        API["REST API"]
        AUTH["Authentication & Authorization\nHS256 JWT · OAuth · Route Middleware"]
        LOGIC["Application & Business Logic"]
        PAY["Razorpay Order Creation\n& Signature Verification"]
        API --> AUTH
        AUTH --> LOGIC
        LOGIC --> PAY
    end

    subgraph DATA["Data Persistence"]
        MONGO[("MongoDB + Mongoose\nUsers · Profiles · Addresses · OTP Records")]
        JSON[("server/db.json\nProducts · Reviews · Orders")]
    end

    subgraph SERVICES["External Services"]
        GOOGLE["Google OAuth 2.0"]
        GITHUB["GitHub OAuth 2.0"]
        EMAIL["Gmail SMTP via Nodemailer"]
        RAZORPAY["Razorpay Checkout / Orders API"]
    end

    USER --> PAGES
    PAGES <-->|"HTTP / JSON API"| API
    LOGIC <--> MONGO
    LOGIC <--> JSON
    AUTH <--> GOOGLE
    AUTH <--> GITHUB
    AUTH --> EMAIL
    PAY <--> RAZORPAY
```

### Five-Layer Architecture Diagram

The following view focuses on the five logical layers and their main responsibilities.

```mermaid
flowchart TB
    USER["Customer / Administrator"]

    subgraph L1["1. PRESENTATION LAYER"]
        UI["React 19 UI Components"]
        ROUTER["React Router DOM"]
        REDUX["Redux Toolkit"]
        UI --> ROUTER
        UI --> REDUX
    end

    LOCAL[("Browser localStorage<br/>Cart · Wishlist · Theme · Session")]

    subgraph L2["2. API & APPLICATION LAYER"]
        API["Node.js + Express REST API"]
        AUTH["HS256 JWT Authentication<br/>Authorization Middleware"]
        LOGIC["Business Logic<br/>Products · Orders · Inventory"]
        API --> AUTH --> LOGIC
    end

    subgraph L3["3. DATA PERSISTENCE LAYER"]
        MONGO[("MongoDB + Mongoose<br/>Users · Profiles · Addresses · OTP")]
        JSON[("db.json<br/>Products · Reviews · Orders")]
    end

    subgraph L4["4. EXTERNAL INTEGRATION LAYER"]
        GOOGLE["Google OAuth 2.0"]
        GITHUB["GitHub OAuth 2.0"]
        EMAIL["Gmail / Nodemailer"]
        RAZORPAY["Razorpay Checkout API"]
    end

    USER --> UI
    REDUX <--> LOCAL
    UI <-->|"HTTP / JSON"| API
    LOGIC <--> MONGO
    LOGIC <--> JSON
    AUTH <--> GOOGLE
    AUTH <--> GITHUB
    AUTH --> EMAIL
    LOGIC <--> RAZORPAY
```

### Architecture Layers

1. **Presentation Layer — React 19:** React components render the storefront, product details, authentication, cart, checkout, customer profile, order history, and admin dashboard. React Router DOM handles navigation, Redux Toolkit manages application state, and GSAP powers interface animations.

2. **API & Application Layer — Node.js and Express:** REST endpoints process client requests. Authentication uses HS256-signed JWTs; authorization middleware (`requireAuth`, `requireAdmin`, and `requireSelfOrAdmin`) restricts protected operations. Backend logic validates order items, prices, shipping calculations, and stock before saving orders.

3. **Data Persistence Layer — MongoDB and JSON:** MongoDB with Mongoose stores user accounts, profiles, saved addresses, and OTP records. The `server/db.json` file stores the product catalogue, reviews, and order records.

4. **External Integration Layer:** Google and GitHub OAuth provide social sign-in, Nodemailer sends verification and password-reset emails through Gmail, and Razorpay Checkout supports sandbox payments with server-side signature verification.

5. **Browser Storage:** Redux-backed cart and wishlist data, theme preference, and the locally persisted user session are stored in browser `localStorage`.

### Request and Data Flow

1. A customer or administrator interacts with the React frontend.
2. The frontend uses Redux Toolkit for application state and sends HTTP requests to the backend REST API. During local development, Vite proxies `/api` requests to the Express server.
3. Express validates incoming requests and applies the required authentication and authorization middleware.
4. Application logic reads or updates the appropriate MongoDB collections or JSON database records.
5. Requests that require external services are handled through Google OAuth, GitHub OAuth, Gmail SMTP, or Razorpay APIs.
6. The backend returns JSON responses, and the frontend updates the interface and application state.

### Architecture Summary

| Layer | Technology / Responsibility |
|---|---|
| Presentation | React 19, HTML5, CSS3 |
| Routing | React Router DOM |
| State Management | Redux Toolkit |
| Animation | GSAP |
| Frontend Build & Development | Vite |
| Backend Runtime & API | Node.js, Express.js |
| Authentication | HS256 JWT, Google OAuth 2.0, GitHub OAuth 2.0 |
| Authorization | `requireAuth`, `requireAdmin`, `requireSelfOrAdmin` |
| Database | MongoDB (Mongoose) and `server/db.json` |
| Email | Nodemailer with Gmail SMTP |
| Payment | Razorpay Checkout and server-side signature verification |
| Browser Persistence | localStorage |

**Architecture Pattern:** Layered client-server architecture with RESTful API communication and external service integrations.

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
  - **RuPay Card**: Interactive RuPay card preview and demonstration checkout form; it does not process card transactions. Use Razorpay Checkout for sandbox card-payment testing.
  - **UPI Payment / BHIM UPI** QR Code and **Cash on Delivery (COD)**
- **Profile, Saved Addresses, Order History, About & Contact** pages with split-showcase **About** hero card
- **Day / Night Theme Switch** with smooth animated transitions
- **Admin Dashboard (`/admin`)** for **Product** (Add/Edit/Delete), **User** (Role & Delete), and **Order** (Status updates) management

## Technologies Used
- **Frontend:** React 19, Redux Toolkit, React Router DOM, GSAP, Lucide React, HTML5, CSS3, Vite
- **Backend:** Node.js, Express, MongoDB (Mongoose), HS256 JWT (`node:crypto`), Razorpay REST API, Google & GitHub OAuth 2.0, Nodemailer, CORS, dotenv

## Demo Access
- **Customer Demo (development only):** `alex@techmart.com` / `user123` (created automatically only when `NODE_ENV` is not `production`)
- **Admin Access:** Create the initial administrator by setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the private server environment before the first server start. Do not publish these values.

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
   - **Admin provisioning (first setup only):** `ADMIN_EMAIL`, `ADMIN_PASSWORD`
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
