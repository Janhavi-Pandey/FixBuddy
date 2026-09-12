import { Link } from "react-router-dom";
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
import "./ServicesGrid.css";

const icons = { Wrench, Zap, Sparkles, Wind, Cog, PaintRoller };

export default function ServicesGrid() {
  const featured = services.slice(0, 6);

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
            return (
              <Link
                to={`/book/${service.id}`}
                className="service-card"
                key={service.id}
              >
                {service.image ? (
  <img
    src={service.image}
    alt={service.name}
    className="service-image"
  />
) : (
  <span
    className="service-icon"
    style={{ background: `${service.color}22` }}
  >
    <Icon size={22} />
  </span>
)}
                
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
