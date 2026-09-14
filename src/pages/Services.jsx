import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Search, ArrowRight } from "lucide-react";
import { services } from "../data/services.js";
import "./Services.css";

export default function Services() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filteredServices = services.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.tagline?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="services-page-container" style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <button
        onClick={() => navigate("/dashboard")}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "none",
          border: "none",
          color: "var(--accent-orange, #ff6b00)",
          cursor: "pointer",
          marginBottom: "20px",
          fontWeight: "600",
        }}
      >
        <ArrowLeft size={16} /> Back to dashboard
      </button>

      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 8px", color: "#fff" }}>All services</h1>
        <p style={{ margin: 0, color: "var(--text-secondary, #94a3b8)", fontSize: "14px" }}>
          Browse every service FixBuddy pros can help with.
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ position: "relative", maxWidth: "480px", marginBottom: "32px" }}>
        <Search size={18} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted, #64748b)" }} />
        <input
          type="text"
          placeholder="Search services (e.g. plumbing, painting...)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 14px 12px 42px",
            background: "var(--bg-raised, #111827)",
            border: "1px solid var(--border, rgba(255,255,255,0.1))",
            borderRadius: "12px",
            color: "#fff",
            fontSize: "14px",
            outline: "none",
          }}
        />
      </div>

      {/* Services Grid with Images */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredServices.map((service) => (
          <Link
            to={`/book/${service.id}`}
            key={service.id}
            style={{
              background: "var(--bg-raised, #111827)",
              border: "1px solid var(--border, rgba(255, 255, 255, 0.1))",
              borderRadius: "16px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              textDecoration: "none",
              transition: "transform 0.2s ease, border-color 0.2s ease",
            }}
          >
            {/* Image Banner */}
            {/* Image Banner */}
<div style={{
  width: "100%",
  height: "140px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "12px",
  background: "rgba(255, 255, 255, 0.02)"
}}>
  <img
    src={service.image}
    alt={service.name}
    style={{
      maxHeight: "100%",
      maxWidth: "100%",
      objectFit: "contain",
      filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.3))"
    }}
  />
</div>

            {/* Content Details */}
            <div style={{ padding: "16px", display: "flex", flexDirection: "column", flex: 1 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: "700", color: "#fff" }}>
                {service.name}
              </h3>
              <p style={{ margin: "0 0 16px", fontSize: "12px", color: "var(--text-secondary, #94a3b8)", lineHeight: "1.4", flex: 1 }}>
                {service.tagline}
              </p>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "#fff" }}>
                  From ₹{service.price}
                </span>
                <span
                  style={{
                    width: "26px",
                    height: "26px",
                    borderRadius: "50%",
                    background: service.color || "var(--accent-orange, #ff6b00)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}