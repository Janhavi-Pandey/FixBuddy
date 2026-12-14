<p align="center">
  <img src="public/FixBuddy-logo.png" alt="FixBuddy Logo" width="110" />
</p>

<h1 align="center">FixBuddy – On-Demand Home Services Platform</h1>

<h3 align="center">Your Home. Your Needs. Our Trusted Professionals. ⚡</h3>

<p align="center">
  Connecting households with local service professionals through a simple and convenient home-service booking experience.
</p>

<p align="center">
  <a href="https://github.com/Janhavi-Pandey/FixBuddy">
    <img src="https://img.shields.io/badge/Visit%20Project-GitHub-181717?style=for-the-badge&logo=github" alt="Visit Project" />
  </a>
  <a href="#-features">
    <img src="https://img.shields.io/badge/Explore-Features-0D9488?style=for-the-badge" alt="Explore Features" />
  </a>
  <a href="#-getting-started">
    <img src="https://img.shields.io/badge/Setup-Guide-2563EB?style=for-the-badge" alt="Setup Guide" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18%2B-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--Time-010101?style=flat-square&logo=socketdotio&logoColor=white" />
</p>

---

## 📸 Project Preview

<p align="center">
  <!-- Add your FixBuddy homepage screenshot here -->
  <img width="1480" height="864" alt="image" src="https://github.com/user-attachments/assets/ae093f86-58c7-4c0d-b00d-900d6081cc03" />

</p>

<p align="center">
  <i>A convenient platform for discovering and booking home services.</i>
</p>

---

## 🌐 About FixBuddy

Finding reliable professionals for household repairs and maintenance can be time-consuming. FixBuddy aims to make this process simpler by connecting customers with local service professionals through a single platform.

Whether someone needs plumbing assistance, electrical repairs, home cleaning, or appliance maintenance, FixBuddy provides an organized way to explore services and submit booking requests.

The project focuses on creating a convenient user experience with a modular React frontend, a Node.js backend, MySQL database integration, and real-time communication capabilities.

---

## ✨ Features

### 🟢 Currently Available

| Feature | Description |
|---|---|
| 🔍 Service Discovery | Browse available home services with search and category filtering. |
| 📋 Booking Interface | Multi-step booking process for entering service details, location, scheduling, and job descriptions. |
| 📱 Responsive Design | Interface designed for mobile, tablet, and desktop screens. |
| 💡 Information Sections | Interactive sections explaining the booking process and promotional offers. |
| 🧩 Reusable Components | Modular React components for a maintainable frontend structure. |

### 🟡 Planned Enhancements

| Feature | Description |
|---|---|
| 🔐 Authentication | Secure customer and service-partner authentication using JWT/OAuth. |
| 📍 Live Job Tracking | Real-time updates throughout the booking lifecycle. |
| 💼 Partner Dashboard | Dedicated portal for managing availability and incoming requests. |
| ⭐ Reviews & Ratings | Customer feedback and service-partner ratings. |
| 🛡️ Trust & Safety | Verification badges and dispute-resolution capabilities. |

---

## 🛠️ Technology Stack

<table>
  <tr>
    <th>Category</th>
    <th>Technology</th>
    <th>Purpose</th>
  </tr>
  <tr>
    <td>Frontend</td>
    <td>React 18+</td>
    <td>Building reusable user-interface components.</td>
  </tr>
  <tr>
    <td>Build Tool</td>
    <td>Vite</td>
    <td>Fast development server and production builds.</td>
  </tr>
  <tr>
    <td>Routing</td>
    <td>React Router DOM</td>
    <td>Navigation between application pages.</td>
  </tr>
  <tr>
    <td>Icons</td>
    <td>Lucide React</td>
    <td>Lightweight interface icons.</td>
  </tr>
  <tr>
    <td>Styling</td>
    <td>CSS</td>
    <td>Responsive layouts and visual styling.</td>
  </tr>
  <tr>
    <td>Backend</td>
    <td>Node.js + Express</td>
    <td>API endpoints and server-side application logic.</td>
  </tr>
  <tr>
    <td>Database</td>
    <td>MySQL 8.0</td>
    <td>Relational data storage and management.</td>
  </tr>
  <tr>
    <td>Database Driver</td>
    <td>mysql2</td>
    <td>Connecting the Node.js backend to MySQL.</td>
  </tr>
  <tr>
    <td>Real-Time Communication</td>
    <td>Socket.IO</td>
    <td>Real-time communication between connected clients and the server.</td>
  </tr>
</table>

---

## 🏗️ System Architecture

FixBuddy follows a client-server architecture in which the frontend communicates with the backend through API requests. The backend handles application logic and interacts with the MySQL database.

```text
                 ┌──────────────────────────┐
                 │       CLIENT SIDE        │
                 │                          │
                 │      React + Vite        │
                 │                          │
                 │  ┌────────────────────┐  │
                 │  │   React Router     │  │
                 │  ├────────────────────┤  │
                 │  │   UI Components    │  │
                 │  ├────────────────────┤  │
                 │  │   Booking Pages    │  │
                 │  └────────────────────┘  │
                 └────────────┬─────────────┘
                              │
                       HTTP / Socket.IO
                              │
                 ┌────────────▼─────────────┐
                 │       SERVER SIDE        │
                 │                          │
                 │     Node.js + Express    │
                 │                          │
                 │  ┌────────────────────┐  │
                 │  │    REST APIs       │  │
                 │  ├────────────────────┤  │
                 │  │  Application Logic │  │
                 │  ├────────────────────┤  │
                 │  │    Socket.IO       │  │
                 │  └────────────────────┘  │
                 └────────────┬─────────────┘
                              │
                         mysql2 Driver
                              │
                 ┌────────────▼─────────────┐
                 │        DATABASE         │
                 │                          │
                 │         MySQL 8.0        │
                 │                          │
                 │  ┌────────────────────┐  │
                 │  │       Users        │  │
                 │  │      Services      │  │
                 │  │      Bookings      │  │
                 │  │      Reviews       │  │
                 │  │    Notifications   │  │
                 │  │   Partner Profiles │  │
                 │  └────────────────────┘  │
                 └──────────────────────────┘
```

---

## 👥 User Roles

### 🧑‍💻 Customer

Customers can explore home-service categories, submit service requests, provide booking details, and access booking-related information.

- Browse and search available services.
- Select a service and enter booking details.
- Provide location, preferred date, and issue description.
- Access booking-related information.
- Provide feedback on completed services as the platform's review functionality is developed.

### 👷 Service Partner

The service-partner role represents professionals who provide household services.

The planned partner experience includes:

- Professional onboarding and service-category selection.
- Availability and service-area management.
- Receiving incoming service requests.
- Accepting or rejecting jobs.
- Updating job progress and completion status.

---

## 🛠️ Planned Services Catalog

| Category | Services Included |
|---|---|
| 🚰 Plumbing | Pipe repairs, leak detection, fixture installation, drain cleaning. |
| ⚡ Electrical Work | Wiring checks, lighting installation, circuit-breaker repairs. |
| 🧹 Cleaning | Deep cleaning, carpet washing, move-in/move-out cleaning. |
| 🧺 Appliance Repair | Washing machine, refrigerator, microwave, and AC repairs. |
| 💻 IT Support | Wi-Fi troubleshooting, network setup, and device assistance. |
| 🔨 General Maintenance | Carpentry, painting, drywall repairs, and handyman services. |

---

## 📂 Project Structure

```text
FixBuddy/
│
├── public/
│   ├── FixBuddy-logo.png
│   ├── home-img.png
│   ├── promo-boy.png
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── components/
│   │   ├── TopBar.jsx
│   │   ├── Hero.jsx
│   │   ├── ServicesGrid.jsx
│   │   ├── HowItWorks.jsx
│   │   ├── StatsBar.jsx
│   │   ├── PromoBanner.jsx
│   │   └── Footer.jsx
│   │
│   ├── data/
│   │   └── services.js
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Services.jsx
│   │   └── Booking.jsx
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── database/
│   ├── schema.sql
│   ├── seed_services.sql
│   ├── seed_partners.sql
│   └── procedural_sql.sql
│
├── server.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run FixBuddy locally.

### 1. Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) – `^20.19.0` or `>=22.12.0`
- npm – included with Node.js
- [MySQL 8.0](https://dev.mysql.com/downloads/mysql/)
- [Git](https://git-scm.com/)

### 2. Clone the Repository

```bash
git clone https://github.com/Janhavi-Pandey/FixBuddy.git

cd FixBuddy
```

### 3. Install Dependencies

```bash
npm ci
```

### 4. Configure the Database

Create an empty MySQL database named `fixbuddy`.

```sql
CREATE DATABASE fixbuddy
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;
```

Copy the example environment file:

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

Update `.env` with your local database credentials:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=fixbuddy
PORT=4000
VITE_SOCKET_URL=http://localhost:4000
```

Keep your `.env` file private. Never commit database credentials to GitHub.

### 5. Import the Database Schema

Run the following command from the project root:

```bash
mysql -u <mysql-user> -p fixbuddy < database/schema.sql
```

This creates the required database tables.

**Important:** Run the schema only once against a new, empty database. It uses regular `CREATE TABLE` statements and is not designed to be rerun against an existing database.

### 6. Insert Sample Services

```bash
mysql -u <mysql-user> -p fixbuddy < database/seed_services.sql
```

This adds the initial service catalog.

### 7. Insert Sample Partners

```bash
mysql -u <mysql-user> -p fixbuddy < database/seed_partners.sql
```

Run this after importing the service catalog because partner records depend on the available services.

### 8. Start the Application

Open two separate terminals in the project directory.

**Terminal 1 – Backend**

```bash
npm run server
```

**Terminal 2 – Frontend**

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the backend running at `http://localhost:4000`.

---

## 💻 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run server` | Starts the Express and Socket.IO backend. |
| `npm run build` | Builds the frontend for production. |
| `npm run lint` | Runs Oxlint to check the code. |
| `npm run preview` | Previews the production frontend build locally. |

---

## ⚠️ Development & Security Notes

- The current authentication implementation is a mock authentication bridge, not production-grade authentication.
- Partner seed records contain placeholder password hashes.
- Some API operations rely on client-supplied IDs.
- Do not use real passwords, personal information, or sensitive customer data with the current mock authentication implementation.
- Use a secure authentication system and proper server-side authorization before handling real users.
- Keep environment variables and database credentials out of source control.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Make your changes and test them locally.
4. Commit your changes:

   ```bash
   git add .
   git commit -m "Add: describe your changes"
   ```

5. Push your branch:

   ```bash
   git push origin feature/your-feature-name
   ```

6. Open a Pull Request describing your changes.

Please keep contributions focused and avoid unrelated changes.

---

## 📄 License

This project is licensed under the **Apache License 2.0**. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <h3 align="center">🏠 FixBuddy – Making Home Services Simpler!</h3>
  <p align="center">
    Built with ❤️ using React, Node.js, Express, and MySQL.
  </p>
  <p align="center">
    <a href="https://github.com/Janhavi-Pandey/FixBuddy">GitHub Repository</a>
  </p>
</p>
