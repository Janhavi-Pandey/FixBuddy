import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleHelp,
  Home as HomeIcon,
  LogOut,
  MessageCircle,
  Search,
  UserRound,
  Wrench,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { services as servicesMetadata } from "../data/services.js";
import "./Services.css";

export default function Services() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const isCustomer = user && user.role !== "partner";

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch services from API on component mount
  useEffect(() => {
    async function fetchServices() {
      try {
        const response = await fetch("/api/services");
        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }
        const apiServices = await response.json();

        // Merge API data with visual metadata from services.js
        const mergedServices = apiServices.map((apiService) => {
          const metadata = servicesMetadata.find((m) => m.id === apiService.slug);
          return {
            id: apiService.slug, // Use slug as the string ID for navigation
            name: apiService.name, // API is authoritative for name
            tagline: apiService.description, // Map description to tagline
            price: apiService.price, // API is authoritative for price
            image: metadata?.image || "/Plumbing.png", // Preserve image from metadata
            color: metadata?.color || "#3AA6FF", // Preserve color from metadata
            icon: metadata?.icon || "Wrench", // Preserve icon from metadata
          };
        });

        setServices(mergedServices);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching services:", err);
        setError("Failed to load services. Please try again.");
        setLoading(false);
      }
    }

    fetchServices();
  }, []);

  const filteredServices = services.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.tagline?.toLowerCase().includes(search.toLowerCase())
  );

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className={isCustomer ? "customer-shell customer-page-shell" : ""}>
      {isCustomer && (
        <aside className="customer-sidebar customer-page-sidebar">
          <div className="customer-brand-row">
            <Link to="/" className="customer-brand">
              <img src="/FixBuddy-logo.png" alt="FixBuddy" />
              <span>FixBuddy</span>
            </Link>
          </div>
          <nav className="dashboard-nav" aria-label="Customer dashboard">
            <Link to="/dashboard" className="dashboard-nav-item">
              <HomeIcon size={18} /> Dashboard
            </Link>
            <Link to="/services" className="dashboard-nav-item active">
              <Wrench size={18} /> Services
            </Link>
            <Link to="/history" className="dashboard-nav-item">
              <CalendarDays size={18} /> Bookings
            </Link>
            <Link to="/profile" className="dashboard-nav-item">
              <UserRound size={18} /> Profile
            </Link>
          </nav>
          <div className="help-card">
            <span className="help-icon"><CircleHelp size={18} /></span>
            <strong>Need Help?</strong>
            <p>Contact our 24/7 support team.</p>
            <button type="button" className="help-button">
              <MessageCircle size={14} /> Chat Support
            </button>
          </div>
          <button type="button" className="dashboard-logout" onClick={handleLogout}>
            <LogOut size={17} /> Log out
          </button>
        </aside>
      )}
      <main className={isCustomer ? "customer-main" : undefined}>
        {isCustomer && (
          <header className="dashboard-header">
            <Link to="/dashboard" className="dashboard-icon-button" aria-label="Back to dashboard">
              <ArrowLeft size={18} />
            </Link>
            <div className="dashboard-header-spacer" />
            <Link to="/dashboard" className="customer-brand">
              <img src="/FixBuddy-logo.png" alt="FixBuddy" />
              <span>FixBuddy</span>
            </Link>
          </header>
        )}

        <div className={isCustomer ? "dashboard-content customer-page-content" : undefined}>
          <div className="services-page-container" style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      {!isCustomer && (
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
      )}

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

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary, #94a3b8)" }}>
          <p>Loading services...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#ff4b4b" }}>
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: "16px",
              padding: "10px 20px",
              background: "var(--accent-orange, #ff6b00)",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Services Grid with Images */}
      {!loading && !error && (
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
      )}
          </div>
        </div>
      </main>
    </div>
  );
}