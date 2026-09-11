import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Search,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import { services } from "../data/services.js";
import "../components/ServicesGrid.css";
import "./Services.css";

export default function Services() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const city = searchParams.get("city");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.tagline.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <>
      <TopBar />
      <section className="services-page">
        <div className="container">
          <Link to="/" className="back-link">
            <ArrowLeft size={14} />
            Back to home
          </Link>

          <div className="services-page-heading">
            <h1>All services{city ? ` in ${city}` : ""}</h1>
            <p>Browse every service FixBuddy pros can help with.</p>
          </div>

          <div className="services-page-search">
            <Search size={16} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services (e.g. plumbing, painting...)"
            />
          </div>

          {filtered.length === 0 ? (
            <p className="services-empty">
              No services match “{query}”. Try a different search.
            </p>
          ) : (
            <div className="services-page-grid">
              {filtered.map((service) => {
                return (
                  <Link
                    to={`/book/${service.id}`}
                    className="service-card"
                    key={service.id}
                  >
                    <div className="service-image-wrapper">
                      <img
                        src={service.image || `/${service.icon}.png`}
                        alt={service.name}
                        className="service-3d-img"
                      />
                    </div>
                    <h3>{service.name}</h3>
                    <p>{service.tagline}</p>
                    <span className="service-price">
                      From ₹{service.price}
                      <span
                        className="service-arrow"
                        style={{ background: service.color }}
                      >
                        <ArrowRight size={12} />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}