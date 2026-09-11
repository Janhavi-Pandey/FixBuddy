# FixBuddy

FixBuddy is a home-service booking platform that connects customers with trusted local service professionals.

The project is currently under development as a team project.

## Technology Stack

- React
- JavaScript and JSX
- CSS
- React Router
- Vite
- Lucide React icons

## Getting Started

**Clone the repository:**
   ```bash
   git clone [https://github.com/Janhavi-Pandey/FixBuddy.git](https://github.com/Janhavi-Pandey/FixBuddy.git)
   cd FixBuddy
   ```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Run the linter:

```bash
npm run lint
```

## Current Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage |
| `/services` | Service selection and search results |
| `/book/:serviceId` | Booking flow for a selected service |
| `/book` | General booking page |
|`/login`|	User login screen |
|`/signup`|	User registration screen |
|`/partner-dashboard`|	Professional partner dashboard |


## Project Structure

FixBuddy/
├── public/
│   ├── ACRepair.png
│   ├── AppRepair.png
│   ├── Carpentry.png
│   ├── Cleaning.png
│   ├── Electrical.png
│   ├── FixBuddy-logo.png
│   ├── Painting.png
│   ├── PestControl.png
│   ├── Plumbing.png
│   ├── home-img.png
│   └── promo-boy.png
├── src/
│   ├── components/
│   │   ├── Footer.jsx / Footer.css
│   │   ├── Hero.jsx / Hero.css
│   │   ├── HowItWorks.jsx / HowItWorks.css
│   │   ├── PromoBanner.jsx / PromoBanner.css
│   │   ├── ServicesGrid.jsx / ServicesGrid.css
│   │   ├── StatsBar.jsx / StatsBar.css
│   │   └── TopBar.jsx / TopBar.css
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── data/
│   │   └── services.js
│   ├── pages/
│   │   ├── Auth.css
│   │   ├── Booking.jsx / Booking.css
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── PartnerDashboard.jsx / PartnerDashboard.css
│   │   ├── Services.jsx / Services.css
│   │   └── Signup.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js

### Structure Guidelines

- `components/` contains reusable interface sections and their styles.
- `pages/` contains route-level screens.
- `data/` contains local service and application data.
- `public/` contains static images and icons used by the interface.
- `index.css` contains global styles and design tokens.
- `App.jsx` defines the application routes.


Offered Services
Plumbing: Leakage, pipe fitting, drain cleaning & more

Electrical: Wiring, fans, switches & more

Cleaning: Home, kitchen, sofa, bathroom & more

AC Repair: Installation, service, gas refilling & more

Appliance Repair: Washing machine, fridge, microwave & more

Painting: Wall painting, texture, wallpaper & more

Carpentry: Furniture repair, fitting, polishing & more

Pest Control: Cockroach, termite, mosquito & more


## Product Scope

### Available in the current interface

- Homepage with service search
- Service listing page
- Service booking page
- Homepage service categories
- How FixBuddy works section
- Promotional offer section
- Responsive navigation and footer

### Planned Features

- User authentication and registration
- Customer booking history
- Active booking tracking
- Partner registration and dashboard
- Partner availability management
- Notifications
- Ratings and reviews
- Customer and partner reports

## Planned Services

- Plumbing
- Electrical work
- Cleaning
- Appliance repair
- IT support
- General maintenance

## Main User Roles

### Customer

- Search and book services
- Provide service details and location
- Track active bookings
- View booking history
- Rate service partners

### Service Partner

- Register as a professional
- Manage availability
- Receive and manage service requests
- Update job status
- View ratings and performance
