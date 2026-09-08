import { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, CheckCircle2, CalendarClock, MapPin } from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import { services } from "../data/services.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Booking.css";

const slots = ["Today, 4:00 PM", "Today, 6:00 PM", "Tomorrow, 10:00 AM", "Tomorrow, 2:00 PM"];

export default function Booking() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoggedIn } = useAuth();

  const service = services.find((s) => s.id === serviceId) || services[0];

  const [form, setForm] = useState({
    name: user?.name || "",
    address: "",
    slot: slots[0],
    promo: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    }
  }, [isLoggedIn, navigate, location.pathname]);

  useEffect(() => {
    if (user?.name && !form.name) {
      setForm((prev) => ({ ...prev, name: user.name }));
    }
  }, [user]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
  }

  const discount = form.promo.trim().toUpperCase() === "FIRST20" ? 0.2 : 0;
  const total = Math.round(service.price * (1 - discount));

  if (!isLoggedIn) {
    return null; // Will redirect via useEffect
  }

  if (submitted) {
    return (
      <>
        <TopBar />
        <section className="booking-page">
          <div className="container booking-confirm">
            <CheckCircle2 size={48} className="confirm-icon" />
            <h1>Booking confirmed!</h1>
            <p>
              Your {service.name.toLowerCase()} request for {form.slot.toLowerCase()} has
              been sent. A verified FixBuddy pro will reach out shortly.
            </p>
            <div className="confirm-summary">
              <div>
                <span>Customer</span>
                <strong>{form.name}</strong>
              </div>
              <div>
                <span>Service</span>
                <strong>{service.name}</strong>
              </div>
              <div>
                <span>Slot</span>
                <strong>{form.slot}</strong>
              </div>
              <div>
                <span>Total</span>
                <strong>₹{total}</strong>
              </div>
            </div>
            <Link to="/" className="booking-submit" style={{ display: "inline-flex" }}>
              Back to home
            </Link>
          </div>
        </section>
      </>
    );
  }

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
            <form className="booking-form" onSubmit={handleSubmit}>
              <h1>Book {service.name}</h1>
              <p className="booking-tagline">{service.tagline}</p>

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
                Confirm booking · ₹{total}
              </button>
            </form>

            <aside className="booking-summary">
              <h2>Order summary</h2>
              <div className="booking-summary-row">
                <span>{service.name}</span>
                <span>₹{service.price}</span>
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
