import { useState, useEffect, useCallback } from "react";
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
import { getSocket } from "../services/socket.js";
import CustomerReviewModal, { ReviewStars } from "../components/CustomerReview.jsx";
import useCustomerReviews from "../hooks/useCustomerReviews.js";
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
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState(null);
  const customerReviews = useCustomerReviews(bookings, user?.dbId);
  const [notificationBanner, setNotificationBanner] = useState(() =>
    location.state?.message
      ? { id: location.state.newlySavedBookingId, message: location.state.message }
      : null
  );

  const fetchBookings = useCallback(async () => {
    if (!user?.dbId) {
      setBookings([]);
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
      setBookings(data.map((item) => {
        const partnerName = item.professionalName || "Professional not assigned";
        const dateValue = String(item.scheduledDate).slice(0, 10);
        const scheduledDate = new Date(`${dateValue}T00:00:00`);
        const [hours, minutes] = item.scheduledTime.split(":").map(Number);
        const scheduledTime = new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-IN", {
          hour: "numeric",
          minute: "2-digit",
        });

        return {
          id: String(item.id),
          serviceId: item.serviceName.toLowerCase().replace(/\s+/g, "-"),
          serviceName: item.serviceName,
          partnerName,
          partnerInitials: partnerName.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase(),
          date: Number.isNaN(scheduledDate.getTime())
            ? dateValue
            : scheduledDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
          time: Number.isNaN(hours) || Number.isNaN(minutes) ? item.scheduledTime : scheduledTime,
          amount: item.agreedTotalPrice,
          address: item.serviceAddress,
          status: item.status,
        };
      }));
    } catch (error) {
      console.error("[CustomerPage] Error fetching bookings:", error);
      setBookingsError("Failed to load bookings. Please try again.");
    } finally {
      setBookingsLoading(false);
    }
  }, [user?.dbId]);

  useEffect(() => {
    if (type !== "history" && type !== "tracking") return;
    fetchBookings();
  }, [fetchBookings, type]);

  useEffect(() => {
    if (type !== "history" && type !== "tracking") return;
    const socket = getSocket();
    if (!user?.dbId) return;

    function joinCustomerRoom() {
      socket.emit("join_customer", { customerId: user.dbId });
    }
    function handleBookingStatusUpdated() {
      fetchBookings();
    }

    if (socket.connected) {
      joinCustomerRoom();
    }
    socket.on("connect", joinCustomerRoom);
    socket.on("booking_status_updated", handleBookingStatusUpdated);

    return () => {
      socket.off("connect", joinCustomerRoom);
      socket.off("booking_status_updated", handleBookingStatusUpdated);
    };
  }, [user?.dbId, fetchBookings, type]);

  const booking = bookings.find((item) => item.id === bookingId) || (!bookingId ? bookings[0] : null);
  const bannerBooking = notificationBanner
    ? bookings.find((item) => item.id === String(notificationBanner.id))
    : null;

  const filteredBookings = bookings.filter((item) => {
    if (activeBookingFilter === "all") return true;
    if (activeBookingFilter === "ongoing") return ["pending", "accepted", "in_progress"].includes(item.status);
    return item.status === activeBookingFilter;
  });

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function getStatusLabel(status) {
    const labels = {
      pending: "Pending",
      accepted: "Accepted",
      in_progress: "In Progress",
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
                      <strong>Booking {bannerBooking ? getStatusLabel(bannerBooking.status) : "Pending"} ({notificationBanner.id})</strong>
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
                {bookingsLoading ? (
                  <div className="empty-state">Loading bookings...</div>
                ) : bookingsError ? (
                  <div className="empty-state" role="alert">{bookingsError}</div>
                ) : filteredBookings.length > 0 ? (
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

                          {item.status === "completed" && customerReviews.reviewStates[item.id]?.status === "reviewed" && (
                            <div className="booking-review-summary">
                              <div className="booking-rating-badge">
                                <ReviewStars rating={customerReviews.reviewStates[item.id].review.rating} />
                                <strong>{customerReviews.reviewStates[item.id].review.rating}/5</strong>
                              </div>
                              {customerReviews.reviewStates[item.id].review.comment && (
                                <p className="booking-review-comment">
                                  {customerReviews.reviewStates[item.id].review.comment}
                                </p>
                              )}
                            </div>
                          )}

                          {item.status === "completed" && customerReviews.reviewStates[item.id]?.status === "none" && (
                            <button
                              type="button"
                              className="booking-secondary-button booking-rate-button"
                              onClick={() => customerReviews.openReview(item.id)}
                            >
                              <Star size={15} /> Rate service
                            </button>
                          )}

                          {item.status === "completed" && (
                            !customerReviews.reviewStates[item.id] ||
                            customerReviews.reviewStates[item.id].status === "loading"
                          ) && (
                            <span className="booking-review-loading" role="status">Checking review...</span>
                          )}

                          {item.status === "completed" && customerReviews.reviewStates[item.id]?.status === "error" && (
                            <button
                              type="button"
                              className="booking-review-retry"
                              onClick={() => customerReviews.loadReview(item.id)}
                            >
                              Retry review check
                            </button>
                          )}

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
              {bookingsLoading ? (
                <div className="empty-state">Loading booking status...</div>
              ) : bookingsError ? (
                <div className="empty-state" role="alert">{bookingsError}</div>
              ) : booking ? (
                <div className="empty-state">
                  <CheckCircle2 size={30} color="var(--accent-teal)" />
                  <strong>{booking.serviceName}</strong>
                  <span className={`booking-status-chip status-${booking.status}`}>{getStatusLabel(booking.status)}</span>
                  <p>
                    <CalendarDays size={14} /> {booking.date} at {booking.time} · <MapPin size={14} /> {booking.address}
                  </p>
                  <p>
                    <Clock3 size={14} /> Professional: {booking.partnerName}
                  </p>
                </div>
              ) : (
                <div className="empty-state">Booking not found.</div>
              )}
            </section>
          )}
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