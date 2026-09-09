import { useNavigate, Link } from "react-router-dom";
import {
  Wrench,
  Zap,
  Sparkles,
  Wind,
  Cog,
  PaintRoller,
  ArrowRight,
} from "lucide-react";
import { services } from "../data/services.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./ServicesGrid.css";

const icons = { Wrench, Zap, Sparkles, Wind, Cog, PaintRoller };

export default function ServicesGrid() {
  const featured = services.slice(0, 6);
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  function handleServiceClick(serviceId) {
    const target = `/book/${serviceId}`;
    if (isLoggedIn) {
      navigate(target);
    } else {
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }

  return (
    <section className="services" id="services">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            What can we fix for you?
          </span>
          <h2>Explore popular services</h2>
        </div>

        <div className="services-grid">
          {featured.map((service) => {
            const Icon = icons[service.icon];
            const target = `/book/${service.id}`;

            return (
              <div
                key={service.id}
                className="service-card"
                onClick={() => handleServiceClick(service.id)}
                style={{ cursor: "pointer" }}
              >
                <span
                  className="service-icon"
                  style={{ background: `${service.color}22`, color: service.color }}
                >
                  <Icon size={22} />
                </span>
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
              </div>
            );
          })}
        </div>

        <div className="services-cta">
          <Link to="/services" className="view-all-btn">
            View all services
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
