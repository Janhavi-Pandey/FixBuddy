import { Server } from "socket.io";

// In-memory store for active job requests and connected providers
const activeBookings = new Map();
const connectedProviders = new Map(); // socketId -> providerInfo

export function setupSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Provider joins their room
    socket.on("join_provider", (providerData) => {
      const providerId = providerData?.id || providerData?.providerId || "pro-1";
      const roomName = `provider:${providerId}`;
      socket.join(roomName);
      socket.join("providers_all");

      connectedProviders.set(socket.id, {
        socketId: socket.id,
        providerId,
        name: providerData?.name || "Service Partner",
        category: providerData?.category || "General",
        joinedAt: new Date().toISOString(),
      });

      console.log(`[Socket] Provider ${providerId} (${providerData?.name || "Partner"}) joined room ${roomName}`);

      socket.emit("provider_joined", {
        success: true,
        providerId,
        room: roomName,
        message: `Registered as active provider (${roomName})`,
      });

      // Send any existing pending requests for this provider
      const pendingForMe = Array.from(activeBookings.values()).filter(
        (b) => (b.providerId === providerId || b.targetProviderId === providerId) && b.status === "pending"
      );
      if (pendingForMe.length > 0) {
        socket.emit("existing_pending_requests", pendingForMe);
      }
    });

    // Customer joins their personal room and booking room
    socket.on("join_customer", ({ customerId, bookingId }) => {
      if (customerId) {
        socket.join(`customer:${String(customerId)}`);
        console.log(`[Socket] Customer ${customerId} joined customer:${customerId}`);
      }
      if (bookingId) {
        socket.join(`booking:${bookingId}`);
        console.log(`[Socket] Joined booking room: booking:${bookingId}`);
      }
    });

    // Customer sends a real-time booking / job request
    socket.on("send_job_request", (bookingData) => {
      const bookingId = bookingData.bookingId || `FB-${Math.floor(1000 + Math.random() * 9000)}`;
      const enrichedBooking = {
        ...bookingData,
        bookingId,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      activeBookings.set(bookingId, enrichedBooking);

      console.log(`[Socket] New Job Request ${bookingId} for provider: ${bookingData.providerId}`);

      // 1. Confirm to the customer that request is queued/sent
      socket.emit("job_request_sent", {
        success: true,
        bookingId,
        booking: enrichedBooking,
      });

      // 2. Broadcast to targeted provider room
      const targetRoom = `provider:${bookingData.providerId}`;
      io.to(targetRoom).emit("new_job_request", enrichedBooking);

      // 3. Also broadcast to providers_all room (with target info) so any active partner dashboard receives it
      io.to("providers_all").emit("new_job_request", enrichedBooking);
    });

    // Provider accepts or declines the job request
    socket.on("provider_response", ({ bookingId, status, providerId, providerName, reason, estimatedArrival }) => {
      console.log(`[Socket] Provider ${providerId} responded to ${bookingId}: ${status}`);

      const booking = activeBookings.get(bookingId);
      const updatedBooking = {
        ...(booking || {}),
        bookingId,
        status, // "accepted" or "declined"
        providerId: providerId || booking?.providerId,
        providerName: providerName || booking?.providerName,
        respondedAt: new Date().toISOString(),
        estimatedArrival: estimatedArrival || "15-20 mins",
        declineReason: reason || (status === "declined" ? "Provider is currently unavailable" : undefined),
      };

      activeBookings.set(bookingId, updatedBooking);

      // Notify the customer directly in multiple ways to ensure delivery:
      // A. To the specific booking room
      io.to(`booking:${bookingId}`).emit("booking_status_updated", updatedBooking);

      // B. To the customer room if customerId exists
      if (booking?.customerId) {
        io.to(`customer:${booking.customerId}`).emit("booking_status_updated", updatedBooking);
      }

      // C. Broadcast general status update
      io.emit("booking_status_changed", updatedBooking);

      // Acknowledge to the responding provider
      socket.emit("response_acknowledged", {
        success: true,
        bookingId,
        status,
      });
    });

    // Customer cancels pending request
    socket.on("cancel_job_request", ({ bookingId, customerId: _customerId }) => {
      console.log(`[Socket] Customer cancelled booking: ${bookingId}`);
      if (activeBookings.has(bookingId)) {
        const b = activeBookings.get(bookingId);
        b.status = "cancelled";
        activeBookings.set(bookingId, b);

        io.to(`booking:${bookingId}`).emit("booking_status_updated", b);
        io.to("providers_all").emit("job_request_cancelled", { bookingId });
      }
    });

    socket.on("disconnect", () => {
      connectedProviders.delete(socket.id);
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}
