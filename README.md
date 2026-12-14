# 🛠️ FixBuddy 🏠
### On-Demand Home Services Booking Platform ⚡
*Connecting households with trusted, verified local service professionals through a seamless digital experience. 🤝✨*

---

## 📌 Project Overview 🌐
FixBuddy addresses the modern urban challenge of finding reliable, vetted service professionals for household maintenance. 🧰 Built with standard performance-first React design patterns, the platform bridges the gap between end-customers needing immediate repairs and verified local partners looking for consistent work opportunities. 📈

---
## 🔄 How FixBuddy Works

FixBuddy simplifies the process of finding and booking household services through a straightforward workflow:

1. Explore Services: Browse available household services and use category filters to find the required service.
2. Select a Service: Choose the service that matches your needs.
3. Provide Details: Enter relevant information such as location, preferred schedule, and job requirements.
4. Booking Process: Submit the booking details through the platform's booking workflow.
5. Get Connected: Connect with local service professionals for household maintenance needs.

## ✨ Features & Scope 🚀

### 🟢 Currently Available
* **🔍 Dynamic Service Discovery:** Instant search, category filtering, and API-backed service catalog (`GET /api/services`).
* **📋 Context-Aware Booking Engine:** Multi-step booking pipeline capturing location, scheduling, promo codes, and job specifics.
* **🔐 Role-Based Mock Auth & Dashboards:** Customer and Service Partner login/signup flows with dedicated dashboards (`/dashboard`, `/partner-dashboard`).
* **⚡ Real-Time Dispatch & Notifications:** Socket.IO-powered live job requests, partner accept/decline actions, and real-time booking status updates.
* **⭐ Customer Reviews & Partner Analytics:** Post-completion ratings/reviews, professional rating summaries, and partner earnings history.
* **🗄️ MySQL Persistence & Procedural SQL:** Relational schema (`database/schema.sql`), seeded catalog/partners, plus stored procedures, functions, and triggers (`database/procedural_sql.sql`).
* **📱 Responsive UI & Preloader:** Native-like dark UI layouts across mobile, tablet, and desktop with an initial app preloader.

### 🟡 Planned Ecosystem Roadmap
* **🔑 Production Identity & Security:** Real password hashing, JWT/OAuth authentication, and server-side session verification.
* **💳 Online Payments:** Integrated checkout, invoicing, and automated partner payouts.
* **🗺️ Live GPS Map Tracking:** Real-time partner geolocation map updates on the customer tracking view.
* **🛡️ Verification & Dispute Resolution:** Document verification workflows and customer support dispute channels.

---

## 🏗️ System Architecture & Data Flow 🔄

```text
[ Client Browser (React + Vite) ]
         │
         ├──► Router (React Router DOM v7)
         │        ├──► Public Routes     (/, /services, /login, /signup)
         │        ├──► Booking Engine    (/book, /book/:serviceId)
         │        ├──► Customer Portal   (/dashboard, /history, /notifications, /profile, /tracking/:bookingId)
         │        └──► Partner Portal    (/partner-dashboard)
         │
         ├──► State & Real-Time Client
         │        ├── AuthContext (src/context/AuthContext.jsx)
         │        └── Socket.IO Client (src/services/socket.js)
         │
         └──► Vite Dev Proxy (/api/* ──► http://localhost:4000)
                  │
                  └──► Express 5 + Socket.IO Backend (server.js)
                           ├──► REST API (/api/*)
                           ├──► Socket Handler (src/server/socketHandler.js)
                           └──► MySQL 8 Pool (src/server/db.js ──► fixbuddy DB)
```

---

## 🛠️ Technology Stack 🧰

| Domain | Technology | Usage |
| :--- | :--- | :--- |
| **Frontend Framework ⚛️** | React (v19) | Component UI development |
| **Build Tooling ⚡** | Vite (v8) | Ultra-fast HMR, `/api` dev proxy, and bundle compilation |
| **Routing 🗺️** | React Router DOM (v7) | Client-side page navigation & route guards |
| **UI Icons 🎨** | Lucide React | Lightweight vector icons |
| **Styling 🎯** | Modern Modular CSS | Responsive layout & design tokens (`index.css`) |
| **Backend API 🖥️** | Express (v5) | REST API endpoints (`server.js`) |
| **Real-Time Engine ⚡** | Socket.IO (v4) | Bidirectional live job requests & booking status updates |
| **Database 🗄️** | MySQL 8 (`mysql2`) | Connection pooling, relational schema, and procedural SQL |
| **Linting 🧹** | Oxlint | Fast static code checks |

---

## 👥 User Roles & Capabilities 🎭

### 🧑‍💻 Customer Persona
* 🔎 Search, filter, and schedule home services on demand.
* 📍 Submit service address, city, notes, promo codes, and preferred time slots.
* 📡 Receive real-time booking acceptance/decline notifications and track job status (`/tracking/:bookingId`).
* 📜 View booking history and submit star ratings and reviews for completed jobs.

### 👷 Service Partner Persona
* 🛡️ Access seeded partner profiles mapped by service category and city (`database/PROFESSIONAL_MAPPING.md`).
* 📲 Receive incoming real-time job requests and accept or decline dispatches.
* 🔄 Update booking status lifecycle (`pending` → `accepted` → `in_progress` → `completed`).
* 💰 Track total/today earnings, completed job history, and customer rating summaries.

---

## 📊 Active Services Catalog 🛠️

Seeded in `database/seed_services.sql` and mirrored in `src/data/services.js`:

| Category 🏷️ | Scope & Capabilities 💡 | Starting Price 💵 | Status 🚦 |
| :--- | :--- | :--- | :--- |
| **🚰 Plumbing** | Leakage, pipe fitting, drain cleaning & more | ₹299 | 🟢 Active |
| **⚡ Electrical** | Wiring, fans, switches & more | ₹199 | 🟢 Active |
| **🧹 Cleaning** | Home, kitchen, sofa, bathroom & more | ₹349 | 🟢 Active |
| **❄️ AC Repair** | Installation, service, gas refilling & more | ₹399 | 🟢 Active |
| **🧺 Appliance Repair** | Washing machine, fridge, microwave & more | ₹299 | 🟢 Active |
| **🎨 Painting** | Wall painting, texture, wallpaper & more | ₹649 | 🟢 Active |
| **🔨 Carpentry** | Furniture repair, fitting, polishing & more | ₹249 | 🟢 Active |
| **🪲 Pest Control** | Cockroach, termite, mosquito & more | ₹449 | 🟢 Active |

---

## 📂 Repository Directory Structure 🌳

```text
fixbuddy/
├── 📁 database/               # MySQL schema, seed scripts, and procedural SQL
│   ├── 📄 schema.sql          # Core tables (users, services, bookings, reviews, notifications)
│   ├── 📄 seed_services.sql   # Active service catalog seed
│   ├── 📄 seed_partners.sql   # Mock partner accounts & professional profiles
│   ├── 📄 procedural_sql.sql  # Stored procedures, rating function, and review trigger
│   └── 📄 PROFESSIONAL_MAPPING.md
├── 📁 public/                 # Static assets, service images, logo, and favicon
├── 📁 src/
│   ├── 🧩 components/         # Reusable sections & widgets + co-located CSS
│   │   ├── CustomerNotificationListener.jsx / .css
│   │   ├── CustomerReview.jsx
│   │   ├── Footer.jsx / .css
│   │   ├── Hero.jsx / .css
│   │   ├── HowItWorks.jsx / .css
│   │   ├── Preloader.jsx / .css
│   │   ├── PromoBanner.jsx / .css
│   │   ├── ServicesGrid.jsx / .css
│   │   ├── StatsBar.jsx / .css
│   │   ├── ScrollToTop.jsx
│   │   └── TopBar.jsx / .css
│   ├── 🔐 context/            # AuthContext.jsx (mock auth & DB user sync)
│   ├── 💾 data/               # Frontend catalog constants & mock fallback data
│   ├── 🪝 hooks/              # Custom hooks (useCustomerReviews.js)
│   ├── 📄 pages/              # Route views (Home, Services, Booking, Login, Signup, Dashboards)
│   ├── 🖥️ server/             # MySQL pool (db.js) & Socket.IO handler (socketHandler.js)
│   ├── 🔌 services/           # Frontend Socket.IO client (socket.js)
│   ├── 🛠️ utils/              # Client helpers (bookingStorage.js)
│   ├── ⚛️ App.jsx             # Top-level route switch & protected customer routes
│   ├── 🎨 index.css           # Global variables, typography, and utility rules
│   └── 🚀 main.jsx            # Application entry point DOM mount
├── 📄 server.js               # Express API & HTTP/Socket.IO server entrypoint
├── 📄 .env.example            # Environment variable template
├── 📄 CONTRIBUTING.md         # Git workflow, branching, and PR guidelines
├── 🌐 index.html              # HTML entry frame
├── 📦 package.json            # Dependencies and npm scripts
└── ⚙️ vite.config.js          # Vite config & /api proxy to localhost:4000
```

---

## 🚀 Quick Start Guide ⚡

### Prerequisites

- **Node.js:** `^20.19.0` or `>=22.12.0`. These are the requirements of the locked Vite and Oxlint versions; Node 18 is not supported by the current toolchain.
- **npm:** use the version bundled with your supported Node.js installation.
- **MySQL:** MySQL 8.0, for the schema in `database/schema.sql`.

### Local setup

1. Clone the repository and install exactly the dependencies in the lockfile:

   ```bash
   git clone <repository-url>
   cd fixbuddy
   npm ci
   ```

2. Create a new, empty local database named `fixbuddy` using MySQL Workbench or the MySQL command line. For example:

   ```bash
   mysql -u <mysql-user> -p -e "CREATE DATABASE fixbuddy CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"
   ```

   Copy `.env.example` to `.env` and edit `.env` with your own local MySQL connection details. In PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   The backend reads `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`. `PORT` is optional and defaults to `4000`. `VITE_SOCKET_URL` is optional for the frontend Socket.IO connection and defaults to `http://localhost:4000`. Keep `.env` local; do not commit credentials.

3. Apply `database/schema.sql` to this new, empty database exactly once:

   ```bash
   mysql -u <mysql-user> -p fixbuddy < database/schema.sql
   ```

   **Do not rerun this schema against an existing or populated database.** It uses plain `CREATE TABLE` statements and is not idempotent.

4. Seed the service catalog from the frontend's existing names, taglines, and prices:

   ```bash
   mysql -u <mysql-user> -p fixbuddy < database/seed_services.sql
   ```

   The seed stores each catalog tagline in `services.description`, which the API exposes to the frontend as its tagline. It uses `INSERT IGNORE` and the unique service-name constraint, so rerunning it does not duplicate or overwrite existing service rows.

5. Seed the partner accounts and professional profiles after the service rows exist:

   ```bash
   mysql -u <mysql-user> -p fixbuddy < database/seed_partners.sql
   ```

   The partner seed uses `INSERT IGNORE` for partner users and professional profiles, but it depends on the service rows above. It supplies placeholder password hashes for mock authentication only.

6. Start the backend and frontend in **separate terminals**, from the repository root:

   Terminal 1:

   ```bash
   npm run server
   ```

   Terminal 2:

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (usually `http://localhost:5173`). The Vite development server proxies `/api` requests to the backend at `http://localhost:4000`.

### Authentication and local-use limitation

Authentication is a mock implementation, not secure account authentication. The partner seed contains placeholder password hashes, and some API operations rely on client-supplied IDs. Use this setup only for trusted local development; do not expose it to the public internet or use it for real credentials or production data.

---

## 💻 Developer Scripts 📜

| Command 💻 | Purpose 🎯 |
| :--- | :--- |
| `npm run server` | Starts the Express API and Socket.IO backend on `PORT` (default `4000`) |
| `npm run dev` | Starts the Vite frontend development server with Hot Module Replacement |
| `npm run build` | Compiles the frontend bundle into `dist/` |
| `npm run lint` | Runs Oxlint (`oxlint`) |
| `npm run preview` | Serves the built frontend locally |

---

## 🔌 Backend API & Real-Time Events ⚡

### REST Endpoints (`server.js`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend service health check |
| `GET` | `/api/services` | List all active services from MySQL |
| `POST` | `/api/users/ensure` | Bridge mock auth users/partners to database records |
| `GET` | `/api/professionals/:mockId` | Resolve a mock professional ID to its database profile |
| `POST` | `/api/bookings` | Create a new booking |
| `GET` | `/api/bookings` | Fetch bookings by `customerId`, `professionalProfileId`, or `status` |
| `POST` | `/api/bookings/:id/decline` | Record a partner decline attempt without cancelling the booking |
| `PUT` | `/api/bookings/:id/status` | Transition booking status (`accepted`, `in_progress`, `completed`, `cancelled`) |
| `POST` | `/api/reviews` | Submit a customer rating & comment for a completed booking |
| `GET` | `/api/reviews/booking/:bookingId` | Fetch the review for a booking |
| `GET` | `/api/professionals/:professionalProfileId/rating-summary` | Get average rating, review count, and star distribution |
| `GET` | `/api/professionals/:professionalProfileId/earnings` | Get total earnings and completed job count (supports `startDate`, `endDate`) |
| `GET` | `/api/professionals/:professionalProfileId/earnings/history` | Get paginated completed job earnings history |

### Socket.IO Events (`src/server/socketHandler.js`)

- **Client → Server:** `join_provider`, `join_customer`, `send_job_request`, `provider_response`, `cancel_job_request`
- **Server → Client:** `provider_joined`, `existing_pending_requests`, `job_request_sent`, `new_job_request`, `booking_status_updated`, `booking_status_changed`, `response_acknowledged`, `job_request_cancelled`

### Procedural SQL (`database/procedural_sql.sql`)

Includes optional MySQL stored routines and validation triggers:
- `sp_create_booking` & `sp_update_booking_status` (stored procedures)
- `fn_get_average_rating` (stored function)
- `trg_validate_review` (trigger ensuring ratings are `1–5` and only allowed on `completed` bookings)

---

## 🤝 Contributing

Please follow the branch, commit, and pull request workflow documented in [CONTRIBUTING.md](CONTRIBUTING.md).
