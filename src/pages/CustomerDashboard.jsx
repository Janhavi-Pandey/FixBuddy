import { useMemo, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  CircleHelp,
  Clock3,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  Star,
  UserRound,
  Wrench,
  X,
  Zap,
  Sparkles,
  Wind,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { services } from "../data/services.js";
import { notifications } from "../data/notifications.js";
import { professionals } from "../data/professionals.js";
import { getSavedBookings } from "../utils/bookingStorage.js";
import Footer from "../components/Footer.jsx";
import "./CustomerDashboard.css";

const serviceIcons = { Wrench, Zap, Sparkles, Wind };

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

function initials(name = "FixBuddy") {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function StatusBadge({ status }) {
  const labels = {
    confirmed: "Confirmed",
    "in-progress": "In Progress",
    completed: "Completed",
  };
  return <span className={`booking-status status-${status}`}>{labels[status]}</span>;
}

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [bookingsList, setBookingsList] = useState(() => getSavedBookings());

  useEffect(() => {
    function syncBookings() {
      setBookingsList(getSavedBookings());
    }
    window.addEventListener("fixbuddy_bookings_updated", syncBookings);
    window.addEventListener("storage", syncBookings);
    return () => {
      window.removeEventListener("fixbuddy_bookings_updated", syncBookings);
      window.removeEventListener("storage", syncBookings);
    };
  }, []);

  const bookingsList = useMemo(() => getSavedBookings(), []);
  const upcomingBooking =
    bookingsList.find((b) => b.status === "confirmed" || b.status === "in-progress") || bookingsList[0];

  const visibleServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return services.slice(0, 4);
    return services.filter((service) =>
      `${service.name} ${service.tagline}`.toLowerCase().includes(normalizedQuery)
    ).slice(0, 4);
  }, [query]);

  function handleLogout() {
    logout();
    setSidebarOpen(false);
    navigate("/login");
  }

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="customer-shell">
      <aside className={`customer-sidebar ${sidebarOpen ? "customer-sidebar-open" : ""}`}>
        <div className="customer-brand-row">
          <Link to="/" className="customer-brand" onClick={() => setSidebarOpen(false)}>
            <img src="/FixBuddy-logo.png" alt="FixBuddy" />
            <span>FixBuddy</span>
          </Link>
          <button className="dashboard-icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="dashboard-nav" aria-label="Customer dashboard">
          <Link to="/dashboard" className="dashboard-nav-item active" onClick={() => setSidebarOpen(false)}><Home size={18} /> Dashboard</Link>
          <Link to="/services" className="dashboard-nav-item" onClick={() => setSidebarOpen(false)}><Wrench size={18} /> Services</Link>
          <Link to="/history" className="dashboard-nav-item" onClick={() => setSidebarOpen(false)}><CalendarDays size={18} /> Bookings</Link>
          <Link to="/profile" className="dashboard-nav-item" onClick={() => setSidebarOpen(false)}><UserRound size={18} /> Profile</Link>
        </nav>

        <div className="help-card">
          <span className="help-icon"><CircleHelp size={18} /></span>
          <strong>Need Help?</strong>
          <p>Contact our 24/7 support team.</p>
          <button type="button" className="help-button"><MessageCircle size={14} /> Chat Support</button>
        </div>
      </aside>

      {sidebarOpen && <button className="dashboard-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" />}

      <main className="customer-main">
        <header className="dashboard-header">
          <button className="dashboard-icon-button dashboard-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <Link to="/" className="dashboard-header-brand"><img src="/FixBuddy-logo.png" alt="FixBuddy" /><span>FixBuddy</span></Link>
          <div className="dashboard-header-spacer" />
          <label className="dashboard-location-select">
            <MapPin size={15} />
            <select defaultValue={user?.city || "Mumbai"} aria-label="Select location">
              <option>Mumbai</option>
              <option>Indiranagar, Bangalore</option>
              <option>Delhi</option>
              <option>Pune</option>
            </select>
            <ChevronDown size={14} />
          </label>
          <Link to="/notifications" className="notification-button" aria-label="Notifications">
            <Bell size={19} />
            {notifications.length > 0 && <span>{notifications.length}</span>}
          </Link>
          <div className="header-profile">
            <span className="avatar avatar-orange">{initials(user?.name)}</span>
            <div><strong>{user?.name || "Customer"}</strong><small>Customer</small></div>
          </div>
          <button type="button" className="dashboard-header-logout" onClick={handleLogout} aria-label="Log out" title="Log out">Log out</button>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-welcome">
            <div>
              <p className="dashboard-kicker">Your FixBuddy home</p>
              <h1>Good morning, {firstName} <span aria-hidden="true">👋</span></h1>
              <p>{formatDate(new Date())} <span className="welcome-dot">•</span> What can we fix for you today?</p>
            </div>
          </section>

          <section className="dashboard-search-wrap">
            <Search size={20} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What do you need today?" aria-label="Search services" />
            <button type="button" onClick={() => navigate(`/services${query ? `?q=${encodeURIComponent(query)}` : ""}`)}>Search</button>
          </section>

          <div className="dashboard-grid">
            <div className="dashboard-primary-column">
              <section className="dashboard-section">
                <div className="section-heading"><div><p className="dashboard-kicker">Get started</p><h2>Quick Services</h2></div><Link to="/services">View All <ArrowRight size={15} /></Link></div>
                <div className="quick-services-grid">
                  {visibleServices.map((service) => {
                    const Icon = serviceIcons[service.icon] || Wrench;
                    return <Link to={`/book/${service.id}`} className="quick-service-card" key={service.id}><span className="quick-service-icon" style={{ background: `${service.color}20`, color: service.color }}><Icon size={22} /></span><strong>{service.name}</strong><small>From ₹{service.price}</small></Link>;
                  })}
                </div>
                {visibleServices.length === 0 && <p className="empty-inline">No services match your search. <Link to="/services">Browse all services</Link></p>}
              </section>

              <section className="dashboard-section">
                <div className="section-heading"><div><p className="dashboard-kicker">Stay updated</p><h2>Upcoming Service</h2></div><Link to="/history">View history <ArrowRight size={15} /></Link></div>
                {upcomingBooking ? <div className="upcoming-card"><span className="upcoming-icon"><Wrench size={23} /></span><div className="upcoming-details"><div className="upcoming-title-row"><h3>{upcomingBooking.serviceName}</h3><span className="live-badge">ON THE WAY</span></div><p><CalendarDays size={14} /> Today at {upcomingBooking.time}</p><p><span className="avatar avatar-small">{upcomingBooking.partnerInitials}</span> {upcomingBooking.partnerName}</p></div><Link to={`/tracking/${upcomingBooking.id}`} className="outline-button">Track Live <ArrowRight size={15} /></Link></div> : <div className="empty-state"><Clock3 size={24} /><strong>No upcoming services</strong><p>Book a service to get started.</p><Link to="/services" className="solid-button">Book Service</Link></div>}
              </section>

              <section className="dashboard-section">
                <div className="section-heading"><div><p className="dashboard-kicker">Trusted pros around you</p><h2>Top Professionals Nearby</h2></div></div>
                <div className="professionals-list">{professionals.map((professional) => <article className="professional-card" key={professional.id}><span className="avatar pro-avatar" style={{ background: `${professional.color}24`, color: professional.color }}>{professional.initials}</span><div className="professional-main"><div className="professional-name"><h3>{professional.name} {professional.verified && <ShieldCheck size={15} />}</h3><span className={professional.available ? "available" : "busy"}>{professional.available ? "Available" : "Busy"}</span></div><p>{professional.profession}</p><div className="professional-meta"><span><Star size={14} fill="currentColor" /> {professional.rating} ({professional.jobs} jobs)</span><span><MapPin size={13} /> {professional.distance}</span><span>ETA: {professional.eta}</span></div></div><div className="professional-action"><strong>₹{professional.price}</strong>{professional.available ? <Link to={`/book/${professional.serviceId}?providerId=${professional.id}`} className="small-book-button">Book</Link> : <span className="busy-label">Busy</span>}</div></article>)}</div>
              </section>
            </div>

            <aside className="dashboard-side-column">
              <section className="side-panel"><div className="side-panel-heading"><h2>Notifications</h2><span>{notifications.length} New</span></div>{notifications.map((notification) => <Link to="/notifications" className="notification-row" key={notification.id}><span className={`notification-icon notification-${notification.type}`}>{notification.type === "assigned" ? <CheckCircle2 size={17} /> : <Sparkles size={17} />}</span><div><strong>{notification.title}</strong><p>{notification.message}</p><small>{notification.timestamp}</small></div></Link>)}<Link to="/notifications" className="side-panel-link">View all notifications <ChevronRight size={15} /></Link></section>
              <section className="side-panel bookings-panel"><div className="side-panel-heading"><h2>Recent Bookings</h2><Link to="/history">All</Link></div>{bookingsList.slice(1).map((booking) => <Link to={`/tracking/${booking.id}`} className="recent-booking-row" key={booking.id}><span className="recent-booking-icon"><Wrench size={17} /></span><div><strong>{booking.serviceName}</strong><p>{booking.partnerName}</p><small>{booking.date} · {booking.time}</small></div><div className="recent-booking-end"><StatusBadge status={booking.status} /><strong>₹{booking.amount}</strong></div></Link>)}<Link to="/history" className="side-panel-link">See booking history <ChevronRight size={15} /></Link></section>
            </aside>
          </div>
        </div>
      </main>
      <Footer compact />
    </div>
  );
}
