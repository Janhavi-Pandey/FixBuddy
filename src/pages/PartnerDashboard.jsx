import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  DollarSign,
  CheckCircle,
  Clock,
  Star,
  MapPin,
  Phone,
  UserCheck,
  Power,
  Shield,
  ArrowRight,
  LogOut,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

const sampleRequests = [
  {
    id: "JOB-1092",
    customer: "Priya Sharma",
    service: "AC Deep Cleaning & Service",
    address: "B-402, Green Acres, Andheri West, Mumbai",
    time: "Today, 4:00 PM",
    amount: "₹1,499",
    status: "Pending",
  },
  {
    id: "JOB-1088",
    customer: "Vikram Malhotra",
    service: "Bathroom Tap & Pipe Repair",
    address: "Flat 12, Sunrise Heights, Bandra, Mumbai",
    time: "Tomorrow, 10:00 AM",
    amount: "₹699",
    status: "Active",
  },
  {
    id: "JOB-1074",
    customer: "Sunita Roy",
    service: "Switchboard & Wiring Fix",
    address: "House #44, Link Road, Malad West, Mumbai",
    time: "Yesterday, 2:30 PM",
    amount: "₹850",
    status: "Completed",
  },
];

export default function PartnerDashboard() {
  const { user, logout, isPartner } = useAuth();
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(true);
  const [jobs, setJobs] = useState(sampleRequests);

  function handleAccept(id) {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, status: "Active" } : j))
    );
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  if (!user || !isPartner) {
    return (
      <>
        <TopBar />
        <section className="dashboard-page">
          <div className="container" style={{ textAlign: "center", maxWidth: "600px", padding: "60px 20px" }}>
            <Briefcase size={56} style={{ color: "var(--accent-teal)", marginBottom: "20px" }} />
            <h1 style={{ fontSize: "28px", fontWeight: "800", marginBottom: "12px" }}>
              Partner Account Required
            </h1>
            <p style={{ color: "var(--text-secondary)", marginBottom: "28px", lineHeight: "1.6" }}>
              You are currently not logged in as a FixBuddy partner. Join thousands of verified service professionals earning with FixBuddy today.
            </p>
            <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link
                to="/signup?role=partner"
                className="auth-submit-btn partner-btn"
                style={{ padding: "12px 24px" }}
              >
                Become a Partner Now
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/login?role=partner"
                className="auth-tab"
                style={{ border: "1px solid var(--border)", padding: "12px 24px" }}
              >
                Partner Login
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <TopBar />
      <section className="dashboard-page">
        <div className="container">
          {/* Header */}
          <div className="dashboard-header">
            <div className="dashboard-title">
              <h1>
                <Briefcase style={{ color: "var(--accent-teal)" }} size={32} />
                Welcome, {user.name}
              </h1>
              <p>
                {user.category || "Professional Fixer"} • {user.city || "Mumbai"} • Verified Pro
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <button
                type="button"
                onClick={() => setIsOnline(!isOnline)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 18px",
                  borderRadius: "var(--radius-pill)",
                  border: isOnline ? "1px solid var(--accent-teal)" : "1px solid var(--border)",
                  background: isOnline ? "rgba(41, 217, 168, 0.15)" : "var(--bg-raised)",
                  color: isOnline ? "var(--accent-teal)" : "var(--text-secondary)",
                  fontWeight: "600",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                <Power size={16} />
                {isOnline ? "Online · Receiving Jobs" : "Offline"}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 16px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  background: "var(--bg-raised)",
                  color: "var(--accent-pink)",
                  fontWeight: "600",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                <LogOut size={15} />
                Log out
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="dashboard-grid">
            <div className="dash-card">
              <div className="dash-icon" style={{ background: "rgba(41, 217, 168, 0.15)", color: "var(--accent-teal)" }}>
                <DollarSign size={24} />
              </div>
              <div className="dash-info">
                <span>This Month Earnings</span>
                <h3>₹42,500</h3>
              </div>
            </div>

            <div className="dash-card">
              <div className="dash-icon" style={{ background: "rgba(242, 194, 48, 0.15)", color: "var(--accent-yellow)" }}>
                <Clock size={24} />
              </div>
              <div className="dash-info">
                <span>Active & Pending Jobs</span>
                <h3>{jobs.filter((j) => j.status !== "Completed").length}</h3>
              </div>
            </div>

            <div className="dash-card">
              <div className="dash-icon" style={{ background: "rgba(58, 166, 255, 0.15)", color: "var(--accent-blue)" }}>
                <CheckCircle size={24} />
              </div>
              <div className="dash-info">
                <span>Jobs Completed</span>
                <h3>28</h3>
              </div>
            </div>

            <div className="dash-card">
              <div className="dash-icon" style={{ background: "rgba(139, 107, 255, 0.15)", color: "var(--accent-purple)" }}>
                <Star size={24} />
              </div>
              <div className="dash-info">
                <span>Partner Rating</span>
                <h3>4.9 / 5</h3>
              </div>
            </div>
          </div>

          {/* Jobs List */}
          <div className="dashboard-section">
            <h2>
              <Clock size={20} style={{ color: "var(--accent-orange)" }} />
              Recent Service Bookings & Lead Requests
            </h2>

            <div style={{ overflowX: "auto" }}>
              <table className="requests-table">
                <thead>
                  <tr>
                    <th>Job ID</th>
                    <th>Customer Name</th>
                    <th>Service Requested</th>
                    <th>Location</th>
                    <th>Time Slot</th>
                    <th>Payout</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td style={{ fontWeight: "700", fontFamily: "var(--font-display)" }}>{job.id}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <UserCheck size={14} style={{ color: "var(--text-muted)" }} />
                          {job.customer}
                        </div>
                      </td>
                      <td style={{ fontWeight: "600" }}>{job.service}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                        <MapPin size={12} style={{ display: "inline", marginRight: "4px" }} />
                        {job.address}
                      </td>
                      <td>{job.time}</td>
                      <td style={{ color: "var(--accent-teal)", fontWeight: "700" }}>{job.amount}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            job.status === "Pending"
                              ? "status-pending"
                              : job.status === "Active"
                              ? "status-active"
                              : "status-completed"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td>
                        {job.status === "Pending" ? (
                          <button
                            type="button"
                            onClick={() => handleAccept(job.id)}
                            style={{
                              padding: "6px 12px",
                              fontSize: "12px",
                              fontWeight: "700",
                              borderRadius: "var(--radius-sm)",
                              border: "none",
                              background: "var(--accent-teal)",
                              color: "#0a0d13",
                              cursor: "pointer",
                            }}
                          >
                            Accept Job
                          </button>
                        ) : (
                          <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Assigned</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Profile details */}
          <div className="dashboard-section" style={{ display: "flex", gap: "24px", flexWrap: "wrap", justifyContent: "space-between" }}>
            <div>
              <h3>
                <Shield size={18} style={{ display: "inline", color: "var(--accent-teal)", marginRight: "8px" }} />
                Verified FixBuddy Partner Details
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "6px" }}>
                Name: <strong>{user.name}</strong> • Email: <strong>{user.email}</strong> • Role: <strong style={{ color: "var(--accent-teal)" }}>Partner Pro</strong>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
