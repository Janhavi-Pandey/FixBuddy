import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Star,
  IndianRupee,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  User,
  LogOut,
  ShieldCheck,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "./PartnerDashboard.css";

export default function PartnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isAvailable, setIsAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState("leads");

  const [leads, setLeads] = useState([
    {
      id: "JOB-4821",
      customerName: "Priya Sharma",
      phone: "+91 98201 44552",
      service: user?.category || "Plumbing Repair",
      issue: "Kitchen sink drain clogged and water leaking under pipe",
      location: "Andheri West, Mumbai (2.4 km away)",
      time: "Today, 4:30 PM",
      amount: "₹499",
      status: "pending",
    },
    {
      id: "JOB-4822",
      customerName: "Amit Patel",
      phone: "+91 97112 33419",
      service: user?.category || "Plumbing Repair",
      issue: "Bathroom tap replacement and water pressure check",
      location: "Bandra East, Mumbai (5.1 km away)",
      time: "Tomorrow, 11:00 AM",
      amount: "₹349",
      status: "pending",
    },
  ]);

  const [completedJobs, setCompletedJobs] = useState([
    {
      id: "JOB-4809",
      customerName: "Vikram Malhotra",
      service: "Drain Cleaning & Pipe Fix",
      date: "Yesterday",
      amount: "₹650",
      rating: 5,
    },
    {
      id: "JOB-4801",
      customerName: "Sneha Reddy",
      service: "Main Valve Leakage Repair",
      date: "2 days ago",
      amount: "₹899",
      rating: 5,
    },
  ]);

  function handleAcceptJob(jobId) {
    setLeads((prev) =>
      prev.map((job) =>
        job.id === jobId ? { ...job, status: "accepted" } : job
      )
    );
  }

  function handleCompleteJob(jobId) {
    const job = leads.find((j) => j.id === jobId);
    if (!job) return;

    setLeads((prev) => prev.filter((j) => j.id !== jobId));
    setCompletedJobs((prev) => [
      {
        id: job.id,
        customerName: job.customerName,
        service: job.service,
        date: "Just now",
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

  if (!user || user.role !== "partner") {
    return (
      <>
        <TopBar />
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
    <>
      <TopBar />
      <div className="partner-dashboard-page">
        <div className="container">
          {/* Dashboard Header */}
          <div className="dashboard-header-card">
            <div className="partner-profile-meta">
              <div className="partner-avatar">
                <User size={32} />
              </div>
              <div>
                <div className="partner-title-row">
                  <h1>{user.name || "Partner Professional"}</h1>
                  <span className="verified-badge">
                    <ShieldCheck size={14} /> Verified Pro
                  </span>
                </div>
                <p className="partner-subtitle">
                  {user.category || "Service Expert"} • {user.city || "Mumbai"} • {user.phone || "+91 98765 43210"}
                </p>
              </div>
            </div>

            <div className="dashboard-header-actions">
              <button
                type="button"
                className={`availability-toggle ${isAvailable ? "online" : "offline"}`}
                onClick={() => setIsAvailable(!isAvailable)}
              >
                {isAvailable ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                <span>{isAvailable ? "Online • Ready for Jobs" : "Offline • On Break"}</span>
              </button>

              <button type="button" className="partner-logout-btn" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="partner-stats-grid">
            <div className="stat-card">
              <div className="stat-icon-wrapper orange">
                <IndianRupee size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">This Month Earnings</span>
                <span className="stat-value">₹{user.earnings?.toLocaleString() || "48,500"}</span>
                <span className="stat-trend positive">
                  <TrendingUp size={12} /> +18% vs last month
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper teal">
                <CheckCircle size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Completed Jobs</span>
                <span className="stat-value">{user.completedJobs || 142}</span>
                <span className="stat-trend">98.5% completion rate</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper yellow">
                <Star size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Customer Rating</span>
                <span className="stat-value">{user.rating || "4.9"} ★</span>
                <span className="stat-trend">Based on 128 reviews</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper purple">
                <Briefcase size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Active Skill</span>
                <span className="stat-value">{user.category || "Plumbing"}</span>
                <span className="stat-trend">{user.experience || "3-5 Years Exp"}</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="dashboard-tabs">
            <button
              type="button"
              className={`dash-tab ${activeTab === "leads" ? "active" : ""}`}
              onClick={() => setActiveTab("leads")}
            >
              <Clock size={16} />
              Incoming Job Requests ({leads.length})
            </button>
            <button
              type="button"
              className={`dash-tab ${activeTab === "history" ? "active" : ""}`}
              onClick={() => setActiveTab("history")}
            >
              <CheckCircle size={16} />
              Completed History ({completedJobs.length})
            </button>
          </div>

          {/* Tab Contents */}
          {activeTab === "leads" && (
            <div className="job-leads-section">
              {leads.length === 0 ? (
                <div className="empty-state">
                  <CheckCircle size={36} color="var(--accent-teal)" />
                  <h3>All caught up!</h3>
                  <p>No pending jobs right now. Keep your status Online to get matched quickly.</p>
                </div>
              ) : (
                <div className="leads-list">
                  {leads.map((job) => (
                    <div key={job.id} className={`lead-card ${job.status === "accepted" ? "accepted" : ""}`}>
                      <div className="lead-header">
                        <div className="lead-id-badge">{job.id}</div>
                        <div className="lead-payout">{job.amount} Est.</div>
                      </div>

                      <div className="lead-body">
                        <h3>{job.service}</h3>
                        <p className="lead-issue">"{job.issue}"</p>

                        <div className="lead-meta-grid">
                          <div className="lead-meta-item">
                            <User size={15} />
                            <span>{job.customerName}</span>
                          </div>
                          <div className="lead-meta-item">
                            <Phone size={15} />
                            <span>{job.phone}</span>
                          </div>
                          <div className="lead-meta-item">
                            <MapPin size={15} />
                            <span>{job.location}</span>
                          </div>
                          <div className="lead-meta-item">
                            <Clock size={15} />
                            <span>{job.time}</span>
                          </div>
                        </div>
                      </div>

                      <div className="lead-actions">
                        {job.status === "pending" ? (
                          <>
                            <button
                              type="button"
                              className="accept-btn"
                              onClick={() => handleAcceptJob(job.id)}
                            >
                              Accept Job
                            </button>
                            <button
                              type="button"
                              className="decline-btn"
                              onClick={() => setLeads((prev) => prev.filter((j) => j.id !== job.id))}
                            >
                              Decline
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="complete-btn"
                            onClick={() => handleCompleteJob(job.id)}
                          >
                            <CheckCircle size={16} /> Mark as Completed
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div className="history-section">
              <div className="history-table-card">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Customer</th>
                      <th>Service Details</th>
                      <th>Completed</th>
                      <th>Amount</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedJobs.map((item) => (
                      <tr key={item.id}>
                        <td className="job-id-cell">{item.id}</td>
                        <td>{item.customerName}</td>
                        <td>{item.service}</td>
                        <td>{item.date}</td>
                        <td className="job-amount-cell">{item.amount}</td>
                        <td className="job-rating-cell">{item.rating} ★</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
