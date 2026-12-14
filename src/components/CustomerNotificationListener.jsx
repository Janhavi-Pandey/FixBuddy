import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getSocket, playChimeSound } from "../services/socket.js";
import "./CustomerNotificationListener.css";

export default function CustomerNotificationListener() {
  const { user } = useAuth();
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    // Only listen for customer notifications if user is logged in and not a partner
    if (user?.role === "partner") return;

    const socket = getSocket();

    function joinCustomerRoom() {
      if (user?.dbId) {
        socket.emit("join_customer", { customerId: user.dbId });
      }
    }

    if (socket.connected) {
      joinCustomerRoom();
    }
    socket.on("connect", joinCustomerRoom);

    function handleBookingStatusUpdate(data) {
      console.log("[CustomerNotificationListener] Received booking update:", data);
      if (!data?.bookingId) return;

      if (data.status === "accepted") {
        playChimeSound("accept");

        setActiveAlert({
          type: "accepted",
          bookingId: data.bookingId,
          title: "Booking Accepted",
          message: `${data.providerName || "Service Partner"} accepted your booking (${data.bookingId})! ETA: ${data.estimatedArrival || "15-20 mins"}.`,
          link: `/tracking/${data.bookingId}`,
          linkLabel: "Track Service Live",
        });
      } else if (data.status === "declined") {
        playChimeSound("decline");

        setActiveAlert({
          type: "declined",
          bookingId: data.bookingId,
          title: "Booking Update",
          message: `${data.providerName || "The provider"} is unavailable for booking ${data.bookingId}. You can explore other services or select another professional.`,
          link: "/services",
          linkLabel: "Explore Other Services",
        });
      }
    }

    socket.on("booking_status_updated", handleBookingStatusUpdate);
    socket.on("booking_status_changed", handleBookingStatusUpdate);

    return () => {
      socket.off("connect", joinCustomerRoom);
      socket.off("booking_status_updated", handleBookingStatusUpdate);
      socket.off("booking_status_changed", handleBookingStatusUpdate);
    };
  }, [user?.dbId, user?.role]);

  // Auto-dismiss alert after 9 seconds
  useEffect(() => {
    if (!activeAlert) return;
    const timer = setTimeout(() => {
      setActiveAlert(null);
    }, 9000);
    return () => clearTimeout(timer);
  }, [activeAlert]);

  if (!activeAlert) return null;

  return (
    <aside className={`customer-global-alert alert-${activeAlert.type}`} role="alert">
      <div className="customer-alert-icon">
        {activeAlert.type === "accepted" ? (
          <CheckCircle2 size={22} color="var(--accent-teal, #29d9a8)" />
        ) : (
          <AlertTriangle size={22} color="#ff6b6b" />
        )}
      </div>
      <div className="customer-alert-content">
        <strong>{activeAlert.title}</strong>
        <p>{activeAlert.message}</p>
        <div className="customer-alert-links">
          <Link
            to={activeAlert.link}
            className="customer-alert-action"
            onClick={() => setActiveAlert(null)}
          >
            {activeAlert.linkLabel} →
          </Link>
          <Link
            to="/history"
            className="customer-alert-secondary"
            onClick={() => setActiveAlert(null)}
          >
            View Bookings
          </Link>
        </div>
      </div>
      <button
        type="button"
        className="customer-alert-close"
        onClick={() => setActiveAlert(null)}
        aria-label="Close notification"
      >
        <X size={16} />
      </button>
    </aside>
  );
}
