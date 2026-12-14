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
* **🔍 Dynamic Service Discovery:** Instant search and category filtering for household services.
* **📋 Context-Aware Booking Engine:** Multi-step booking pipeline capturing location, scheduling, and job specifics.
* **📱 Responsive Component Architecture:** Native-like layouts optimized across mobile, tablet, and desktop displays.
* **💡 Integrated Knowledge Sections:** Interactive breakdown of service process ("How It Works") and active promotional features.

### 🟡 Planned Ecosystem Roadmap
* **🔐 Identity Management:** Role-based Auth (Customer vs. Partner) with JWT/OAuth integration.
* **📍 Real-Time Job Tracking:** Live status lifecycle updates from request acceptance to job completion.
* **💼 Service Partner Portal:** Dedicated dashboard for schedule management, incoming request dispatch, and analytics.
* **⭐ Trust & Safety Metrics:** Two-way review scoring, verified badge verification, and dispute resolution channels.

---

## 🏗️ System Architecture & Data Flow 🔄

```text
[ Client Browser ]
         │
         ├──► Router (React Router v6)
         │        ├──► Public Routes  (/, /services)
         │        └──► Booking Engine (/book, /book/:serviceId)
         │
         ├──► Component Layer (UI Render & Lucide Icons)
         │
         └──► State & Data Layer
                  ├── Local Storage (Draft Bookings & Cache)
                  └── Data Drivers (data/services.js Mock API Engine)
```

---

## 🛠️ Technology Stack 🧰

| Domain | Technology | Usage |
| :--- | :--- | :--- |
| **Frontend Framework ⚛️** | React (v18+) | Component UI development |
| **Build Tooling ⚡** | Vite | Ultra-fast HMR and bundle compilation |
| **Routing 🗺️** | React Router DOM | Client-side page navigation |
| **UI Icons 🎨** | Lucide React | Lightweight vector icons |
| **Styling 🎯** | Modern Modular CSS | Responsive layout & design tokens (`index.css`) |

---



## 👥 User Roles & Capabilities 🎭

### 🧑‍💻 Customer Persona
* 🔎 Search, filter, and schedule home services on demand.
* 📍 Submit detailed issue descriptions, dynamic locations, and preferred dates.
* 📜 Access booking history and evaluate partner performance via reviews.

### 👷 Service Partner Persona
* 🛡️ Professional onboarding & service category verification.
* 📅 Manage availability calendars and geographical service boundaries.
* 📲 Accept/Reject job dispatches and broadcast real-time status updates (En Route 🚗, In Progress ⚙️, Completed ✅).

---

## 📊 Planned Services Catalog 🛠️

| Category 🏷️ | Scope & Capabilities 💡 | Status 🚦 |
| :--- | :--- | :--- |
| **🚰 Plumbing** | Pipe repairs, leak detection, fixture installations, and drain unblocking | 🟡 In Development |
| **⚡ Electrical Work** | Wiring checks, circuit breaker fixes, appliance setup, and lighting | 🟡 In Development |
| **🧹 Cleaning** | Deep home cleaning, carpet washing, and move-in/move-out packages | 🟡 In Development |
| **🧺 Appliance Repair** | Fixing washing machines, refrigerators, microwaves, and AC units | 🟡 In Development |
| **💻 IT Support** | Home network setup, Wi-Fi troubleshooting, and PC/device setup | 🟡 In Development |
| **🔨 General Maintenance** | Carpentry, wall painting, drywall repair, and general handyman tasks | 🟡 In Development |

---

## 📂 Repository Directory Structure 🌳

```text
fixbuddy/
├── 📁 public/                 # Static assets, branding logos, and favicon elements
│   ├── 🖼️ FixBuddy-logo.png
│   ├── 🖼️ home-img.png
│   ├── 🖼️ promo-boy.png
│   ├── 🏷️ favicon.svg
│   └── 🎨 icons.svg
├── 📁 src/
│   ├── 🧩 components/         # Modular, reusable interface sections + co-located CSS
│   │   ├── 🔝 TopBar.jsx / .css
│   │   ├── 🦸 Hero.jsx / .css
│   │   ├── 🔲 ServicesGrid.jsx / .css
│   │   ├── ❓ HowItWorks.jsx / .css
│   │   ├── 📊 StatsBar.jsx / .css
│   │   ├── 🎁 PromoBanner.jsx / .css
│   │   └── 🦶 Footer.jsx / .css
│   ├── 💾 data/               # Local mock database and application constants
│   │   └── 📄 services.js
│   ├── 📄 pages/              # View-level route components
│   │   ├── 🏠 Home.jsx
│   │   ├── 🛠️ Services.jsx / .css
│   │   └── 📅 Booking.jsx / .css
│   ├── ⚛️ App.jsx             # Top-level route switch & context configuration
│   ├── 🎨 index.css           # Global variables, typography, and utility rules
│   └── 🚀 main.jsx            # Application entry point DOM mount
├── 🌐 index.html              # HTML entry frame
├── 📦 package.json            # Project dependencies and script declarations
└── ⚙️ vite.config.js          # Vite engine configuration settings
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
