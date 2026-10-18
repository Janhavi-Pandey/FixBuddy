import { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CircleHelp,
  Home as HomeIcon,
  LogOut,
  MapPin,
  MessageCircle,
  Search,
  UserRound,
  Wrench,
  User,
  Mail,
  Phone,
  Camera,
  Star,
  RefreshCcw,
  CircleDashed,
  Eye,
  X,
  Compass,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getSavedBookings } from "../utils/bookingStorage.js";
import { notifications } from "../data/notifications.js";
import Footer from "../components/Footer.jsx";
import "./CustomerDashboard.css";

const titles = {
  history: "Booking History",
  notifications: "Notifications",
  profile: "Your Profile",
  tracking: "Track Service",
};

export default function CustomerPage({ type }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingId } = useParams();
  const [activeBookingFilter, setActiveBookingFilter] = useState("all");
  const [bookings, setBookings] = useState(() => getSavedBookings());
  const [notificationBanner, setNotificationBanner] = useState(() =>
    location.state?.message
      ? { id: location.state.newlySavedBookingId, message: location.state.message }
      : null
  );

  useEffect(() => {
    function syncBookings() {
      setBookings(getSavedBookings());
    }
    window.addEventListener("fixbuddy_bookings_updated", syncBookings);
    window.addEventListener("storage", syncBookings);
    return () => {
      window.removeEventListener("fixbuddy_bookings_updated", syncBookings);
      window.removeEventListener("storage", syncBookings);
    };
  }, []);

  const bookings = getSavedBookings();
  const booking = bookings.find((item) => item.id === bookingId) || bookings[0];

  const filteredBookings = bookings.filter((item) => {
    if (activeBookingFilter === "all") return true;
    if (activeBookingFilter === "ongoing") return item.status === "in-progress" || item.status === "confirmed";
    return item.status === activeBookingFilter;
  });

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function getStatusLabel(status) {
    const labels = {
      "in-progress": "In-Progress",
      confirmed: "Confirmed",
      completed: "Completed",
      cancelled: "Cancelled",
    };

    return labels[status] || status;
  }

  function getBookingAction(item) {
    if (item.status === "cancelled") {
      return { label: "Rebook", to: `/book/${item.serviceId}`, icon: RefreshCcw };
    }

    if (item.status === "completed") {
      return { label: "Book Again", to: `/book/${item.serviceId}`, icon: RefreshCcw };
    }

    return { label: "Track Status", to: `/tracking/${item.id}`, icon: Eye };
  }

  return (
    <div className="customer-shell customer-page-shell">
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
  <Link to="/services" className="dashboard-nav-item">
    <Wrench size={18} /> Services
  </Link>
  <Link to="/history" className={`dashboard-nav-item ${type === "history" ? "active" : ""}`}>
    <CalendarDays size={18} /> Bookings
  </Link>
  <Link to="/profile" className={`dashboard-nav-item ${type === "profile" ? "active" : ""}`}>
    <UserRound size={18} /> Profile
  </Link>
</nav>
        <div className="help-card">
          <span className="help-icon">
            <CircleHelp size={18} />
          </span>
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

      <main className="customer-main">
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

        <div className="dashboard-content customer-page-content">
          {type === "history" && (
            <section className="customer-bookings-page">
              <div className="customer-bookings-header">
                <div>
                  <h1>My Bookings</h1>
                  <p>View and manage your service history.</p>
                </div>
              </div>

              {notificationBanner && (
                <div className="booking-in-progress-banner" role="status">
                  <div className="banner-left">
                    <span className="banner-pulse-dot" />
                    <div>
                      <strong>Booking In-Progress ({notificationBanner.id})</strong>
                      <p>{notificationBanner.message}</p>
                    </div>
                  </div>
                  <div className="banner-actions">
                    <Link to="/services" className="banner-explore-btn">
                      <Compass size={15} /> Explore Services
                    </Link>
                    <button
                      type="button"
                      className="banner-close-btn"
                      onClick={() => setNotificationBanner(null)}
                      aria-label="Close notification"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )}

              <div className="bookings-filter-bar" aria-label="Booking filters">
                {[
                  { key: "all", label: "All Bookings" },
                  { key: "ongoing", label: "Ongoing" },
                  { key: "completed", label: "Completed" },
                  { key: "cancelled", label: "Cancelled" },
                ].map((filter) => (
                  <button
                    key={filter.key}
                    type="button"
                    className={activeBookingFilter === filter.key ? "booking-filter active" : "booking-filter"}
                    onClick={() => setActiveBookingFilter(filter.key)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="customer-bookings-list">
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((item) => {
                    const action = getBookingAction(item);
                    const ActionIcon = action.icon;

                    return (
                      <article className="booking-card" key={item.id}>
                        <div className="booking-card-main">
                          <div className="booking-avatar">{item.partnerInitials}</div>

                          <div className="booking-card-content">
                            <div className="booking-title-row">
                              <h2>{item.serviceName}</h2>
                              <span className={`booking-status-chip status-${item.status}`}>{getStatusLabel(item.status)}</span>
                            </div>

                            <p className="booking-partner">with {item.partnerName}</p>

                            <div className="booking-meta-row">
                              <span><CalendarDays size={14} /> {item.date}</span>
                              <span><Clock3 size={14} /> {item.time}</span>
                              <span><CircleDashed size={14} /> ID: {item.id}</span>
                            </div>
                          </div>
                        </div>

                        <div className="booking-card-side">
                          <strong className="booking-price">₹{item.amount}</strong>

                          {item.status === "completed" && item.rating ? (
                            <div className="booking-rating-badge">
                              <Star size={13} fill="currentColor" /> {item.rating}
                            </div>
                          ) : null}

                          <Link to={action.to} className={item.status === "cancelled" || item.status === "completed" ? "booking-secondary-button" : "booking-primary-button"}>
                            <ActionIcon size={16} />
                            {action.label}
                          </Link>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="empty-state">
                    <Search size={26} />
                    <strong>No bookings in this section</strong>
                    <p>Try another filter to view more service history.</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {type === "notifications" && (
            <section className="side-panel customer-page-panel">
              <div className="side-panel-heading">
                <div>
                  <p className="dashboard-kicker">FixBuddy account</p>
                  <h1>{titles[type]}</h1>
                </div>
                <span>{notifications.length} New</span>
              </div>
              {notifications.map((item) => (
                <div className="notification-row" key={item.id}>
                  <span className={`notification-icon notification-${item.type}`}>
                    <Bell size={17} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <small>{item.timestamp}</small>
                  </div>
                </div>
              ))}
            </section>
          )}

    {type === "profile" && (
  <div className="profile-container-card" style={{ maxWidth: "800px", width: "100%", margin: "0 auto" }}>
    
    {/* Profile Header Title */}
    <div style={{ marginBottom: "24px", textAlign: "left" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "700", margin: "0 0 6px", color: "var(--text-primary, #ffffff)" }}>
        My Profile
      </h1>
      <p style={{ margin: 0, color: "var(--text-secondary, #94a3b8)", fontSize: "13px" }}>
        View your personal information and contact details.
      </p>
    </div>

    {/* Top Profile Banner Card */}
    <div style={{
      background: "var(--bg-raised, #111827)",
      border: "1px solid var(--accent-orange-dim, rgba(255, 107, 0, 0.2))",
      borderRadius: "16px",
      padding: "20px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "24px"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{ position: "relative" }}>
          <div style={{ 
            width: "64px", 
            height: "64px", 
            borderRadius: "50%", 
            background: "var(--accent-orange, #ff6b00)", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            fontSize: "24px", 
            fontWeight: "bold", 
            color: "#ffffff" 
          }}>
            {user?.name ? user.name.charAt(0).toUpperCase() : <User size={30} />}
          </div>
          <div style={{ 
            position: "absolute", 
            bottom: "0", 
            right: "0", 
            background: "var(--bg-main, #0b0f17)", 
            borderRadius: "50%", 
            padding: "4px", 
            display: "flex", 
            border: "2px solid var(--accent-orange, #ff6b00)", 
            color: "var(--accent-orange, #ff6b00)" 
          }}>
            <Camera size={12} />
          </div>
        </div>
        <div style={{ textAlign: "left" }}>
          <h3 style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: "700", color: "var(--text-primary, #ffffff)" }}>
            {user?.name || "FixBuddy User"}
          </h3>
          <p style={{ margin: 0, fontSize: "12px", color: "var(--text-secondary, #94a3b8)" }}>
            Your account details and service preferences.
          </p>
        </div>
      </div>
    </div>

    {/* Details List Card */}
    <div style={{
      background: "var(--bg-raised, #111827)",
      border: "1px solid var(--border, rgba(255, 255, 255, 0.1))",
      borderRadius: "16px",
      padding: "8px 24px"
    }}>

      {/* Full Name */}
      <div style={{ display: "flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <User size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "11px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Full Name</div>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.name || "Not provided"}</div>
          </div>
        </div>
      </div>

      {/* Email Address */}
      <div style={{ display: "flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <Mail size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "11px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Email Address</div>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.email || "Not provided"}</div>
          </div>
        </div>
      </div>

      {/* Phone Number */}
      <div style={{ display: "flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <Phone size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "11px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Phone Number</div>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.phone || "Not provided"}</div>
          </div>
        </div>
      </div>

      {/* Address */}
      <div style={{ display: "flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <HomeIcon size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "11px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Address</div>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.address || "No address provided"}</div>
          </div>
        </div>
      </div>

      {/* Location */}
      <div style={{ display: "flex", alignItems: "center", padding: "16px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <MapPin size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "11px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Location</div>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.city || "Not selected"}</div>
          </div>
        </div>
      </div>

    </div>
  </div>
)}

          {type === "tracking" && (
            <section className="side-panel customer-page-panel">
              <div className="empty-state">
                <CheckCircle2 size={30} color="var(--accent-teal)" />
                <strong>{booking.serviceName} is on the way</strong>
                <p>
                  <CalendarDays size={14} /> Today at {booking.time} · <MapPin size={14} /> {booking.address}
                </p>
                <span className="live-badge">LIVE STATUS</span>
                <p>
                  <Clock3 size={14} /> Your professional {booking.partnerName} is heading to you.
                </p>
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer compact />
    </div>
  );
}