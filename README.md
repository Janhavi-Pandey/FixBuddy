🛠️ FixBuddy 🏠
On-Demand Home Services Booking Platform ⚡
Connecting households with trusted, verified local service professionals through a seamless digital experience. 🤝✨


📌 Project Overview 🌐
FixBuddy addresses the modern urban challenge of finding reliable, vetted service professionals for household maintenance. 🧰 Built with standard performance-first React design patterns, the platform bridges the gap between end-customers needing immediate repairs and verified local partners looking for consistent work opportunities. 📈


✨ Features & Scope 🚀
🟢 Currently Available
🔍 Dynamic Service Discovery: Instant search and category filtering for household services.

📋 Context-Aware Booking Engine: Multi-step booking pipeline capturing location, scheduling, and job specifics.

📱 Responsive Component Architecture: Native-like layouts optimized across mobile, tablet, and desktop displays.

💡 Integrated Knowledge Sections: Interactive breakdown of service process ("How It Works") and active promotional features.


🟡 Planned Ecosystem Roadmap
🔐 Identity Management: Role-based Auth (Customer vs. Partner) with JWT/OAuth integration.

📍 Real-Time Job Tracking: Live status lifecycle updates from request acceptance to job completion.

💼 Service Partner Portal: Dedicated dashboard for schedule management, incoming request dispatch, and analytics.

⭐ Trust & Safety Metrics: Two-way review scoring, verified badge verification, and dispute resolution channels.


🏗️ System Architecture & Data Flow 🔄
[ Client Browser ]
         │
         ├──► Router (React Router v6)
         │       ├──► Public Routes  (/, /services)
         │       └──► Booking Engine (/book, /book/:serviceId)
         │
         ├──► Component Layer (UI Render & Lucide Icons)
         │
         └──► State & Data Layer
                 ├── Local Storage (Draft Bookings & Cache)
                 └── Data Drivers (data/services.js Mock API Engine)


🛠️ Technology Stack 🧰
Domain	                 Technology	          Usage
Frontend Framework ⚛️	React (v18+)	     Component UI development
Build Tooling⚡         Vite                 Ultra-fast HMR and bundle compilation
Routing🗺️               React Router DOM     Client-side page navigation
UI Icons🎨              Lucide React         Lightweight vector icons
Styling🎯               Modern Modular CSS   Responsive layout & design tokens (index.css)


🛣️ Application Routing 📍
Endpoint 🔗	           Route Type 🚦	  Description 📝
/                       Public🌐          Homepage showcasing search,categories, stats, and promotional banners
/services               Public🌐          Full service catalog with filtering and search capabilities
/book                   Dynamic⚙️         General booking initiation screen
/book/:serviceId        Parameterized📌   Customized booking flow pre-filled with specific service metadata


👥 User Roles & Capabilities 🎭
🧑‍💻 Customer Persona
🔎 Search, filter, and schedule home services on demand.
📍 Submit detailed issue descriptions, dynamic locations, and preferred dates.
📜 Access booking history and evaluate partner performance via reviews.


👷 Service Partner Persona
🛡️ Professional onboarding & service category verification.
📅 Manage availability calendars and geographical service boundaries.
📲 Accept/Reject job dispatches and broadcast real-time status updates (En Route 🚗, In Progress ⚙️, Completed ✅).


📊 Planned Services Catalog 🛠️
Category 🏷️	            Scope & Capabilities 💡	                       Status 🚦
🚰 Plumbing	               Pipe repairs, leak detection, fixture          🟡 In Development
                           installations, and drain unblocking	
⚡ Electrical Work	      Wiring checks, circuit breaker fixes,          🟡 In Development
                            appliance setup, and lighting	
🧹 Cleaning	               Deep home cleaning, carpet washing,            🟡 In Development
                            and move-in/move-out packages	
🧺 Appliance Repair	       Fixing washing machines, refrigerators,        🟡 In Development
                            microwaves, and AC units	
💻 IT Support	           Home network setup, Wi-Fi troubleshooting,     🟡 In Development
                            and PC/device setup	
🔨 General Maintenance	   Carpentry, wall painting, drywall repair,      🟡 In Development
                            and general handyman tasks	


📂 Repository Directory Structure 🌳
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


🚀 Quick Start Guide ⚡
📋 Prerequisites
Node.js: v18.0.0 or higher 🟢
npm: v9.0.0 or higher 📦


📦 Local Setup Instructions
1. Clone the repository:📥
git clone https://github.com/your-username/fixbuddy.git
cd fixbuddy

2. Install project dependencies: ⚙️
npm install

3. Launch the development server: 🔥
npm run dev


💻 Developer Scripts 📜
Command💻            Purpose 🎯
npm run dev 🚀       Starts Vite local server with Hot Module Replacement (HMR)
npm run build 🏗️     Compiles optimized production bundle into /dist directory
npm run lint 🔍      Runs ESLint analysis across codebase to enforce code quality
npm run preview 👁️   Serves local production build for pre-deployment verification


