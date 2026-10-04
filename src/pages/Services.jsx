import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  CircleHelp,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { services } from "../data/services.js";
import "./Services.css";

export default function Services() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isCustomer = user && user.role !== "partner";

  const filteredServices = services.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.tagline?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={isCustomer ? "customer-shell" : ""}>
      {isCustomer && (
        <>
          <aside className={`customer-sidebar ${sidebarOpen ? "customer-sidebar-open" : ""}`}>
            <div className="customer-brand-row">
              <Link to="/" className="customer-brand" onClick={() => setSidebarOpen(false)}>
                <img src="/FixBuddy-logo.png" alt="FixBuddy" />
                <span>FixBuddy</span>
              </Link>
              <button
                className="dashboard-icon-button sidebar-close"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="dashboard-nav" aria-label="Customer dashboard">
              <Link to="/dashboard" className="dashboard-nav-item" onClick={() => setSidebarOpen(false)}>
                <Home size={18} /> Dashboard
              </Link>
              <Link to="/services" className="dashboard-nav-item active" onClick={() => setSidebarOpen(false)}>
                <Wrench size={18} /> Services
              </Link>
              <Link to="/history" className="dashboard-nav-item" onClick={() => setSidebarOpen(false)}>
                <CalendarDays size={18} /> Bookings
              </Link>
              <Link to="/profile" className="dashboard-nav-item" onClick={() => setSidebarOpen(false)}>
                <UserRound size={18} /> Profile
              </Link>
            </nav>
            <div className="help-card">
              <span className="help-icon"><CircleHelp size={18} /></span>
              <strong>Need Help?</strong>
              <p>Contact our 24/7 support team.</p>
              <button type="button" className="help-button"><MessageCircle size={14} /> Chat Support</button>
            </div>
          </aside>
          {sidebarOpen && (
            <button
              className="dashboard-overlay"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            />
          )}
        </>
      )}

      <main className={isCustomer ? "customer-main" : undefined}>
        {isCustomer && (
          <header className="dashboard-header">
            <button
              className="dashboard-icon-button dashboard-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>
            <Link to="/" className="dashboard-header-brand">
              <img src="/FixBuddy-logo.png" alt="FixBuddy" />
              <span>FixBuddy</span>
            </Link>
            <div className="dashboard-header-spacer" />
            <label className="dashboard-location-select">
              <MapPin size={15} />
              <select defaultValue={user.city || "Mumbai"} aria-label="Select location">
                <option>Mumbai</option>
                <option>Indiranagar, Bangalore</option>
                <option>Delhi</option>
                <option>Pune</option>
              </select>
            </label>
            <Link to="/notifications" className="notification-button" aria-label="Notifications">
              <Bell size={19} />
            </Link>
            <div className="header-profile">
              <span className="avatar avatar-orange">
                {user.name?.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "CU"}
              </span>
              <div><strong>{user.name || "Customer"}</strong><small>Customer</small></div>
            </div>
          </header>
        )}

        <div className={isCustomer ? "dashboard-content" : undefined}>
          <div className="services-page-container" style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <button
        onClick={() => navigate("/dashboard")}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "none",
          border: "none",
          color: "var(--accent-orange, #ff6b00)",
          cursor: "pointer",
          marginBottom: "20px",
          fontWeight: "600",
        }}
      >
        <ArrowLeft size={16} /> Back to dashboard
      </button>

      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 8px", color: "#fff" }}>All services</h1>
        <p style={{ margin: 0, color: "var(--text-secondary, #94a3b8)", fontSize: "14px" }}>
          Browse every service FixBuddy pros can help with.
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ position: "relative", maxWidth: "480px", marginBottom: "32px" }}>
        <Search size={18} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted, #64748b)" }} />
        <input
          type="text"
          placeholder="Search services (e.g. plumbing, painting...)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 14px 12px 42px",
            background: "var(--bg-raised, #111827)",
            border: "1px solid var(--border, rgba(255,255,255,0.1))",
            borderRadius: "12px",
            color: "#fff",
            fontSize: "14px",
            outline: "none",
          }}
        />
      </div>

      {/* Services Grid with Images */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredServices.map((service) => (
          <Link
            to={`/book/${service.id}`}
            key={service.id}
            style={{
              background: "var(--bg-raised, #111827)",
              border: "1px solid var(--border, rgba(255, 255, 255, 0.1))",
              borderRadius: "16px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              textDecoration: "none",
              transition: "transform 0.2s ease, border-color 0.2s ease",
            }}
          >
            {/* Image Banner */}
            {/* Image Banner */}
<div style={{
  width: "100%",
  height: "140px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "12px",
  background: "rgba(255, 255, 255, 0.02)"
}}>
  <img
    src={service.image}
    alt={service.name}
    style={{
      maxHeight: "100%",
      maxWidth: "100%",
      objectFit: "contain",
      filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.3))"
    }}
  />
</div>

            {/* Content Details */}
            <div style={{ padding: "16px", display: "flex", flexDirection: "column", flex: 1 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: "700", color: "#fff" }}>
                {service.name}
              </h3>
              <p style={{ margin: "0 0 16px", fontSize: "12px", color: "var(--text-secondary, #94a3b8)", lineHeight: "1.4", flex: 1 }}>
                {service.tagline}
              </p>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "#fff" }}>
                  From ₹{service.price}
                </span>
                <span
                  style={{
                    width: "26px",
                    height: "26px",
                    borderRadius: "50%",
                    background: service.color || "var(--accent-orange, #ff6b00)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
          </div>
        </div>
      </main>
    </div>
  );
}