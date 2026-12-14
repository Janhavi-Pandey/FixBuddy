import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  CalendarClock,
  MapPin,
  ShieldCheck,
  Star,
  Clock,
  XCircle,
  Radio,
  Check,
  AlertTriangle,
  RotateCcw,
  X,
  Compass,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import { services as servicesMetadata } from "../data/services.js";
import { professionals } from "../data/professionals.js";
import { useAuth } from "../context/AuthContext.jsx";
import { getSocket, playChimeSound } from "../services/socket.js";
import "./Booking.css";

const slots = ["Today, 4:00 PM", "Today, 6:00 PM", "Tomorrow, 10:00 AM", "Tomorrow, 2:00 PM"];

export default function Booking() {
  const { serviceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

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
        setError("Failed to load service information. Please try again.");
        setLoading(false);
      }
    }

    fetchServices();
  }, []);

  const service = services.find((s) => s.id === serviceId) || services[0];

  // Match provider from query param or matching service or fallback to first professional
  const providerParam = searchParams.get("providerId");
  const [selectedProvider, setSelectedProvider] = useState(professionals[0]);

  const [form, setForm] = useState({
    name: user?.name || "",
    address: user?.address || "",
    slot: slots[0],
    promo: "",
  });

  // Booking lifecycle state: "idle" | "pending" | "accepted" | "declined"
  const [bookingStatus, setBookingStatus] = useState("idle");
  const [currentBooking, setCurrentBooking] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const socketRef = useRef(null);

  // Keep selectedProvider synchronized with serviceId and providerParam in URL
  useEffect(() => {
    if (!service) return;

    const matched =
      professionals.find((p) => p.id === providerParam) ||
      professionals.find((p) => p.serviceId === service.id) ||
      professionals[0];
    setSelectedProvider(matched);
  }, [service?.id, providerParam]);

  useEffect(() => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    } else {
      if (user.name && !form.name) {
        setForm((prev) => ({ ...prev, name: user.name }));
      }
      if (user.address && !form.address) {
        setForm((prev) => ({ ...prev, address: user.address }));
      }
    }
  }, [user, navigate, location.pathname]);

  // Connect to Socket.io and listen for responses to this booking
  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    function joinCustomerRoom() {
      if (user?.dbId) {
        socket.emit("join_customer", {
          customerId: user.dbId,
          bookingId: currentBooking?.bookingId,
        });
      }
    }

    if (socket.connected) {
      joinCustomerRoom();
    }
    socket.on("connect", joinCustomerRoom);

    function handleStatusUpdate(data) {
      console.log("[Booking] Received real-time status update:", data);
      if (currentBooking && data.bookingId !== currentBooking.bookingId) {
        return;
      }

      if (data.status === "accepted") {
        playChimeSound("accept");
        setBookingStatus("accepted");
        setCurrentBooking((prev) => ({ ...prev, ...data }));

      } else if (data.status === "declined") {
        playChimeSound("decline");
        setBookingStatus("declined");
        setDeclineReason(data.declineReason || "The provider is currently unavailable for this slot.");
      }
    }

    socket.on("booking_status_updated", handleStatusUpdate);

    return () => {
      socket.off("connect", joinCustomerRoom);
      socket.off("booking_status_updated", handleStatusUpdate);
    };
  }, [user, currentBooking, service?.id, selectedProvider, form]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const discount = form.promo.trim().toUpperCase() === "FIRST20" ? 0.2 : 0;
  const total = service ? Math.round(service.price * (1 - discount)) : 0;

  async function handleConfirmBooking(e) {
    e.preventDefault();

    if (!selectedProvider) {
      alert("Please select a nearby service provider.");
      return;
    }

    if (!user?.dbId) {
      alert("Please log in to book a service.");
      return;
    }

    // Create booking in database first
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: user.dbId,
          serviceSlug: service.id,
          providerMockId: selectedProvider.id,
          address: form.address,
          city: user.city || "Mumbai",
          slot: form.slot,
          promoCode: form.promo,
          notes: `Requested via FixBuddy Real-Time matching`,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create booking");
      }

      const booking = await response.json();

      // Use the database booking ID
      const bookingId = booking.id.toString();

      const newBookingData = {
        bookingId,
        customerId: user.dbId,
        customerName: form.name,
        customerPhone: user?.phone || "+91 98765 43210",
        address: form.address,
        slot: form.slot,
        serviceId: service.id,
        serviceName: service.name,
        amount: total,
        providerId: selectedProvider.id,
        providerName: selectedProvider.name,
        providerProfession: selectedProvider.profession,
        distance: selectedProvider.distance,
        notes: `Requested via FixBuddy Real-Time matching`,
      };

      setCurrentBooking(newBookingData);
      setBookingStatus("pending");

      // Join room for this specific booking
      const socket = getSocket();
      socket.emit("join_customer", { customerId: user.dbId, bookingId });

      // Send real-time job request to the provider's socket room
      console.log("[Booking] Emitting send_job_request to provider:", selectedProvider.id);
      socket.emit("send_job_request", newBookingData);
    } catch (err) {
      console.error("[Booking] Failed to create booking:", err);
      alert(`Failed to create booking: ${err.message}`);
    }
  }

  async function handleCancelRequest() {
    if (!currentBooking) return;

    try {
      const response = await fetch(`/api/bookings/${currentBooking.bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to cancel booking");
      }

      setBookingStatus("idle");
    } catch (error) {
      console.error("[Booking] Failed to cancel booking:", error);
      alert(`Failed to cancel booking: ${error.message}`);
    }
  }

  function handleRetryWithDifferentProvider() {
    setBookingStatus("idle");
  }

  // Dismiss the waiting card while leaving the persisted booking pending.
  function handleDismissToBookings() {
    if (!currentBooking) {
      navigate("/history");
      return;
    }

    if (!service) {
      navigate("/history");
      return;
    }

    // Keep user in socket room for real-time acceptance updates across pages
    const socket = getSocket();
    if (socket && currentBooking.bookingId) {
      socket.emit("join_customer", {
        customerId: user?.dbId,
        bookingId: currentBooking.bookingId,
      });
    }

    navigate("/history", {
      state: {
        newlySavedBookingId: currentBooking.bookingId,
        message: "You can continue exploring while your booking status updates.",
      },
    });
  }

  // Allow closing the waiting notification with Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && bookingStatus === "pending") {
        handleDismissToBookings();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bookingStatus, currentBooking, service?.id, selectedProvider, form, total]);

  if (!user) {
    return null;
  }

  // Show loading state while fetching services
  if (loading) {
    return (
      <>
        <TopBar />
        <section className="booking-page">
          <div className="container">
            <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
              <p>Loading service information...</p>
            </div>
          </div>
        </section>
      </>
    );
  }

  // Show error state if fetch failed
  if (error) {
    return (
      <>
        <TopBar />
        <section className="booking-page">
          <div className="container">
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
          </div>
        </section>
      </>
    );
  }

  // Show error if service not found
  if (!service) {
    return (
      <>
        <TopBar />
        <section className="booking-page">
          <div className="container">
            <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
              <p>Service not found. <Link to="/services">Browse all services</Link></p>
            </div>
          </div>
        </section>
      </>
    );
  }

  // --- STATE: PENDING (Waiting for Provider Real-Time Response) ---
  if (bookingStatus === "pending") {
    return (
      <>
        <TopBar />
        <section className="booking-page">
          <div className="container">
            <div className="realtime-booking-status-card">
              {/* Cross close button to minimize to Bookings section with In-Progress status */}
              <button
                type="button"
                className="booking-status-close-btn"
                onClick={handleDismissToBookings}
                aria-label="Close notification and save to bookings"
                title="Save as In-Progress and explore other services (✕)"
              >
                <X size={20} />
              </button>

              <div className="radar-pulse-wrap">
                <span className="radar-pulse-ring" />
                <span className="radar-pulse-ring" />
                <div className="radar-pulse-core">
                  <Radio size={26} />
                </div>
              </div>

              <div>
                <span className="realtime-pill pill-pending">
                  <span className="pulse-dot" /> Waiting for Provider to Accept
                </span>
                <h2 style={{ marginTop: "12px" }}>Connecting with {selectedProvider.name}</h2>
                <p>
                  We have sent your <strong>{service.name}</strong> request directly to {selectedProvider.name}'s
                  live dashboard. You can wait here or close this window to explore other services.
                  live dashboard. Please keep this screen open while they review.
                </p>
              </div>

              <div className="target-provider-banner">
                <div
                  className="target-provider-avatar"
                  style={{
                    background: `${selectedProvider.color}25`,
                    color: selectedProvider.color,
                  }}
                >
                  {selectedProvider.initials}
                </div>
                <div className="target-provider-details">
                  <h4>
                    {selectedProvider.name} {selectedProvider.verified && <ShieldCheck size={14} color="#29D9A8" />}
                  </h4>
                  <p>
                    {selectedProvider.profession} · <MapPin size={11} style={{ verticalAlign: "middle" }} />{" "}
                    {selectedProvider.distance} away · ETA {selectedProvider.eta}
                  </p>
                </div>
              </div>

              <div className="confirm-summary">
                <div>
                  <span>Booking Reference</span>
                  <strong>{currentBooking?.bookingId}</strong>
                </div>
                <div>
                  <span>Requested Slot</span>
                  <strong>{form.slot}</strong>
                </div>
                <div>
                  <span>Address</span>
                  <strong>{form.address}</strong>
                </div>
                <div>
                  <span>Total Payable</span>
                  <strong>₹{total}</strong>
                </div>
              </div>

              <div className="status-actions-row">
                <button type="button" className="btn-secondary" onClick={handleCancelRequest}>
                  Cancel Request
                </button>
                <button type="button" className="btn-primary" onClick={handleDismissToBookings}>
                  <Compass size={16} /> Explore Other Services
                </button>
              </div>

              <p className="booking-minimize-hint">
                <CheckCircle2 size={13} style={{ verticalAlign: "middle", marginRight: 4, color: "var(--accent-teal)" }} />
                Click <strong>✕</strong> or <strong>Explore Other Services</strong> to save this booking as <strong>In-Progress</strong> in your Bookings section while you browse.
              </p>
            </div>
          </div>
        </section>
      </>
    );
  }

  // --- STATE: ACCEPTED (Provider Confirmed Real-Time) ---
  if (bookingStatus === "accepted") {
    return (
      <>
        <TopBar />
        <section className="booking-page">
          <div className="container">
            <div className="realtime-booking-status-card">
              <div
                style={{
                  width: "72px",
                  height: "72px",
                  borderRadius: "50%",
                  background: "rgba(41, 217, 168, 0.15)",
                  color: "var(--accent-teal)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircle2 size={46} />
              </div>

              <div>
                <span className="realtime-pill pill-accepted">
                  <Check size={14} /> Request Accepted by Provider
                </span>
                <h2 style={{ marginTop: "12px" }}>Booking Confirmed!</h2>
                <p>
                  <strong>{selectedProvider.name}</strong> accepted your request! They are arriving for your{" "}
                  <strong>{service.name.toLowerCase()}</strong> on <strong>{form.slot.toLowerCase()}</strong>.
                </p>
              </div>

              <div className="target-provider-banner">
                <div
                  className="target-provider-avatar"
                  style={{
                    background: `${selectedProvider.color}25`,
                    color: selectedProvider.color,
                  }}
                >
                  {selectedProvider.initials}
                </div>
                <div className="target-provider-details">
                  <h4>
                    {selectedProvider.name} <ShieldCheck size={14} color="#29D9A8" />
                  </h4>
                  <p>
                    {selectedProvider.profession} · <Star size={12} fill="#ffb800" color="#ffb800" />{" "}
                    {selectedProvider.rating} ({selectedProvider.jobs} jobs) · ETA: {selectedProvider.eta}
                  </p>
                </div>
              </div>

              <div className="confirm-summary">
                <div>
                  <span>Booking ID</span>
                  <strong>{currentBooking?.bookingId}</strong>
                </div>
                <div>
                  <span>Assigned Professional</span>
                  <strong>{selectedProvider.name}</strong>
                </div>
                <div>
                  <span>Service Slot</span>
                  <strong>{form.slot}</strong>
                </div>
                <div>
                  <span>Total Amount</span>
                  <strong>₹{total}</strong>
                </div>
              </div>

              <div className="status-actions-row">
                <Link to="/dashboard" className="btn-secondary">
                  Go to Dashboard
                </Link>
                <Link to={`/tracking/${currentBooking?.bookingId}`} className="btn-primary">
                  Track Pro Live
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  // --- STATE: DECLINED (Provider Declined Real-Time) ---
  if (bookingStatus === "declined") {
    return (
      <>
        <TopBar />
        <section className="booking-page">
          <div className="container">
            <div className="realtime-booking-status-card">
              <div
                style={{
                  width: "72px",
                  height: "72px",
                  borderRadius: "50%",
                  background: "rgba(255, 75, 75, 0.15)",
                  color: "#ff4b4b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <XCircle size={46} />
              </div>

              <div>
                <span className="realtime-pill pill-declined">
                  <AlertTriangle size={14} /> Request Declined
                </span>
                <h2 style={{ marginTop: "12px" }}>Provider Unavailable</h2>
                <p>
                  <strong>{selectedProvider.name}</strong> was unable to accept this booking right now.
                  {declineReason && ` Reason: "${declineReason}"`}
                </p>
              </div>

              <div className="status-actions-row">
                <button type="button" className="btn-primary" onClick={handleRetryWithDifferentProvider}>
                  <RotateCcw size={15} /> Select Another Nearby Provider
                </button>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  // --- DEFAULT STATE: IDLE (Booking Form with Provider Selection) ---
  return (
    <>
      <TopBar />
      <section className="booking-page">
        <div className="container">
          <Link to="/services" className="back-link">
            <ArrowLeft size={14} />
            Choose a different service
          </Link>

          <div className="booking-layout">
            <form className="booking-form" onSubmit={handleConfirmBooking}>
              <h1>Book {service.name}</h1>
              <p className="booking-tagline">{service.tagline}</p>

              {/* Step 1: Select Nearby Provider */}
              <div className="provider-select-section">
                <div className="provider-select-title">
                  <span>Select Nearby Service Provider</span>
                  <small>
                    <Radio size={12} /> Real-time Matching
                  </small>
                </div>

                <div className="provider-options-grid">
                  {professionals.map((pro) => {
                    const isSelected = selectedProvider?.id === pro.id;
                    return (
                      <div
                        key={pro.id}
                        className={`provider-option-card ${isSelected ? "selected" : ""}`}
                        onClick={() => setSelectedProvider(pro)}
                        role="button"
                        tabIndex={0}
                      >
                        <div className="provider-option-card-top">
                          <div
                            className="provider-option-avatar"
                            style={{ background: `${pro.color}25`, color: pro.color }}
                          >
                            {pro.initials}
                          </div>
                          <div className="provider-option-info">
                            <h4>
                              {pro.name} {pro.verified && <ShieldCheck size={14} color="#29D9A8" />}
                            </h4>
                            <p>{pro.profession}</p>
                          </div>
                        </div>

                        <div className="provider-option-meta">
                          <span>
                            <Star size={11} fill="#ffb800" color="#ffb800" /> {pro.rating}
                          </span>
                          <span>
                            <MapPin size={11} /> {pro.distance}
                          </span>
                          <span>
                            <Clock size={11} /> {pro.eta}
                          </span>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span className="provider-option-badge">
                            {pro.available ? "● Available" : "Busy"}
                          </span>
                          {isSelected && (
                            <span style={{ color: "var(--accent-orange)", fontSize: "12px", fontWeight: "700" }}>
                              ✓ Selected
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Customer Details */}
              <label className="booking-field">
                <span>Full name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Your name"
                />
              </label>

              <label className="booking-field">
                <span>
                  <MapPin size={13} /> Service address
                </span>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="House / flat, street, area"
                />
              </label>

              <label className="booking-field">
                <span>
                  <CalendarClock size={13} /> Preferred slot
                </span>
                <select value={form.slot} onChange={(e) => update("slot", e.target.value)}>
                  {slots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>

              <label className="booking-field">
                <span>Promo code (optional)</span>
                <input
                  type="text"
                  value={form.promo}
                  onChange={(e) => update("promo", e.target.value)}
                  placeholder="FIRST20"
                />
              </label>

              <button type="submit" className="booking-submit">
                Confirm & Send Request to {selectedProvider?.name || "Provider"} · ₹{total}
              </button>
            </form>

            <aside className="booking-summary">
              <h2>Order summary</h2>
              <div className="booking-summary-row">
                <span>{service.name}</span>
                <span>₹{service.price}</span>
              </div>
              <div className="booking-summary-row">
                <span>Assigned Pro</span>
                <span>{selectedProvider?.name || "Nearest Pro"}</span>
              </div>
              <div className="booking-summary-row">
                <span>Estimated Arrival</span>
                <span>{selectedProvider?.eta || "20 mins"}</span>
              </div>
              {discount > 0 && (
                <div className="booking-summary-row booking-summary-discount">
                  <span>FIRST20 discount</span>
                  <span>-₹{service.price - total}</span>
                </div>
              )}
              <div className="booking-summary-row booking-summary-total">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
