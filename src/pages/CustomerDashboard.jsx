import { useMemo, useState, useEffect, useCallback } from "react";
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
import { services as servicesMetadata } from "../data/services.js";
import { notifications } from "../data/notifications.js";
import { professionals } from "../data/professionals.js";
import { getSocket } from "../services/socket.js";
import CustomerReviewModal from "../components/CustomerReview.jsx";
import useCustomerReviews from "../hooks/useCustomerReviews.js";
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
    pending: "Pending",
    accepted: "Accepted",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
  };
  return <span className={`booking-status status-${status}`}>{labels[status] || status}</span>;
}

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(null);

  const [bookingsList, setBookingsList] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState(null);
  const customerReviews = useCustomerReviews(bookingsList, user?.dbId);

  // Fetch bookings from database
  const fetchBookings = useCallback(async () => {
    if (!user?.dbId) {
      console.warn("[CustomerDashboard] No dbId available");
      setBookingsList([]);
      setBookingsLoading(false);
      return;
    }

    setBookingsLoading(true);
    setBookingsError(null);

    try {
      const response = await fetch(`/api/bookings?customerId=${user.dbId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }

      const data = await response.json();

      // Map database bookings to dashboard format
      const mappedBookings = data.map((b) => ({
        id: b.id.toString(),
        bookingId: b.id.toString(),
        service: b.serviceName,
        serviceName: b.serviceName,
        partnerName: b.professionalName || "Professional not assigned",
        partnerInitials: initials(b.professionalName || "Professional"),
        location: b.serviceAddress,
        city: b.serviceCity,
        date: b.scheduledDate,
        time: b.scheduledTime,
        amount: b.agreedTotalPrice,
        status: b.status,
        notes: b.notes,
      }));

      setBookingsList(mappedBookings);
    } catch (err) {
      console.error("[CustomerDashboard] Error fetching bookings:", err);
      setBookingsError("Failed to load bookings. Please try again.");
    } finally {
      setBookingsLoading(false);
    }
  }, [user?.dbId]);

  // Fetch bookings on mount and when dbId changes
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Refresh bookings on Socket.IO status updates
  useEffect(() => {
    const socket = getSocket();
    if (!user?.dbId) return;
    let hasConnected = socket.connected;

    function joinCustomerRoom() {
      socket.emit("join_customer", { customerId: String(user.dbId) });
    }

    function handleSocketConnect() {
      joinCustomerRoom();
      if (hasConnected) {
        fetchBookings();
      }
      hasConnected = true;
    }

    function handleBookingStatusUpdated(data) {
      console.log("[CustomerDashboard] Booking status updated:", data);
      if (!data?.bookingId || !data?.status) return;

      const bookingId = String(data.bookingId);
      setBookingsList((currentBookings) => currentBookings.map((booking) =>
        booking.id === bookingId ? { ...booking, status: data.status } : booking
      ));
    }

    if (socket.connected) {
      joinCustomerRoom();
    }
    socket.on("connect", handleSocketConnect);
    socket.on("booking_status_updated", handleBookingStatusUpdated);

    return () => {
      socket.off("connect", handleSocketConnect);
      socket.off("booking_status_updated", handleBookingStatusUpdated);
    };
  }, [user?.dbId, fetchBookings]);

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
        setServicesLoading(false);
      } catch (err) {
        console.error("Error fetching services:", err);
        setServicesError("Failed to load services. Please try again.");
        setServicesLoading(false);
      }
    }

    fetchServices();
  }, []);

  const upcomingBooking = bookingsList.find((booking) =>
    ["pending", "accepted", "in_progress"].includes(booking.status)
  ) || bookingsList[0];

  const recentBookings = bookingsList.filter((booking) => booking.id !== upcomingBooking?.id);

  const visibleServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return services.slice(0, 4);
    return services.filter((service) =>
      `${service.name} ${service.tagline}`.toLowerCase().includes(normalizedQuery)
    ).slice(0, 4);
  }, [query, services]);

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
                {servicesLoading ? (
                  <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}>
                    <p>Loading services...</p>
                  </div>
                ) : servicesError ? (
                  <div style={{ textAlign: "center", padding: "40px 20px", color: "#ff4b4b" }}>
                    <p>{servicesError}</p>
                  </div>
                ) : (
                  <>
                    <div className="quick-services-grid">
                      {visibleServices.map((service) => {
                        const Icon = serviceIcons[service.icon] || Wrench;
                        return <Link to={`/book/${service.id}`} className="quick-service-card" key={service.id}><span className="quick-service-icon" style={{ background: `${service.color}20`, color: service.color }}><Icon size={22} /></span><strong>{service.name}</strong><small>From ₹{service.price}</small></Link>;
                      })}
                    </div>
                    {visibleServices.length === 0 && <p className="empty-inline">No services match your search. <Link to="/services">Browse all services</Link></p>}
                  </>
                )}
              </section>

              <section className="dashboard-section">
                <div className="section-heading"><div><p className="dashboard-kicker">Stay updated</p><h2>Upcoming Service</h2></div><Link to="/history">View history <ArrowRight size={15} /></Link></div>
                {bookingsLoading ? (
                  <div className="empty-state"><Clock3 size={24} /><strong>Loading bookings...</strong></div>
                ) : bookingsError ? (
                  <div className="empty-state" role="alert"><strong>{bookingsError}</strong></div>
                ) : upcomingBooking ? <div className="upcoming-card"><span className="upcoming-icon"><Wrench size={23} /></span><div className="upcoming-details"><div className="upcoming-title-row"><h3>{upcomingBooking.serviceName}</h3><StatusBadge status={upcomingBooking.status} /></div><p><CalendarDays size={14} /> {upcomingBooking.date} at {upcomingBooking.time}</p><p><span className="avatar avatar-small">{upcomingBooking.partnerInitials}</span> {upcomingBooking.partnerName}</p></div><Link to={`/tracking/${upcomingBooking.id}`} className="outline-button">Track Status <ArrowRight size={15} /></Link></div> : <div className="empty-state"><Clock3 size={24} /><strong>No upcoming services</strong><p>Book a service to get started.</p><Link to="/services" className="solid-button">Book Service</Link></div>}
              </section>

              <section className="dashboard-section">
                <div className="section-heading"><div><p className="dashboard-kicker">Trusted pros around you</p><h2>Top Professionals Nearby</h2></div></div>
                <div className="professionals-list">{professionals.map((professional) => <article className="professional-card" key={professional.id}><span className="avatar pro-avatar" style={{ background: `${professional.color}24`, color: professional.color }}>{professional.initials}</span><div className="professional-main"><div className="professional-name"><h3>{professional.name} {professional.verified && <ShieldCheck size={15} />}</h3><span className={professional.available ? "available" : "busy"}>{professional.available ? "Available" : "Busy"}</span></div><p>{professional.profession}</p><div className="professional-meta"><span><Star size={14} fill="currentColor" /> {professional.rating} ({professional.jobs} jobs)</span><span><MapPin size={13} /> {professional.distance}</span><span>ETA: {professional.eta}</span></div></div><div className="professional-action"><strong>₹{professional.price}</strong>{professional.available ? <Link to={`/book/${professional.serviceId}?providerId=${professional.id}`} className="small-book-button">Book</Link> : <span className="busy-label">Busy</span>}</div></article>)}</div>
              </section>
            </div>

            <aside className="dashboard-side-column">
              <section className="side-panel"><div className="side-panel-heading"><h2>Notifications</h2><span>{notifications.length} New</span></div>{notifications.map((notification) => <Link to="/notifications" className="notification-row" key={notification.id}><span className={`notification-icon notification-${notification.type}`}>{notification.type === "assigned" ? <CheckCircle2 size={17} /> : <Sparkles size={17} />}</span><div><strong>{notification.title}</strong><p>{notification.message}</p><small>{notification.timestamp}</small></div></Link>)}<Link to="/notifications" className="side-panel-link">View all notifications <ChevronRight size={15} /></Link></section>
              <section className="side-panel bookings-panel"><div className="side-panel-heading"><h2>Recent Bookings</h2><Link to="/history">All</Link></div>{recentBookings.map((booking) => <Link to={`/tracking/${booking.id}`} className="recent-booking-row" key={booking.id}><span className="recent-booking-icon"><Wrench size={17} /></span><div><strong>{booking.serviceName}</strong><p>{booking.partnerName}</p><small>{booking.date} · {booking.time}</small></div><div className="recent-booking-end"><StatusBadge status={booking.status} /><strong>₹{booking.amount}</strong></div></Link>)}<Link to="/history" className="side-panel-link">See booking history <ChevronRight size={15} /></Link></section>
            </aside>
          </div>
        </div>
      </main>
      {customerReviews.modalBooking && (
        <CustomerReviewModal
          booking={customerReviews.modalBooking}
          userId={user.dbId}
          review={customerReviews.reviewStates[customerReviews.modalBooking.id]?.review}
          onClose={customerReviews.closeReview}
          onConflict={() => {
            customerReviews.keepReviewOpen(customerReviews.modalBooking.id);
            customerReviews.loadReview(customerReviews.modalBooking.id);
          }}
          onSubmitted={(review) => {
            customerReviews.markReviewed(String(review.bookingId), review);
            customerReviews.loadReview(String(review.bookingId));
          }}
        />
      )}
      <Footer compact />
    </div>
  );
}
