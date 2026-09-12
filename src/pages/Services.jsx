import { useState, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Wrench,
  Zap,
  Sparkles,
  Wind,
  Cog,
  PaintRoller,
  Hammer,
  Bug,
  ArrowRight,
  Search,
  CalendarDays,
  CircleHelp,
  Home,
  LogOut,
  MessageCircle,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { services } from "../data/services.js";
import Footer from "../components/Footer.jsx";
import "../components/ServicesGrid.css";
import "./Services.css";
import "./CustomerDashboard.css";

const icons = { Wrench, Zap, Sparkles, Wind, Cog, PaintRoller, Hammer, Bug };

export default function Services() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const city = searchParams.get("city");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.tagline.toLowerCase().includes(q)
    );
  }, [query]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="customer-shell customer-services-shell">
      <aside className="customer-sidebar">
        <div className="customer-brand-row"><Link to="/" className="customer-brand"><img src="/FixBuddy-logo.png" alt="FixBuddy" /><span>FixBuddy</span></Link></div>
        <nav className="dashboard-nav" aria-label="Customer dashboard">
          <Link to="/dashboard" className="dashboard-nav-item"><Home size={18} /> Dashboard</Link>
          <Link to="/services" className="dashboard-nav-item active"><Wrench size={18} /> Services</Link>
          <Link to="/history" className="dashboard-nav-item"><CalendarDays size={18} /> Bookings</Link>
          <Link to="/profile" className="dashboard-nav-item"><UserRound size={18} /> Profile</Link>
        </nav>
        <div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><strong>Need Help?</strong><p>Contact our 24/7 support team.</p><button type="button" className="help-button"><MessageCircle size={14} /> Chat Support</button></div>
        <button type="button" className="dashboard-logout" onClick={handleLogout}><LogOut size={17} /> Log out</button>
      </aside>
      <main className="customer-main">
        <header className="dashboard-header"><Link to="/dashboard" className="dashboard-icon-button" aria-label="Back to dashboard"><ArrowLeft size={18} /></Link><div className="dashboard-header-spacer" /><div className="header-profile"><span className="avatar avatar-orange">{user?.name?.slice(0, 1).toUpperCase()}</span><div><strong>{user?.name || "Customer"}</strong><small>Customer</small></div></div></header>
        <section className="services-page customer-services-page">
          <div className="container">
          <Link to="/dashboard" className="back-link">
            <ArrowLeft size={14} />
            Back to dashboard
          </Link>

          <div className="services-page-heading">
            <h1>All services{city ? ` in ${city}` : ""}</h1>
            <p>Browse every service FixBuddy pros can help with.</p>
          </div>

          <div className="services-page-search">
            <Search size={16} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services (e.g. plumbing, painting...)"
            />
          </div>

          {filtered.length === 0 ? (
            <p className="services-empty">
              No services match “{query}”. Try a different search.
            </p>
          ) : (
            <div className="services-page-grid">
              {filtered.map((service) => {
                const Icon = icons[service.icon];
                return (
                  <Link
                    to={`/book/${service.id}`}
                    className="service-card"
                    key={service.id}
                  >
                    <span
                      className="service-icon"
                      style={{
                        background: `${service.color}22`,
                        color: service.color,
                      }}
                    >
                      <Icon size={22} />
                    </span>
                    <h3>{service.name}</h3>
                    <p>{service.tagline}</p>
                    <span className="service-price">
                      From ₹{service.price}
                      <span
                        className="service-arrow"
                        style={{ background: service.color }}
                      >
                        <ArrowRight size={12} />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
          </div>
        </section>
      </main>
      <Footer compact />
    </div>
  );
}
