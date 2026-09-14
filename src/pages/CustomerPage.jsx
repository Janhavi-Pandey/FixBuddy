import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bell, CalendarDays, CheckCircle2, Clock3, CircleHelp, Home, LogOut, MapPin, MessageCircle, Star, UserRound, Wrench } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { bookings } from "../data/bookings.js";
import { notifications } from "../data/notifications.js";
import Footer from "../components/Footer.jsx";
import "./CustomerDashboard.css";
import "./CustomerBookings.css";

const titles = {
  history: "Booking History",
  notifications: "Notifications",
  profile: "Your Profile",
  tracking: "Track Service",
};

const bookingTabs = [
  { key: "all", label: "All Bookings" },
  { key: "ongoing", label: "Ongoing" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

function formatBookingDate(date) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T12:00:00`));
}

function BookingStatus({ status }) {
  const labels = { confirmed: "Confirmed", "in-progress": "In Progress", completed: "Completed", cancelled: "Cancelled" };
  return <span className={`booking-status status-${status}`}>{labels[status]}</span>;
}

function BookingCard({ booking }) {
  const isCompleted = booking.status === "completed";
  const isActive = booking.status === "confirmed" || booking.status === "in-progress";

  return (
    <article className="booking-history-card">
      <div className="booking-history-main">
        <span className="booking-history-icon"><Wrench size={21} /></span>
        <div className="booking-history-details">
          <div className="booking-history-title-row"><h2>{booking.serviceName}</h2><BookingStatus status={booking.status} /></div>
          <p className="booking-provider"><span className="avatar avatar-small">{booking.partnerInitials}</span>{booking.partnerName}</p>
          <div className="booking-history-meta"><span><CalendarDays size={14} /> {formatBookingDate(booking.date)}</span><span><Clock3 size={14} /> {booking.time}</span><span>Booking ID: {booking.id}</span></div>
        </div>
      </div>
      <div className="booking-history-end">
        <strong className="booking-history-price">₹{booking.amount}</strong>
        {isCompleted && <div className="booking-rating" aria-label="Rated 5 out of 5"><span>Rated</span>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} fill="currentColor" />)}</div>}
        {isActive && <Link to={`/tracking/${booking.id}`} className="booking-history-action">Track Status</Link>}
        {isCompleted && <Link to={`/book/${booking.serviceId}`} className="booking-history-action booking-history-action-secondary">Book Again</Link>}
      </div>
    </article>
  );
}

export default function CustomerPage({ type }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { bookingId } = useParams();
  const booking = bookings.find((item) => item.id === bookingId) || bookings[0];
  const [activeTab, setActiveTab] = useState("all");

  const filteredBookings = useMemo(() => bookings.filter((item) => {
    if (activeTab === "ongoing") return item.status === "confirmed" || item.status === "in-progress";
    return activeTab === "all" || item.status === activeTab;
  }), [activeTab]);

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
          <Link to="/dashboard" className="customer-back-link"><ArrowLeft size={15} /> Back to dashboard</Link>
          <section className="side-panel customer-page-panel">
            {type !== "history" && <div className="side-panel-heading"><div><p className="dashboard-kicker">FixBuddy account</p><h1>{titles[type]}</h1></div>{type === "notifications" && <span>{notifications.length} New</span>}</div>}
            {type === "history" && <section className="bookings-page">
              <div className="bookings-page-heading"><p className="dashboard-kicker">Your FixBuddy account</p><h1>My Bookings</h1><p>Keep track of your home services in one place.</p></div>
              <div className="booking-tabs" role="tablist" aria-label="Booking status">{bookingTabs.map((tab) => <button type="button" role="tab" aria-selected={activeTab === tab.key} className={activeTab === tab.key ? "active" : ""} onClick={() => setActiveTab(tab.key)} key={tab.key}>{tab.label}</button>)}</div>
              <div className="booking-history-list">{filteredBookings.map((item) => <BookingCard booking={item} key={item.id} />)}{filteredBookings.length === 0 && <div className="booking-history-empty"><CalendarDays size={25} /><strong>No {activeTab} bookings</strong><p>Your bookings will appear here.</p></div>}</div>
            </section>}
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