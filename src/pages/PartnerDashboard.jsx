import { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Star,
  IndianRupee,
  CheckCircle,
  CalendarDays,
  CalendarClock,
  Check,
  CircleDollarSign,
  MapPin,
  Phone,
  User,
  LogOut,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  Bell,
  ChevronDown,
  ClipboardList,
  History,
  Mail,
  LayoutDashboard,
  Menu,
  Percent,
  PhoneCall,
  Sparkles,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getSocket, playChimeSound } from "../services/socket.js";
import { professionals } from "../data/professionals.js";
import "./PartnerDashboard.css";

const partnerSections = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "requests", label: "Job Requests", icon: ClipboardList },
  { id: "active", label: "Active Jobs", icon: Briefcase },
  { id: "history", label: "Job History", icon: History },
  { id: "earnings", label: "Earnings", icon: Wallet },
  { id: "profile", label: "Profile", icon: UserRound },
];

export default function PartnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [isAvailable, setIsAvailable] = useState(true);
  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Real-time Socket.io state for Provider
  const [incomingRequest, setIncomingRequest] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  // Map professionalProfileId to mock ID for Socket.IO compatibility
  const activeProId = useMemo(() => {
    const profileIdToMockId = {
      1: "pro-1",
      2: "pro-2",
      3: "pro-3",
    };
    return profileIdToMockId[user?.professionalProfileId] || "pro-1";
  }, [user?.professionalProfileId]);
  const [toastMessage, setToastMessage] = useState(null);

  // Database-backed booking state
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [earningsLoading, setEarningsLoading] = useState(true);
  const [earningsError, setEarningsError] = useState(null);

  // Hardcoded leads for new Socket.IO requests (not yet persisted)
  const [leads, setLeads] = useState([]);

  // Derive job lists from database bookings
  const activeJobs = bookings.filter((b) => b.status === "in_progress" || b.status === "accepted");
  const upcomingJobs = bookings.filter((b) => b.status === "accepted");
  const completedJobs = bookings.filter((b) => b.status === "completed");
  const cancelledJobs = bookings.filter((b) => b.status === "cancelled");

  // Count pending jobs for the requests section
  const pendingJobs = bookings.filter((b) => b.status === "pending");

  // Fetch bookings from database on mount and when professionalProfileId changes
  const fetchBookings = useCallback(async () => {
    if (!user?.professionalProfileId) {
      console.warn("[PartnerDashboard] No professionalProfileId available, skipping fetch");
      setBookingsLoading(false);
      return;
    }

    console.log("[PartnerDashboard] Fetching bookings for professionalProfileId:", user.professionalProfileId);
    setBookingsLoading(true);
    setBookingsError(null);

    try {
      const response = await fetch(`/api/bookings?professionalProfileId=${user.professionalProfileId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }

      const data = await response.json();
      console.log("[PartnerDashboard] Fetched bookings:", data.length, "bookings");

      // Map database bookings to dashboard format
      const mappedBookings = data.map((b) => ({
        id: b.id.toString(),
        bookingId: b.id.toString(),
        customerName: b.customerName,
        phone: b.customerPhone,
        service: b.serviceName,
        issue: b.notes || "Service request",
        location: b.serviceCity,
        distance: undefined, // Not available from database
        date: b.scheduledDate,
        time: b.scheduledTime,
        amount: b.agreedTotalPrice,
        status: b.status,
        progress: b.status === "in_progress" ? 65 : 0, // Only in-progress jobs have progress
      }));

      setBookings(mappedBookings);
    } catch (err) {
      console.error("[PartnerDashboard] Error fetching bookings:", err);
      setBookingsError("Failed to load bookings. Please try again.");
    } finally {
      setBookingsLoading(false);
    }
  }, [user?.professionalProfileId]);

  const fetchEarnings = useCallback(async () => {
    if (!user?.professionalProfileId) {
      setEarnings(null);
      setEarningsLoading(false);
      return;
    }

    setEarningsLoading(true);
    setEarningsError(null);

    try {
      const today = new Date().toISOString().slice(0, 10);
      const baseUrl = `/api/professionals/${user.professionalProfileId}/earnings`;
      const [response, todayResponse] = await Promise.all([
        fetch(baseUrl),
        fetch(`${baseUrl}?startDate=${today}&endDate=${today}`),
      ]);
      const [data, todayData] = await Promise.all([response.json(), todayResponse.json()]);
      if (!response.ok || !todayResponse.ok) {
        throw new Error(data.message || todayData.message || "Failed to fetch earnings");
      }

      setEarnings({ ...data, todayEarnings: todayData.totalEarnings });
    } catch (err) {
      console.error("[PartnerDashboard] Error fetching earnings:", err);
      setEarningsError("Failed to load earnings. Please try again.");
    } finally {
      setEarningsLoading(false);
    }
  }, [user?.professionalProfileId]);

  // Fetch on mount and when professionalProfileId becomes available
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  function showToast(msg) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 4500);
  }

  // Socket.io connection and room listener for Partner/Provider
  useEffect(() => {
    const socket = getSocket();

    function onConnect() {
      setSocketConnected(true);
      console.log("[PartnerDashboard] Connected to socket:", socket.id);
      // Join active provider room and personal partner room
      socket.emit("join_provider", {
        id: activeProId,
        name: user?.name || "Rajesh Kumar",
        category: user?.category || "Electrical",
      });
      if (user?.id && user.id !== activeProId) {
        socket.emit("join_provider", {
          id: user.id,
          name: user?.name,
        });
      }
    }

    if (socket.connected) {
      onConnect();
    } else {
      socket.connect();
    }

    socket.on("connect", onConnect);

    socket.on("disconnect", () => {
      setSocketConnected(false);
    });

    // Listen for incoming real-time job requests from customers
    function handleNewJobRequest(jobData) {
      console.log("[PartnerDashboard] New job request received:", jobData);
      // Check if targeted to active persona or all providers
      if (
        !jobData.providerId ||
        jobData.providerId === activeProId ||
        jobData.providerId === user?.id ||
        jobData.targetProviderId === activeProId
      ) {
        playChimeSound("request");
        setIncomingRequest(jobData);

        // Immediately add to Job Requests (leads) so if crossed/dismissed it remains accessible
        const newLead = {
          id: jobData.bookingId,
          bookingId: jobData.bookingId,
          customerName: jobData.customerName || "Customer",
          phone: jobData.customerPhone || jobData.phone || "+91 98765 43210",
          service: jobData.serviceName || jobData.service || "Service Request",
          issue: jobData.notes || "Live Real-Time Booking",
          location: jobData.address || jobData.location || "Nearby location",
          distance: jobData.distance || "2.0 km away",
          date: jobData.slot?.split(",")[0]?.trim() || "Today",
          time: jobData.slot?.split(",")[1]?.trim() || "4:00 PM",
          amount: Number(jobData.amount) || 499,
          status: "pending",
          rawJobData: jobData,
        };

        setLeads((prev) => {
          const exists = prev.some((l) => l.bookingId === newLead.bookingId || l.id === newLead.id);
          return exists ? prev : [newLead, ...prev];
        });
      }
    }

    function handleExistingRequests(requests) {
      if (!Array.isArray(requests) || requests.length === 0) return;
      const mapped = requests.map((jobData) => ({
        id: jobData.bookingId,
        bookingId: jobData.bookingId,
        customerName: jobData.customerName || "Customer",
        phone: jobData.customerPhone || jobData.phone || "+91 98765 43210",
        service: jobData.serviceName || jobData.service || "Service Request",
        issue: jobData.notes || "Live Real-Time Booking",
        location: jobData.address || jobData.location || "Nearby location",
        distance: jobData.distance || "2.0 km away",
        date: jobData.slot?.split(",")[0]?.trim() || "Today",
        time: jobData.slot?.split(",")[1]?.trim() || "4:00 PM",
        amount: Number(jobData.amount) || 499,
        status: "pending",
        rawJobData: jobData,
      }));

      setLeads((prev) => {
        const existingIds = new Set(prev.map((l) => l.bookingId || l.id));
        const newItems = mapped.filter((m) => !existingIds.has(m.bookingId) && !existingIds.has(m.id));
        return [...newItems, ...prev];
      });
    }

    function handleJobCancelled({ bookingId }) {
      setIncomingRequest((prev) => {
        if (prev?.bookingId === bookingId) {
          showToast(`Customer cancelled booking ${bookingId}.`);
          return null;
        }
        return prev;
      });
      setLeads((prev) => prev.filter((item) => item.bookingId !== bookingId && item.id !== bookingId));
    }

    socket.on("new_job_request", handleNewJobRequest);
    socket.on("job_request_cancelled", handleJobCancelled);
    socket.on("existing_pending_requests", handleExistingRequests);

    return () => {
      socket.off("connect", onConnect);
      socket.off("new_job_request", handleNewJobRequest);
      socket.off("job_request_cancelled", handleJobCancelled);
      socket.off("existing_pending_requests", handleExistingRequests);
    };
  }, [user, activeProId]);

  // Dismiss incoming modal via cross button without declining - preserves job in Job Requests section
  function handleDismissIncomingModal() {
    if (!incomingRequest) return;
    const bookingId = incomingRequest.bookingId;
    setIncomingRequest(null);
    showToast(`Popup dismissed. Request ${bookingId} is saved in your "Job Requests" tab.`);
  }

  // Allow closing the popup modal with the Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && incomingRequest) {
        handleDismissIncomingModal();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [incomingRequest]);

  async function handleAcceptIncomingJob() {
    if (!incomingRequest) return;
    const socket = getSocket();

    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Persist to database first
    const bookingId = incomingRequest.bookingId;

    // Check if bookingId looks like a numeric database ID (not an FB-#### format)
    if (!bookingId || bookingId.startsWith("FB-")) {
      console.error("[PartnerDashboard] Cannot accept booking with non-database ID:", bookingId);
      setIncomingRequest(null);
      showToast("This booking cannot be accepted via Socket.IO. Please use the database-backed booking flow.");
      return;
    }

    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "accepted",
          professionalProfileId: user.professionalProfileId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("[PartnerDashboard] API error:", errorData);
        throw new Error(errorData.message || "Failed to accept booking");
      }

      // Only after database update succeeds, emit Socket.IO for real-time feedback
      socket.emit("provider_response", {
        bookingId: incomingRequest.bookingId,
        status: "accepted",
        providerId: activeProId,
        providerName,
        estimatedArrival: currentPro?.eta || "15-20 mins",
      });

      playChimeSound("accept");

      setIncomingRequest(null);

      // Refresh bookings from the database
      await fetchBookings();

      selectSection("active");
      showToast(`✓ Accepted job ${bookingId}! Customer notified.`);
    } catch (err) {
      console.error("[PartnerDashboard] Error accepting incoming job:", err);
      showToast("Failed to accept job. Please try again.");
    }
  }

  async function handleDeclineIncomingJob(reason = "Provider is currently unavailable") {
    if (!incomingRequest) return;
    const socket = getSocket();
    const bookingId = incomingRequest.bookingId;

    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Persist decline to database first
    try {
      const response = await fetch(`/api/bookings/${bookingId}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professionalProfileId: user.professionalProfileId,
          reason,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to decline booking");
      }

      // Only after database update succeeds, emit Socket.IO for real-time feedback
      socket.emit("provider_response", {
        bookingId,
        status: "declined",
        providerId: activeProId,
        providerName,
        reason,
      });

      playChimeSound("decline");

      setLeads((prev) => prev.filter((item) => item.bookingId !== bookingId && item.id !== bookingId));
      setIncomingRequest(null);
      showToast(`Declined job ${bookingId}. Customer notified.`);
    } catch (err) {
      console.error("[PartnerDashboard] Error declining incoming job:", err);
      showToast("Failed to decline job. Please try again.");
    }
  }

  async function handleAcceptJob(jobId) {
    const job = leads.find((item) => item.id === jobId || item.bookingId === jobId);
    if (!job) return;

    const socket = getSocket();
    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Persist to database first
    const bookingId = job.bookingId || job.id;

    // Check if bookingId looks like a numeric database ID (not an FB-#### format)
    if (!bookingId || bookingId.startsWith("FB-")) {
      console.error("[PartnerDashboard] Cannot accept booking with non-database ID:", bookingId);
      setLeads((prev) => prev.filter((item) => item.id !== jobId && item.bookingId !== jobId));
      setIncomingRequest((prev) => (prev?.bookingId === bookingId ? null : prev));
      showToast("This booking cannot be accepted via Socket.IO. Please use the database-backed booking flow.");
      return;
    }

    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "accepted",
          professionalProfileId: user.professionalProfileId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("[PartnerDashboard] API error:", errorData);
        throw new Error(errorData.message || "Failed to accept booking");
      }

      // Only after database update succeeds, emit Socket.IO for real-time feedback
      socket.emit("provider_response", {
        bookingId: job.bookingId || job.id,
        status: "accepted",
        providerId: activeProId,
        providerName,
        estimatedArrival: currentPro?.eta || "15-20 mins",
      });

      playChimeSound("accept");

      // Remove from leads (Socket.IO requests)
      setLeads((prev) => prev.filter((item) => item.id !== jobId && item.bookingId !== jobId));
      setIncomingRequest((prev) => (prev?.bookingId === bookingId ? null : prev));

      // Refresh bookings from the database
      await fetchBookings();

      selectSection("active");
      showToast(`✓ Accepted job ${bookingId}! Customer notified.`);
    } catch (err) {
      console.error("[PartnerDashboard] Error accepting job:", err);
      showToast("Failed to accept job. Please try again.");
    }
  }

  async function handleDeclineJob(jobId, reason = "Declined by partner") {
    const job = leads.find((item) => item.id === jobId || item.bookingId === jobId);
    if (!job) return;

    const socket = getSocket();
    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Persist decline to database first
    const bookingId = job.bookingId || job.id;

    // Check if bookingId looks like a numeric database ID (not an FB-#### format)
    if (!bookingId || bookingId.startsWith("FB-")) {
      console.error("[PartnerDashboard] Cannot decline booking with non-database ID:", bookingId);
      setLeads((prev) => prev.filter((item) => item.id !== jobId && item.bookingId !== jobId));
      setIncomingRequest((prev) => (prev?.bookingId === bookingId ? null : prev));
      showToast("This booking cannot be declined via Socket.IO. Please use the database-backed booking flow.");
      return;
    }

    try {
      const response = await fetch(`/api/bookings/${bookingId}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professionalProfileId: user.professionalProfileId,
          reason,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to decline booking");
      }

      // Only after database update succeeds, emit Socket.IO for real-time feedback
      socket.emit("provider_response", {
        bookingId: job.bookingId || job.id,
        status: "declined",
        providerId: activeProId,
        providerName,
        reason,
      });

      playChimeSound("decline");

      // Remove from leads
      setLeads((prev) => prev.filter((item) => item.id !== jobId && item.bookingId !== jobId));
      setIncomingRequest((prev) => (prev?.bookingId === bookingId ? null : prev));

      // Refresh bookings from the database
      await fetchBookings();

      showToast(`Declined request ${job.bookingId || job.id}. Customer notified.`);
    } catch (err) {
      console.error("[PartnerDashboard] Error declining job:", err);
      showToast("Failed to decline job. Please try again.");
    }
  }

  async function handleUpdateJob(jobId) {
    try {
      const response = await fetch(`/api/bookings/${jobId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "in_progress",
          professionalProfileId: user.professionalProfileId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("[PartnerDashboard] API error:", errorData);
        throw new Error(errorData.message || "Failed to update job status");
      }

      // Refresh bookings from database
      await fetchBookings();

      showToast("Job status updated to in-progress");
    } catch (err) {
      console.error("[PartnerDashboard] Error updating job:", err);
      showToast(err.message || "Failed to update job. Please try again.");
    }
  }

  async function handleCompleteJob(jobId) {
    try {
      const response = await fetch(`/api/bookings/${jobId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "completed",
          professionalProfileId: user.professionalProfileId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("[PartnerDashboard] API error:", errorData);
        throw new Error(errorData.message || "Failed to complete job");
      }

      // Refresh bookings and earnings from the database
      await Promise.all([fetchBookings(), fetchEarnings()]);

      showToast("Job completed successfully!");
    } catch (err) {
      console.error("[PartnerDashboard] Error completing job:", err);
      showToast(err.message || "Failed to complete job. Please try again.");
    }
  }

  // Accept a database booking (from pendingJobs)
  async function handleAcceptBooking(bookingId) {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "accepted",
          professionalProfileId: user.professionalProfileId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("[PartnerDashboard] API error:", errorData);
        throw new Error(errorData.message || "Failed to accept booking");
      }

      // Refresh bookings from database
      await fetchBookings();

      showToast(`✓ Accepted booking ${bookingId}!`);
    } catch (err) {
      console.error("[PartnerDashboard] Error accepting booking:", err);
      showToast(err.message || "Failed to accept booking. Please try again.");
    }
  }

  // Decline a database booking (from pendingJobs)
  async function handleDeclineBooking(bookingId) {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professionalProfileId: user.professionalProfileId,
          reason: "Declined by partner",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("[PartnerDashboard] API error:", errorData);
        throw new Error(errorData.message || "Failed to decline booking");
      }

      // Refresh bookings from database
      await fetchBookings();

      showToast(`Declined booking ${bookingId}.`);
    } catch (err) {
      console.error("[PartnerDashboard] Error declining booking:", err);
      showToast(err.message || "Failed to decline booking. Please try again.");
    }
  }

  function selectSection(section) {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setNotificationsOpen(false);
  }

  function handleDismissIncomingModal() {
    if (!incomingRequest) return;
    const bookingId = incomingRequest.bookingId;
    setIncomingRequest(null);
    showToast(`Popup dismissed. Request ${bookingId} is saved in your "Job Requests" tab.`);
  }

  function handleLogout() {
    logout();
    navigate("/login?role=partner");
  }

  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  const isToday = (date) =>
    date === "Today" ||
    (date &&
      new Date(date).toDateString() === new Date().toDateString());
  const todayEarnings = earnings?.todayEarnings ?? 0;
  const todayJobs = activeJobs.filter((job) => isToday(job.date)).length +
    completedJobs.filter((job) => isToday(job.date)).length;
  const totalEarnings = earnings?.totalEarnings ?? 0;
  const averageRating = user?.rating || 4.9;
  const completionRate = 98.5;
  const requestCount = leads.length;
  const detailId = searchParams.get("job");
  const detailJob = [...leads, ...activeJobs, ...upcomingJobs, ...completedJobs]
    .find((job) => job.id === detailId);

  function closeJobDetails() {
    setSearchParams((params) => {
      params.delete("job");
      return params;
    });
  }

  function renderJobDetailsLink(job) {
    return (
      <Link className="partner-text-link" to={`?job=${encodeURIComponent(job.id)}`}>
        View details <ArrowRight size={14} />
      </Link>
    );
  }

  function formatJobSchedule(job) {
    if (!job) return "Scheduled";
    if (!job.time) return job.date || "Today";
    const dateStr = job.date || "Today";
    return typeof job.time === "string" ? `${dateStr}, ${job.time.replace(`${dateStr}, `, "")}` : `${dateStr}`;
  }

  function renderRequestCard(job) {
    const isFromLeads = leads.some((l) => l.id === job.id || l.bookingId === job.bookingId);
    return (
      <article className="partner-job-card partner-request-card" key={job.id}>
        <div className="partner-job-card-top">
          <div>
            <span className="partner-job-reference">{job.bookingId}</span>
            <h3>{job.service}</h3>
          </div>
          <strong className="partner-job-price">₹{job.amount.toLocaleString("en-IN")}</strong>
        </div>
        <p className="partner-job-issue">{job.issue}</p>
        <div className="partner-job-facts">
          <span><UserRound size={14} /> {job.customerName}</span>
          <span><MapPin size={14} /> {job.location}{job.distance ? ` · ${job.distance}` : ""}</span>
          <span><CalendarClock size={14} /> {formatJobSchedule(job)}</span>
        </div>
        <div className="partner-job-card-footer">
          {renderJobDetailsLink(job)}
          <div className="partner-job-actions">
            <button type="button" className="partner-decline-button" onClick={() => isFromLeads ? handleDeclineJob(job.id) : handleDeclineBooking(job.bookingId)}>
              Decline
            </button>
            <button type="button" className="partner-accept-button" onClick={() => isFromLeads ? handleAcceptJob(job.id) : handleAcceptBooking(job.bookingId)}>
              <Check size={15} /> Accept
            </button>
          </div>
        </div>
      </article>
    );
  }

  function renderActiveJobCard(job) {
    const isInProgress = job.status === "in_progress";
    const isAccepted = job.status === "accepted";
    const progress = job.progress || (isInProgress ? 65 : 0);
    return (
      <article className="partner-job-card partner-active-card" key={job.id}>
        <div className="partner-job-card-top">
          <div>
            <span className="partner-job-reference">{job.bookingId}</span>
            <h3>{job.service}</h3>
          </div>
          <span className={`partner-job-status ${isInProgress ? "in-progress" : "confirmed"}`}>
            <span /> {isInProgress ? "In progress" : "Confirmed"}
          </span>
        </div>
        <div className="partner-job-facts">
          <span><UserRound size={14} /> {job.customerName}</span>
          <span><MapPin size={14} /> {job.location}</span>
          <span><CalendarClock size={14} /> {formatJobSchedule(job)}</span>
          <span><CircleDollarSign size={14} /> ₹{job.amount.toLocaleString("en-IN")} offered</span>
        </div>
        {isInProgress && (
          <div className="partner-job-progress">
            <div><span>Job progress</span><strong>{progress}%</strong></div>
            <span className="partner-progress-track"><span style={{ width: `${progress}%` }} /></span>
          </div>
        )}
        <div className="partner-job-card-footer">
          {renderJobDetailsLink(job)}
          {isAccepted && (
            <button
              type="button"
              className="partner-accept-button"
              onClick={() => handleUpdateJob(job.id)}
            >
              <ArrowRight size={15} />
              Start job
            </button>
          )}
          {isInProgress && (
            <button
              type="button"
              className="partner-accept-button"
              onClick={() => handleCompleteJob(job.id)}
            >
              <CheckCircle size={15} />
              Complete job
            </button>
          )}
        </div>
      </article>
    );
  }

  function renderScheduledJob(job) {
    return (
      <article className="partner-compact-job" key={job.id}>
        <span className="partner-compact-job-icon"><CalendarDays size={17} /></span>
        <div className="partner-compact-job-info">
          <strong>{job.service}</strong>
          <span>{job.customerName} · {job.location}</span>
          <small>{formatJobSchedule(job)}</small>
        </div>
        <div className="partner-compact-job-end">
          <strong>₹{job.amount.toLocaleString("en-IN")}</strong>
          {renderJobDetailsLink(job)}
        </div>
      </article>
    );
  }

  function renderCompletedJob(job) {
    return (
      <article className="partner-compact-job" key={job.id}>
        <span className="partner-compact-job-icon completed"><CheckCircle size={17} /></span>
        <div className="partner-compact-job-info">
          <strong>{job.service}</strong>
          <span>{job.customerName} · {job.location}</span>
          <small>{job.date}{job.time ? ` · ${job.time}` : ""} · <Star size={11} fill="currentColor" /> {job.rating}</small>
        </div>
        <div className="partner-compact-job-end">
          <strong>₹{job.amount.toLocaleString("en-IN")}</strong>
          {renderJobDetailsLink(job)}
        </div>
      </article>
    );
  }

  if (!user || user.role !== "partner") {
    return (
      <>
        <header className="partner-public-header">
          <Link to="/" className="partner-brand">
            <img src="/FixBuddy-logo.png" alt="" />
            <span>FixBuddy</span>
          </Link>
        </header>
        <div className="partner-unauth-container">
          <AlertCircle size={48} className="unauth-icon" />
          <h2>Partner Access Required</h2>
          <p>Please log in with a partner account to access the Pro dashboard.</p>
          <div className="unauth-actions">
            <Link to="/login?role=partner" className="btn-primary">
              Partner Login
            </Link>
            <Link to="/signup?role=partner" className="btn-secondary">
              Register as Partner
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="partner-app-shell">
      {mobileMenuOpen && (
        <button
          type="button"
          className="partner-sidebar-overlay"
          aria-label="Close partner menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`partner-sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="partner-sidebar-brand">
          <Link to="/" className="partner-brand" title="FixBuddy home">
            <img src="/FixBuddy-logo.png" alt="" />
            <span>FixBuddy</span>
          </Link>
          <button
            type="button"
            className="partner-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="partner-sidebar-profile">
          <div className="partner-avatar">{user.name?.slice(0, 1).toUpperCase() || <User size={22} />}</div>
          <div className="partner-sidebar-profile-copy">
            <strong>{user.name || "Partner Professional"}</strong>
            <span className="partner-sidebar-rating"><Star size={12} fill="currentColor" /> {user.rating || "4.9"} rating</span>
            <span className={`partner-sidebar-status ${isAvailable ? "online" : "offline"}`}>
              <span /> {isAvailable ? "Available" : "Unavailable"}
            </span>
          </div>
        </div>

        <nav className="partner-side-nav" aria-label="Partner dashboard">
          <span className="partner-nav-caption">WORKSPACE</span>
          {partnerSections.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={`partner-nav-item ${activeSection === id ? "active" : ""}`}
              onClick={() => selectSection(id)}
              aria-current={activeSection === id ? "page" : undefined}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === "requests" && leads.some((job) => job.status === "pending") && (
                <span className="partner-nav-count">{leads.filter((job) => job.status === "pending").length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="partner-sidebar-footer">
          <button type="button" className="partner-sidebar-logout" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="partner-main-column">
        <header className="partner-topbar">
          <div className="partner-topbar-start">
            <button
              type="button"
              className="partner-icon-button partner-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open partner menu"
            >
              <Menu size={20} />
            </button>
            <Link to="/" className="partner-topbar-brand" aria-label="FixBuddy home">
              <img src="/FixBuddy-logo.png" alt="" />
              <span>FixBuddy</span>
            </Link>
          </div>

          <div className="partner-topbar-actions">
            {/* Live Socket Status & Provider Persona Display */}
            <div className={`partner-socket-status-badge ${socketConnected ? "connected" : ""}`}>
              <span className="socket-dot" />
              <span>Live Socket:</span>
              <span className="partner-pro-display">
                {user?.name || "Partner"} ({user?.category || "Professional"})
              </span>
            </div>

            <button
              type="button"
              className={`availability-toggle ${isAvailable ? "online" : "offline"}`}
              onClick={() => setIsAvailable((available) => !available)}
              aria-pressed={isAvailable}
            >
              {isAvailable ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
              <span>{isAvailable ? "Available" : "Unavailable"}</span>
            </button>
            <div className="partner-topbar-menu-wrap">
              <button
                type="button"
                className="partner-icon-button partner-notification-button"
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setProfileMenuOpen(false);
                }}
                aria-label={`Notifications${requestCount ? `, ${requestCount} unread` : ""}`}
                aria-expanded={notificationsOpen}
              >
                <Bell size={19} />
                {requestCount > 0 && <span className="partner-unread-badge">{requestCount}</span>}
              </button>
              {notificationsOpen && (
                <div className="partner-popover partner-notifications-popover">
                  <strong>Notifications</strong>
                  <p>{requestCount ? `You have ${requestCount} new job ${requestCount === 1 ? "request" : "requests"}.` : "You’re all caught up."}</p>
                  {requestCount > 0 && <button type="button" onClick={() => selectSection("requests")}>View job requests</button>}
                </div>
              )}
            </div>
            <div className="partner-topbar-menu-wrap">
              <button
                type="button"
                className="partner-profile-menu-button"
                onClick={() => {
                  setProfileMenuOpen((open) => !open);
                  setNotificationsOpen(false);
                }}
                aria-expanded={profileMenuOpen}
                aria-label="Open profile menu"
              >
                <span className="partner-topbar-avatar">{user.name?.slice(0, 1).toUpperCase() || "P"}</span>
                <span className="partner-topbar-name">{user.name || "Partner"}</span>
                <ChevronDown size={15} />
              </button>
              {profileMenuOpen && (
                <div className="partner-popover partner-profile-popover">
                  <strong>{user.name || "Partner Professional"}</strong>
                  <span>{user.email}</span>
                  <button type="button" onClick={() => selectSection("profile")}>View profile</button>
                  <button type="button" onClick={handleLogout}><LogOut size={15} /> Log out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="partner-dashboard-content">
          {activeSection === "overview" && (
            <>
              <section className="partner-welcome">
                <div>
                  <span className="partner-overview-kicker">Your partner workspace</span>
                  <h2>Good day, {user.name?.split(" ")[0] || "Partner"} <span aria-hidden="true">👋</span></h2>
                  <p><CalendarDays size={15} /> {today} <span>·</span> Here’s what’s happening with your work today.</p>
                </div>
                <span className={`partner-availability-chip ${isAvailable ? "online" : "offline"}`}>
                  <span /> You’re {isAvailable ? "available for jobs" : "unavailable"}
                </span>
              </section>

              <section className="partner-metrics-grid" aria-label="Today's partner metrics">
                <article className="partner-metric-card">
                  <span className="partner-metric-icon orange"><IndianRupee size={19} /></span>
                  <span className="partner-metric-label">Earned today</span>
                  <strong>{earningsLoading ? "Loading..." : earningsError ? "Unavailable" : `₹${todayEarnings.toLocaleString("en-IN")}`}</strong>
                  <small><TrendingUp size={13} /> {earningsLoading ? "Loading earnings..." : earningsError ? "Earnings unavailable" : `₹${totalEarnings.toLocaleString("en-IN")} total earnings`}</small>
                </article>
                <article className="partner-metric-card">
                  <span className="partner-metric-icon teal"><Briefcase size={19} /></span>
                  <span className="partner-metric-label">Jobs today</span>
                  <strong>{todayJobs}</strong>
                  <small>{requestCount} new {requestCount === 1 ? "request" : "requests"} to review</small>
                </article>
                <article className="partner-metric-card">
                  <span className="partner-metric-icon yellow"><Star size={19} /></span>
                  <span className="partner-metric-label">Average rating</span>
                  <strong>{averageRating} <span className="partner-metric-star">★</span></strong>
                  <small>From recent customer reviews</small>
                </article>
                <article className="partner-metric-card">
                  <span className="partner-metric-icon purple"><Percent size={19} /></span>
                  <span className="partner-metric-label">Completion rate</span>
                  <strong>{completionRate}%</strong>
                  <small>Jobs completed successfully</small>
                </article>
              </section>

              <div className="partner-overview-layout">
                <div className="partner-overview-column">
                <section className="partner-content-panel partner-priority-panel">
                  <div className="partner-panel-heading">
                    <div>
                      <span className="partner-overview-kicker">Needs your attention</span>
                      <h2>New job requests</h2>
                    </div>
                    {leads.length > 0 && <span className="partner-panel-count">{leads.length} new</span>}
                  </div>
                  {leads.length ? (
                    <div className="partner-job-list">{leads.slice(0, 2).map(renderRequestCard)}</div>
                  ) : (
                    <div className="partner-empty-state">
                      <span><CheckCircle size={20} /></span>
                      <strong>You’re all caught up</strong>
                      <p>New service requests will show up here.</p>
                    </div>
                  )}
                  <button type="button" className="partner-panel-footer-link" onClick={() => selectSection("requests")}>
                    View all requests <ArrowRight size={14} />
                  </button>
                </section>

                </div>
                <div className="partner-overview-column">
                <section className="partner-content-panel">
                  <div className="partner-panel-heading">
                    <div>
                      <span className="partner-overview-kicker">In progress</span>
                      <h2>Active jobs</h2>
                    </div>
                    {activeJobs.length > 0 && <span className="partner-panel-count subtle">{activeJobs.length}</span>}
                  </div>
                  {activeJobs.length ? (
                    <div className="partner-job-list">{activeJobs.slice(0, 2).map(renderActiveJobCard)}</div>
                  ) : (
                    <div className="partner-empty-state">
                      <span><Briefcase size={20} /></span>
                      <strong>No active jobs right now</strong>
                      <p>Accept a new request to get started.</p>
                    </div>
                  )}
                  <button type="button" className="partner-panel-footer-link" onClick={() => selectSection("active")}>
                    View active jobs <ArrowRight size={14} />
                  </button>
                </section>
                </div>

                <div className="partner-overview-column">
                <section className="partner-content-panel">
                  <div className="partner-panel-heading">
                    <div>
                      <span className="partner-overview-kicker">Coming up</span>
                      <h2>Upcoming jobs</h2>
                    </div>
                    <CalendarClock size={18} className="partner-panel-heading-icon" />
                  </div>
                  {upcomingJobs.length ? (
                    <div className="partner-compact-job-list">{upcomingJobs.slice(0, 3).map(renderScheduledJob)}</div>
                  ) : (
                    <div className="partner-empty-state compact">
                      <strong>No upcoming jobs scheduled</strong>
                      <p>Accepted bookings will appear here.</p>
                    </div>
                  )}
                </section>
                </div>

                <div className="partner-overview-column">
                <section className="partner-content-panel">
                  <div className="partner-panel-heading">
                    <div>
                      <span className="partner-overview-kicker">Latest work</span>
                      <h2>Recently completed</h2>
                    </div>
                    <button type="button" className="partner-small-link" onClick={() => selectSection("history")}>
                      View history <ArrowRight size={13} />
                    </button>
                  </div>
                  {completedJobs.length ? (
                    <div className="partner-compact-job-list">{completedJobs.slice(0, 3).map(renderCompletedJob)}</div>
                  ) : (
                    <div className="partner-empty-state compact">
                      <strong>No completed jobs yet</strong>
                      <p>Finished bookings will appear here.</p>
                    </div>
                  )}
                </section>
                </div>

                <div className="partner-overview-column">
                <section className="partner-content-panel">
                  <div className="partner-panel-heading">
                    <div>
                      <span className="partner-overview-kicker">Income overview</span>
                      <h2>Total earnings</h2>
                    </div>
                    <button type="button" className="partner-small-link" onClick={() => selectSection("earnings")}>
                      Details <ArrowRight size={13} />
                    </button>
                  </div>
                  <div className="partner-earnings-total">
                    <strong>{earningsLoading ? "Loading..." : earningsError ? "Unavailable" : `₹${totalEarnings.toLocaleString("en-IN")}`}</strong>
                    {earningsError && <span role="alert">{earningsError}</span>}
                  </div>
                </section>
                </div>

                <div className="partner-overview-column">
                <section className="partner-content-panel partner-performance-panel">
                  <div className="partner-panel-heading">
                    <div>
                      <span className="partner-overview-kicker">Your quality score</span>
                      <h2>Performance</h2>
                    </div>
                  </div>
                  <div className="partner-performance-row">
                    <span className="partner-performance-icon yellow"><Star size={17} fill="currentColor" /></span>
                    <div>
                      <strong>{averageRating} / 5.0</strong>
                      <small>Customer rating</small>
                      <span className="partner-performance-meter"><span style={{ width: `${(averageRating / 5) * 100}%` }} /></span>
                    </div>
                    <span className="partner-performance-trend"><ArrowUpRight size={14} /> Great</span>
                  </div>
                  <div className="partner-performance-row">
                    <span className="partner-performance-icon teal"><CheckCircle size={17} /></span>
                    <div>
                      <strong>{completionRate}%</strong>
                      <small>Completion rate</small>
                      <span className="partner-performance-meter"><span style={{ width: `${completionRate}%` }} /></span>
                    </div>
                    <span className="partner-performance-trend"><ArrowUpRight size={14} /> Strong</span>
                  </div>
                  <div className="partner-performance-row">
                    <span className="partner-performance-icon orange"><Briefcase size={17} /></span>
                    <div>
                      <strong>{earningsLoading ? "…" : earnings?.completedJobs ?? 0}</strong>
                      <small>Jobs completed</small>
                    </div>
                  </div>
                  <div className="partner-performance-note"><Sparkles size={14} /> Keep up the great work with your customers.</div>
                </section>
              </div>
              </div>
            </>
          )}

          {activeSection === "requests" && (
            <section className="partner-content-panel partner-section-page">
              <div className="partner-panel-heading">
                <div>
                  <span className="partner-overview-kicker">Grow your business</span>
                  <h2>New job requests</h2>
                </div>
                <span className="partner-panel-count">{leads.length + pendingJobs.length} waiting</span>
              </div>
              {leads.length > 0 || pendingJobs.length > 0 ? (
                <div className="partner-job-list">
                  {leads.map(renderRequestCard)}
                  {pendingJobs.map((job) => renderRequestCard({
                    id: job.bookingId,
                    bookingId: job.bookingId,
                    customerName: job.customerName,
                    phone: job.phone,
                    service: job.service,
                    issue: job.issue,
                    location: job.location,
                    distance: job.distance,
                    date: job.date,
                    time: job.time,
                    amount: job.amount,
                    status: job.status,
                  }))}
                </div>
              ) : (
                <div className="partner-empty-state">
                  <span><CheckCircle size={20} /></span>
                  <strong>You’re all caught up</strong>
                  <p>There are no new requests right now. Keep your availability on to receive more jobs.</p>
                </div>
              )}
            </section>
          )}

          {activeSection === "active" && (
            <section className="partner-content-panel partner-section-page partner-active-jobs-page">
              <div className="partner-panel-heading">
                <div>
                  <span className="partner-overview-kicker">Work in progress</span>
                  <h2>Active jobs</h2>
                </div>
                <span className="partner-panel-count subtle">{activeJobs.length} active</span>
              </div>
              {activeJobs.length ? (
                <div className="partner-job-list">{activeJobs.map(renderActiveJobCard)}</div>
              ) : (
                <div className="partner-empty-state">
                  <span><Briefcase size={20} /></span>
                  <strong>No active jobs right now</strong>
                  <p>Accepted requests will appear here so you can update their progress.</p>
                  <button type="button" className="partner-empty-action" onClick={() => selectSection("requests")}>Browse job requests</button>
                </div>
              )}
            </section>
          )}

          {activeSection === "history" && (
            <section className="partner-content-panel partner-section-page partner-history-page">
              <div className="partner-panel-heading">
                <div>
                  <span className="partner-overview-kicker">Your completed work</span>
                  <h2>Job history</h2>
                </div>
                <span className="partner-panel-count subtle">{completedJobs.length} completed</span>
              </div>
              {completedJobs.length ? (
                <div className="partner-history-list">{completedJobs.map((job) => (
                  <div className="partner-history-row" key={job.id}>
                    <div>
                      <strong>{job.service}</strong>
                      <span>{job.customerName} · {job.location}</span>
                      <small>{job.date} · {job.bookingId}</small>
                    </div>
                    <span className="partner-history-amount">₹{job.amount.toLocaleString("en-IN")}</span>
                    {renderJobDetailsLink(job)}
                  </div>
                ))}</div>
              ) : (
                <div className="partner-empty-state"><strong>No job history yet</strong><p>Completed jobs will show up here.</p></div>
              )}
            </section>
          )}

          {activeSection === "earnings" && (
            <section className="partner-content-panel partner-section-page partner-earnings-page">
              <div className="partner-panel-heading">
                <div>
                  <span className="partner-overview-kicker">Income overview</span>
                  <h2>Total earnings</h2>
                </div>
                <span className="partner-panel-count subtle">Completed services</span>
              </div>
              <div className="partner-earnings-total large">
                <strong>{earningsLoading ? "Loading..." : earningsError ? "Unavailable" : `₹${totalEarnings.toLocaleString("en-IN")}`}</strong>
                {earningsError && <span role="alert">{earningsError}</span>}
              </div>
              <div className="partner-earnings-breakdown">
                <div><span>Earned today</span><strong>{earningsLoading ? "…" : earningsError ? "Unavailable" : `₹${todayEarnings.toLocaleString("en-IN")}`}</strong></div>
                <div><span>Completed jobs</span><strong>{earningsLoading ? "…" : earningsError ? "—" : earnings?.completedJobs ?? 0}</strong></div>
                <div><span>Average job value</span><strong>{earningsError ? "—" : `₹${earnings?.completedJobs ? Math.round(totalEarnings / earnings.completedJobs).toLocaleString("en-IN") : 0}`}</strong></div>
              </div>
            </section>
          )}

          {activeSection === "profile" && (
            <section className="partner-content-panel partner-section-page partner-profile-page">
              <div className="partner-panel-heading">
                <div>
                  <span className="partner-overview-kicker">Partner account</span>
                  <h2>Your profile</h2>
                </div>
              </div>
              <div className="partner-profile-card">
                <span className="partner-profile-large-avatar">{user.name?.slice(0, 1).toUpperCase() || "P"}</span>
                <div>
                  <h3>{user.name || "Partner Professional"}</h3>
                  <p>{user.category || "Service Professional"} · {user.experience || "Experienced partner"}</p>
                </div>
              </div>
              <div className="partner-profile-details">
                <div><UserRound size={17} /><span>Name</span><strong>{user.name || "Partner Professional"}</strong></div>
                <div><Mail size={17} /><span>Email</span><strong>{user.email || "Not provided"}</strong></div>
                <div><PhoneCall size={17} /><span>Phone</span><strong>{user.phone || "Not provided"}</strong></div>
                <div><MapPin size={17} /><span>Service location</span><strong>{user.city || "Not selected"}</strong></div>
              </div>
            </section>
          )}
        </main>
      </div>

      {detailJob && (
        <div className="partner-detail-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeJobDetails()}>
          <section className="partner-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="partner-detail-title">
            <button type="button" className="partner-detail-close" onClick={closeJobDetails} aria-label="Close job details"><X size={18} /></button>
            <span className="partner-overview-kicker">Booking {detailJob.bookingId}</span>
            <h2 id="partner-detail-title">{detailJob.service}</h2>
            <p className="partner-detail-customer"><UserRound size={16} /> {detailJob.customerName}</p>
            <p>{detailJob.issue || "Service booking details are available below."}</p>
            <div className="partner-detail-facts">
              <span><MapPin size={15} /> {detailJob.location}</span>
              <span><CalendarClock size={15} /> {formatJobSchedule(detailJob)}</span>
              {detailJob.phone && <span><Phone size={15} /> {detailJob.phone}</span>}
              <strong><CircleDollarSign size={16} /> ₹{detailJob.amount.toLocaleString("en-IN")}</strong>
            </div>
            {detailJob.status === "pending" && (
              <div className="partner-job-actions" style={{ marginTop: "18px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="partner-decline-button"
                  onClick={() => {
                    handleDeclineJob(detailJob.id);
                    closeJobDetails();
                  }}
                >
                  Decline
                </button>
                <button
                  type="button"
                  className="partner-accept-button"
                  onClick={() => {
                    handleAcceptJob(detailJob.id);
                    closeJobDetails();
                  }}
                >
                  <Check size={15} /> Accept Job
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Real-time Incoming Job Request Modal */}
      {incomingRequest && (
        <div
          className="partner-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleDismissIncomingModal();
            }
          }}
        >
          <div className="partner-request-modal" role="dialog" aria-modal="true" aria-labelledby="incoming-modal-title">
            <div className="partner-modal-header">
              <div className="partner-modal-header-title">
                <div className="partner-modal-bell">
                  <Bell size={20} />
                </div>
                <div>
                  <h3 id="incoming-modal-title">New Job Request!</h3>
                  <p>Real-time booking inquiry</p>
                </div>
              </div>
              <div className="partner-modal-header-actions">
                <span className="partner-live-tag">
                  <span className="dot" /> LIVE
                </span>
                <button
                  type="button"
                  className="partner-modal-close-btn"
                  onClick={handleDismissIncomingModal}
                  aria-label="Close notification"
                  title="Close popup (Request is saved to Job Requests)"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="partner-modal-body">
              <div className="partner-modal-hero">
                <div className="partner-modal-hero-left">
                  <h2>{incomingRequest.serviceName}</h2>
                  <p>{incomingRequest.notes || "Requested via FixBuddy Real-Time Customer Booking"}</p>
                </div>
                <div className="partner-modal-amount">
                  <span>Offering</span>
                  <strong>₹{incomingRequest.amount}</strong>
                </div>
              </div>

              <div className="partner-modal-details-grid">
                <div className="partner-modal-detail-item">
                  <UserRound size={16} />
                  <div>
                    <span>Customer</span>
                    <strong>{incomingRequest.customerName}</strong>
                  </div>
                </div>

                <div className="partner-modal-detail-item">
                  <Phone size={16} />
                  <div>
                    <span>Contact</span>
                    <strong>{incomingRequest.customerPhone || "+91 98765 43210"}</strong>
                  </div>
                </div>

                <div className="partner-modal-detail-item partner-modal-detail-full">
                  <MapPin size={16} />
                  <div>
                    <span>Service Address</span>
                    <strong>{incomingRequest.address} {incomingRequest.distance ? `· ${incomingRequest.distance} away` : ""}</strong>
                  </div>
                </div>

                <div className="partner-modal-detail-item partner-modal-detail-full">
                  <CalendarClock size={16} />
                  <div>
                    <span>Requested Slot</span>
                    <strong>{incomingRequest.slot}</strong>
                  </div>
                </div>
              </div>

              <div className="partner-modal-actions">
                <button
                  type="button"
                  className="partner-modal-decline-btn"
                  onClick={() => handleDeclineIncomingJob("Declined by partner")}
                >
                  <X size={16} /> Decline
                </button>
                <button
                  type="button"
                  className="partner-modal-accept-btn"
                  onClick={handleAcceptIncomingJob}
                >
                  <Check size={18} /> Accept Job Request
                </button>
              </div>

              <p className="partner-modal-dismiss-hint">
                Busy right now? Click <strong>✕</strong> above to review this request later under <strong>Job Requests</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Notification Toast */}
      {toastMessage && (
        <aside className="partner-toast">
          <CheckCircle size={18} color="var(--accent-teal)" />
          <span>{toastMessage}</span>
        </aside>
      )}
    </div>
  );
}
