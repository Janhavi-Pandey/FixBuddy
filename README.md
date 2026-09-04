# FixBuddy

FixBuddy is a modern instant home-service booking platform designed to connect customers with nearby service partners quickly and efficiently.

The project is currently under development as a team project.

 ## Project Overview

FixBuddy aims to simplify the process of finding and booking local service professionals. Customers can request services, provide necessary details, track their booking, and review completed services.

Service partners can manage incoming requests, update job status, manage availability, and track their performance.

## Planned Services  
Plumbing  
Electrical work   
Cleaning   
Appliance repair  
IT support  
General maintenance  
## Main User Roles  
### Customer  
Register and log in  
Search and book services  
Provide service details and location  
Track active bookings  
View booking history  
Receive notifications  
Rate and review service partners  
### Service Partner  
Register and log in  
Manage availability  
Receive service requests  
Accept or reject bookings  
Update job status  
Manage assigned jobs  
View ratings and performance  
## Planned Features  
  User authentication     
  Instant service booking    
  Service categories  
  Partner matching  
  Booking tracking  
  Notifications  
  Ratings and reviews  
  Customer dashboard  
  Service partner dashboard  
  Booking history  
  Reports and analytics  

## Technology Stack  

The current project is being developed using:  

React   
JavaScript  
JSX  
CSS  
React Router  
Vite  

# FixBuddy — Project Structure

```text
FixBuddy/
│
├── public/
│   └── svg/
│       ├── favicon.svg
│       ├── home-img.png
│       ├── icons.svg
│       └── promo-boy.png
│
├── src/
│   │
│   ├── components/
│   │   ├── Hero.jsx
│   │   ├── Hero.css
│   │   ├── HowItWorks.jsx
│   │   ├── HowItWorks.css
│   │   ├── PromoBanner.jsx
│   │   ├── PromoBanner.css
│   │   ├── ServicesGrid.jsx
│   │   ├── ServicesGrid.css
│   │   ├── StatsBar.jsx
│   │   ├── StatsBar.css
│   │   ├── TopBar.jsx
│   │   └── TopBar.css
│   │
│   ├── data/
│   │   └── services.js
│   │
│   ├── pages/
│   │   ├── Booking.jsx
│   │   ├── Booking.css
│   │   ├── Home.jsx
│   │   ├── Services.jsx
│   │   └── Services.css
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── .oxlintrc.json
├── CONTRIBUTING.md
├── README.md
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
