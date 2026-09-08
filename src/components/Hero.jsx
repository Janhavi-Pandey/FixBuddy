import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, Search, ShieldCheck, Tag, MapPin, Clock, Briefcase } from "lucide-react";
import { cities } from "../data/services.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Hero.css";

const trustPoints = [
  { icon: ShieldCheck, label: "Verified pros" },
  { icon: Tag, label: "Transparent pricing" },
  { icon: Clock, label: "Live tracking" },
  { icon: ShieldCheck, label: "Safe & secure" },
];

export default function Hero() {
  const navigate = useNavigate();
  const { isLoggedIn, isPartner } = useAuth();
  const [city, setCity] = useState(cities[1]);
  const [query, setQuery] = useState("");

  function handleSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (query.trim()) params.set("q", query.trim());
    navigate(`/services?${params.toString()}`);
  }

  function handleBookClick(e) {
    e.preventDefault();
    if (isLoggedIn) {
      navigate("/services");
    } else {
      navigate("/login?redirect=/services");
    }
  }

  function handlePartnerClick(e) {
    e.preventDefault();
    if (isPartner) {
      navigate("/partner-dashboard");
    } else {
      navigate("/signup?role=partner");
    }
  }

  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            On-demand home services
          </span>

          <h1 className="hero-title">
            Fix it fast.
            <br />
            Live <span className="hero-title-accent">stress-free.</span>
          </h1>

          <p className="hero-subtitle">
            Book trusted professionals in minutes. Track in real-time. Pay
            with confidence.
          </p>

          <div className="hero-actions" id="partner">
            <button
              type="button"
              onClick={handleBookClick}
              className="hero-action-primary"
              style={{ border: "none", cursor: "pointer" }}
            >
              Book Service
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              onClick={handlePartnerClick}
              className="hero-action-secondary"
              style={{ border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <Briefcase size={16} />
              {isPartner ? "Partner Portal" : "Become a Partner"}
            </button>
          </div>

          <form className="search-bar" onSubmit={handleSearch}>
            <label className="search-field search-field-city">
              <MapPin size={16} className="search-icon" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Select city"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <span className="search-divider" />

            <label className="search-field search-field-query">
              <input
                type="text"
                placeholder="What service do you need?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search for a service"
              />
            </label>

            <button type="submit" className="search-submit" aria-label="Search">
              <Search size={18} />
            </button>
          </form>

          <ul className="trust-row">
            {trustPoints.map(({ icon: Icon, label }) => (
              <li key={label}>
                <Icon size={14} />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-image">
          <img
            src="/home-img.png"
            alt="FixBuddy home service tracking"
          />
        </div>
      </div>
    </section>
  );
}
