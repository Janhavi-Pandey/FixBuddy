import { Link, useNavigate, useParams } from "react-router-dom";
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
  UserRound,
  Wrench,
  User,
  Mail,
  Phone,
  Edit2,
  Camera,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { bookings } from "../data/bookings.js";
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
  const { bookingId } = useParams();
  const booking = bookings.find((item) => item.id === bookingId) || bookings[0];

  function handleLogout() {
    logout();
    navigate("/login");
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
            <HomeIcon size={18} /> Home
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
            <section className="side-panel customer-page-panel">
              <div className="side-panel-heading">
                <div>
                  <p className="dashboard-kicker">FixBuddy account</p>
                  <h1>{titles[type]}</h1>
                </div>
              </div>
              {bookings.map((item) => (
                <div className="recent-booking-row" key={item.id}>
                  <span className="recent-booking-icon">
                    <Wrench size={17} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <strong>{item.serviceName}</strong>
                    <p>
                      {item.partnerName} · {item.date} · {item.time}
                    </p>
                  </div>
                  <strong>₹{item.amount}</strong>
                </div>
              ))}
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
      <h1 style={{ fontSize: "28px", fontWeight: "700", margin: "0 0 6px", color: "var(--text-primary, #ffffff)" }}>
        My Profile
      </h1>
      <p style={{ margin: 0, color: "var(--text-secondary, #94a3b8)", fontSize: "14px" }}>
        Manage your personal information and contact details.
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
          <h3 style={{ margin: "0 0 4px", fontSize: "16px", fontWeight: "700", color: "var(--text-primary, #ffffff)" }}>
            Add your details
          </h3>
          <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary, #94a3b8)" }}>
            Complete your profile so we can serve you better and faster.
          </p>
        </div>
      </div>
      
      <button style={{
        background: "var(--accent-orange, #ff6b00)",
        color: "#ffffff",
        border: "none",
        padding: "10px 18px",
        borderRadius: "8px",
        fontWeight: "600",
        fontSize: "13px",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        cursor: "pointer"
      }}>
        <Edit2 size={14} /> Edit Profile
      </button>
    </div>

    {/* Details List Card */}
    <div style={{
      background: "var(--bg-raised, #111827)",
      border: "1px solid var(--border, rgba(255, 255, 255, 0.1))",
      borderRadius: "16px",
      padding: "8px 24px"
    }}>

      {/* Full Name */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <User size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "12px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Full Name</div>
            <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.name || "Not provided"}</div>
          </div>
        </div>
        <Edit2 size={14} style={{ color: "var(--text-secondary, #94a3b8)", cursor: "pointer" }} />
      </div>

      {/* Email Address */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <Mail size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "12px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Email Address</div>
            <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.email || "Not provided"}</div>
          </div>
        </div>
        <Edit2 size={14} style={{ color: "var(--text-secondary, #94a3b8)", cursor: "pointer" }} />
      </div>

      {/* Phone Number */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <Phone size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "12px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Phone Number</div>
            <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.phone || "Not provided"}</div>
          </div>
        </div>
        <Edit2 size={14} style={{ color: "var(--text-secondary, #94a3b8)", cursor: "pointer" }} />
      </div>

      {/* Address */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "1px solid var(--border, rgba(255, 255, 255, 0.08))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <HomeIcon size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "12px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Address</div>
            <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.address || "No address provided"}</div>
          </div>
        </div>
        <Edit2 size={14} style={{ color: "var(--text-secondary, #94a3b8)", cursor: "pointer" }} />
      </div>

      {/* Location */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ background: "rgba(255, 107, 0, 0.15)", padding: "10px", borderRadius: "50%", color: "var(--accent-orange, #ff6b00)" }}>
            <MapPin size={18} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: "12px", color: "var(--text-secondary, #94a3b8)", fontWeight: "600" }}>Location</div>
            <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary, #ffffff)", marginTop: "2px" }}>{user?.city || "Not selected"}</div>
          </div>
        </div>
        <Edit2 size={14} style={{ color: "var(--text-secondary, #94a3b8)", cursor: "pointer" }} />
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