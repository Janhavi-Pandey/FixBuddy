import { useState, useEffect } from "react";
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
  const [activeProId, setActiveProId] = useState("pro-1"); // Default: Rajesh Kumar
  const [toastMessage, setToastMessage] = useState(null);

  const [leads, setLeads] = useState([
    {
      id: "JOB-4821",
      bookingId: "FB-4821",
      customerName: "Priya Sharma",
      phone: "+91 98201 44552",
      service: user?.category || "Plumbing Repair",
      issue: "Kitchen sink drain clogged and water leaking under pipe",
      location: "Andheri West, Mumbai",
      distance: "2.4 km away",
      date: "Today",
      time: "Today, 4:30 PM",
      amount: 499,
      status: "pending",
    },
    {
      id: "JOB-4822",
      bookingId: "FB-4822",
      customerName: "Amit Patel",
      phone: "+91 97112 33419",
      service: user?.category || "Plumbing Repair",
      issue: "Bathroom tap replacement and water pressure check",
      location: "Bandra East, Mumbai",
      distance: "5.1 km away",
      date: "Tomorrow",
      time: "Tomorrow, 11:00 AM",
      amount: 349,
      status: "pending",
    },
  ]);

  const [activeJobs, setActiveJobs] = useState([
    {
      id: "JOB-4818",
      bookingId: "FB-4818",
      customerName: "Rahul Mehta",
      phone: "+91 98203 22841",
      service: "Tap & Pipe Repair",
      issue: "Replace a leaking kitchen tap and inspect the pipe joint.",
      location: "Powai, Mumbai",
      date: "Today",
      time: "2:30 PM",
      amount: 749,
      status: "in-progress",
      progress: 65,
    },
  ]);

  const [upcomingJobs] = useState([
    {
      id: "JOB-4830",
      bookingId: "FB-4830",
      customerName: "Meera Joshi",
      phone: "+91 98701 11324",
      service: "AC Servicing",
      issue: "Routine split AC service and filter cleaning.",
      location: "Powai, Mumbai",
      date: "Tomorrow",
      time: "10:00 AM",
      amount: 899,
      status: "confirmed",
    },
  ]);

  const [completedJobs, setCompletedJobs] = useState([
    {
      id: "JOB-4809",
      bookingId: "FB-4809",
      customerName: "Vikram Malhotra",
      service: "Drain Cleaning & Pipe Fix",
      location: "Andheri West, Mumbai",
      date: "Today",
      time: "11:15 AM",
      amount: 650,
      rating: 5,
    },
    {
      id: "JOB-4801",
      bookingId: "FB-4801",
      customerName: "Sneha Reddy",
      service: "Main Valve Leakage Repair",
      location: "Bandra West, Mumbai",
      date: "2 days ago",
      time: "Yesterday",
      amount: 899,
      rating: 5,
    },
  ]);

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

      }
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

    };
  }, [user, activeProId]);

  function handleAcceptIncomingJob() {
    if (!incomingRequest) return;
    const socket = getSocket();

    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Emit real-time acceptance response to customer
    socket.emit("provider_response", {
      bookingId: incomingRequest.bookingId,
      status: "accepted",
      providerId: activeProId,
      providerName,
      estimatedArrival: currentPro?.eta || "15-20 mins",
    });

    playChimeSound("accept");

    // Add to partner active jobs
    const newActiveJob = {
      id: incomingRequest.bookingId,
      bookingId: incomingRequest.bookingId,
      customerName: incomingRequest.customerName,
      phone: incomingRequest.customerPhone || "+91 98765 43210",
      service: incomingRequest.serviceName,
      issue: incomingRequest.notes || "Live Real-Time Booking",
      location: incomingRequest.address,
      date: incomingRequest.slot?.split(",")[0]?.trim() || "Today",
      time: incomingRequest.slot?.split(",")[1]?.trim() || "4:00 PM",
      amount: Number(incomingRequest.amount) || 499,
      date: incomingRequest.slot?.split(",")[0] || "Today",
      time: incomingRequest.slot?.split(",")[1]?.trim() || "4:00 PM",
      amount: incomingRequest.amount,
      status: "confirmed",
      progress: 0,
    };

    setActiveJobs((prev) => [newActiveJob, ...prev]);
    // Remove from leads
    setLeads((prev) => prev.filter((item) => item.bookingId !== incomingRequest.bookingId && item.id !== incomingRequest.bookingId));
    setIncomingRequest(null);
    selectSection("active");
    showToast(`✓ Accepted job ${incomingRequest.bookingId}! Moved directly to Active Jobs.`);
    setIncomingRequest(null);
    showToast(`✓ Accepted job ${incomingRequest.bookingId}! Customer notified instantly.`);
  }

  function handleDeclineIncomingJob(reason = "Provider is currently unavailable") {
    if (!incomingRequest) return;
    const socket = getSocket();
    const bookingId = incomingRequest.bookingId;

    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Emit real-time decline response to customer
    socket.emit("provider_response", {
      bookingId,
      bookingId: incomingRequest.bookingId,
      status: "declined",
      providerId: activeProId,
      providerName,
      reason,
    });

    playChimeSound("decline");
    setLeads((prev) => prev.filter((item) => item.bookingId !== bookingId && item.id !== bookingId));
    setIncomingRequest(null);
    showToast(`Declined job ${bookingId}. Customer notified.`);
    setIncomingRequest(null);
    showToast(`Declined job ${incomingRequest.bookingId}.`);
  }

  function handleAcceptJob(jobId) {
    const job = leads.find((item) => item.id === jobId || item.bookingId === jobId);
    if (!job) return;

    const socket = getSocket();
    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Emit real-time acceptance response to customer
    socket.emit("provider_response", {
      bookingId: job.bookingId || job.id,
      status: "accepted",
      providerId: activeProId,
      providerName,
      estimatedArrival: currentPro?.eta || "15-20 mins",
    });

    playChimeSound("accept");

    setLeads((prev) => prev.filter((item) => item.id !== jobId && item.bookingId !== jobId));
    const newActiveJob = {
      ...job,
      id: job.id || job.bookingId,
      bookingId: job.bookingId || job.id,
      status: "confirmed",
      progress: 0,
    };
    setActiveJobs((prev) => [newActiveJob, ...prev]);
    setIncomingRequest((prev) => (prev?.bookingId === (job.bookingId || job.id) ? null : prev));
    selectSection("active");
    showToast(`✓ Accepted job ${job.bookingId || job.id}! Moved directly to Active Jobs.`);
  }

  function handleDeclineJob(jobId, reason = "Declined by partner") {
    const job = leads.find((item) => item.id === jobId || item.bookingId === jobId);
    if (!job) return;

    const socket = getSocket();
    const currentPro = professionals.find((p) => p.id === activeProId);
    const providerName = user?.name || currentPro?.name || "Verified Partner";

    // Emit real-time decline response to customer
    socket.emit("provider_response", {
      bookingId: job.bookingId || job.id,
      status: "declined",
      providerId: activeProId,
      providerName,
      reason,
    });

    playChimeSound("decline");
    setLeads((prev) => prev.filter((item) => item.id !== jobId && item.bookingId !== jobId));
    setIncomingRequest((prev) => (prev?.bookingId === (job.bookingId || job.id) ? null : prev));
    showToast(`Declined request ${job.bookingId || job.id}. Customer notified.`);
  }

  function handleUpdateJob(jobId) {
    setActiveJobs((prev) =>
      prev.map((job) =>
        job.id === jobId
          ? { ...job, status: "in-progress", progress: Math.max(job.progress || 0, 65) }
          : job
      )
    );
  }

  function handleCompleteJob(jobId) {
    const job = activeJobs.find((item) => item.id === jobId);
    if (!job) return;

    setActiveJobs((prev) => prev.filter((item) => item.id !== jobId));
    setCompletedJobs((prev) => [
      {
        id: job.id,
        bookingId: job.bookingId,
        customerName: job.customerName,
        service: job.service,
        location: job.location,
        date: "Today",
        time: "Just now",
        amount: job.amount,
        rating: 5,
      },
      ...prev,
    ]);
  }

  function handleLogout() {
    logout();
    navigate("/login?role=partner");
  }

  function selectSection(section) {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setNotificationsOpen(false);
  }

  function getSectionTitle() {
    return partnerSections.find((section) => section.id === activeSection)?.label || "Overview";
  }

  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  const todayEarnings = completedJobs
    .filter((job) => job.date === "Today")
    .reduce((total, job) => total + job.amount, 0);
  const todayJobs = activeJobs.filter((job) => job.date === "Today").length +
    completedJobs.filter((job) => job.date === "Today").length;
  const monthlyEarnings = user?.earnings || 48500;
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
            <button type="button" className="partner-decline-button" onClick={() => handleDeclineJob(job.id)}>
              Decline
            </button>
            <button type="button" className="partner-accept-button" onClick={() => handleAcceptJob(job.id)}>
              <Check size={15} /> Accept
            </button>
          </div>
        </div>
      </article>
    );
  }

  function renderActiveJobCard(job) {
    const isInProgress = job.status === "in-progress";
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
        <div className="partner-job-progress">
          <div><span>Job progress</span><strong>{progress}%</strong></div>
          <span className="partner-progress-track"><span style={{ width: `${progress}%` }} /></span>
        </div>
        <div className="partner-job-card-footer">
          {renderJobDetailsLink(job)}
          <button
            type="button"
            className="partner-accept-button"
            onClick={() => isInProgress ? handleCompleteJob(job.id) : handleUpdateJob(job.id)}
          >
            {isInProgress ? <CheckCircle size={15} /> : <ArrowRight size={15} />}
            {isInProgress ? "Complete job" : "Start job"}
          </button>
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
            <div className="partner-page-title">
              {activeSection !== "overview" && <h1>{getSectionTitle()}</h1>}
            </div>
          </div>

          <div className="partner-topbar-actions">
            {/* Live Socket Status & Provider Persona Switcher */}
            <div className={`partner-socket-status-badge ${socketConnected ? "connected" : ""}`}>
              <span className="socket-dot" />
              <span>Live Socket:</span>
              <select
                className="partner-pro-switcher"
                value={activeProId}
                onChange={(e) => setActiveProId(e.target.value)}
                title="Select which provider identity receives incoming job requests"
              >
                {professionals.map((pro) => (
                  <option key={pro.id} value={pro.id}>
                    {pro.name} ({pro.profession})
                  </option>
                ))}
                {user?.id && <option value={user.id}>{user.name} (My Account)</option>}
              </select>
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
                  <strong>₹{todayEarnings.toLocaleString("en-IN")}</strong>
                  <small><TrendingUp size={13} /> ₹{monthlyEarnings.toLocaleString("en-IN")} this month</small>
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
                      <h2>Earnings this month</h2>
                    </div>
                    <button type="button" className="partner-small-link" onClick={() => selectSection("earnings")}>
                      Details <ArrowRight size={13} />
                    </button>
                  </div>
                  <div className="partner-earnings-total">
                    <strong>₹{monthlyEarnings.toLocaleString("en-IN")}</strong>
                    <span><ArrowUpRight size={14} /> 18% vs last month</span>
                  </div>
                  <div className="partner-earnings-chart" role="img" aria-label="Monthly earnings trend for the last six months">
                    {[42, 58, 50, 73, 65, 90].map((value, index) => (
                      <div className="partner-chart-column" key={index}>
                        <span style={{ height: `${value}%` }} />
                        <small>{["May", "Jun", "Jul", "Aug", "Sep", "Oct"][index]}</small>
                      </div>
                    ))}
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
                      <strong>{user.completedJobs || completedJobs.length}</strong>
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
                <span className="partner-panel-count">{leads.length} waiting</span>
              </div>
              {leads.length ? (
                <div className="partner-job-list">{leads.map(renderRequestCard)}</div>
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
                  <h2>Your earnings</h2>
                </div>
                <span className="partner-panel-count subtle">This month</span>
              </div>
              <div className="partner-earnings-total large">
                <strong>₹{monthlyEarnings.toLocaleString("en-IN")}</strong>
                <span><ArrowUpRight size={14} /> 18% vs last month</span>
              </div>
              <div className="partner-earnings-chart large" role="img" aria-label="Monthly earnings trend for the last six months">
                {[42, 58, 50, 73, 65, 90].map((value, index) => (
                  <div className="partner-chart-column" key={index}>
                    <span style={{ height: `${value}%` }} />
                    <small>{["May", "Jun", "Jul", "Aug", "Sep", "Oct"][index]}</small>
                  </div>
                ))}
              </div>
              <div className="partner-earnings-breakdown">
                <div><span>Earned today</span><strong>₹{todayEarnings.toLocaleString("en-IN")}</strong></div>
                <div><span>Completed jobs</span><strong>{user.completedJobs || completedJobs.length}</strong></div>
                <div><span>Average job value</span><strong>₹{completedJobs.length ? Math.round(completedJobs.reduce((total, job) => total + job.amount, 0) / completedJobs.length).toLocaleString("en-IN") : 0}</strong></div>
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
        <div className="partner-modal-overlay">
          <div className="partner-request-modal" role="dialog" aria-modal="true">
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
                  <h3>New Job Request!</h3>
                  <p>Real-time booking inquiry</p>
                </div>
              </div>
              <span className="partner-live-tag">
                <span className="dot" /> LIVE
              </span>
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
