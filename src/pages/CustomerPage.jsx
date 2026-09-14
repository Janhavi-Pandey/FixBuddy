import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bell, CalendarDays, CheckCircle2, Clock3, CircleHelp, Home, LogOut, MapPin, MessageCircle, UserRound, Wrench } from "lucide-react";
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
        <div className="customer-brand-row"><Link to="/" className="customer-brand"><img src="/FixBuddy-logo.png" alt="FixBuddy" /><span>FixBuddy</span></Link></div>
        <nav className="dashboard-nav" aria-label="Customer dashboard">
          <Link to="/dashboard" className="dashboard-nav-item"><Home size={18} /> Dashboard</Link>
          <Link to="/services" className="dashboard-nav-item"><Wrench size={18} /> Services</Link>
          <Link to="/history" className={`dashboard-nav-item ${type === "history" ? "active" : ""}`}><CalendarDays size={18} /> Bookings</Link>
          <Link to="/profile" className={`dashboard-nav-item ${type === "profile" ? "active" : ""}`}><UserRound size={18} /> Profile</Link>
        </nav>
        <div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><strong>Need Help?</strong><p>Contact our 24/7 support team.</p><button type="button" className="help-button"><MessageCircle size={14} /> Chat Support</button></div>
        <button type="button" className="dashboard-logout" onClick={handleLogout}><LogOut size={17} /> Log out</button>
      </aside>
      <main className="customer-main">
        <header className="dashboard-header"><Link to="/dashboard" className="dashboard-icon-button" aria-label="Back to dashboard"><ArrowLeft size={18} /></Link><div className="dashboard-header-spacer" /><Link to="/dashboard" className="customer-brand"><img src="/FixBuddy-logo.png" alt="FixBuddy" /><span>FixBuddy</span></Link></header>
        <div className="dashboard-content customer-page-content">
          <Link to="/dashboard" className="customer-back-link"><ArrowLeft size={15} /> Back to dashboard</Link>
          <section className="side-panel customer-page-panel">
            <div className="side-panel-heading"><div><p className="dashboard-kicker">FixBuddy account</p><h1>{titles[type]}</h1></div>{type === "notifications" && <span>{notifications.length} New</span>}</div>
            {type === "history" && bookings.map((item) => <div className="recent-booking-row" key={item.id}><span className="recent-booking-icon"><Wrench size={17} /></span><div style={{ flex: 1 }}><strong>{item.serviceName}</strong><p>{item.partnerName} · {item.date} · {item.time}</p></div><strong>₹{item.amount}</strong></div>)}
            {type === "notifications" && notifications.map((item) => <div className="notification-row" key={item.id}><span className={`notification-icon notification-${item.type}`}><Bell size={17} /></span><div><strong>{item.title}</strong><p>{item.message}</p><small>{item.timestamp}</small></div></div>)}
            {type === "profile" && <div className="profile-summary"><span className="profile-large-avatar"><UserRound size={34} /></span><strong>{user?.name}</strong><p>{user?.email}</p><small>{user?.city || "Bengaluru"} · Customer</small><Link to="/dashboard" className="solid-button">Back to Dashboard</Link></div>}
            {type === "tracking" && <div className="empty-state"><CheckCircle2 size={30} color="var(--accent-teal)" /><strong>{booking.serviceName} is on the way</strong><p><CalendarDays size={14} /> Today at {booking.time} · <MapPin size={14} /> {booking.address}</p><span className="live-badge">LIVE STATUS</span><p><Clock3 size={14} /> Your professional {booking.partnerName} is heading to you.</p></div>}
          </section>
        </div>
      </main>
      <Footer compact />
    </div>
  );
}
