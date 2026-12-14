import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Wrench,
  Zap,
  Sparkles,
  Wind,
  Cog,
  PaintRoller,
  Hammer,
  Bug,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { services as servicesMetadata } from "../data/services.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./ServicesGrid.css";

const icons = { Wrench, Zap, Sparkles, Wind, Cog, PaintRoller, Hammer, Bug };

export default function ServicesGrid() {
  const { user } = useAuth();
  const carouselRef = useRef(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function scrollToPreviousServices() {
    const carousel = carouselRef.current;
    if (!carousel) return;

    carousel.scrollBy({ left: -carousel.clientWidth, behavior: "smooth" });
  }

  function scrollToNextServices() {
    const carousel = carouselRef.current;
    if (!carousel) return;

    carousel.scrollBy({ left: carousel.clientWidth, behavior: "smooth" });
  }

  function checkScrollability() {
    const carousel = carouselRef.current;
    if (!carousel) return;
    setCanScrollPrevious(carousel.scrollLeft > 1);
    setCanScrollNext(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 1);
  }

  function updateScrollControls(event) {
    const carousel = event.currentTarget;
    setCanScrollPrevious(carousel.scrollLeft > 1);
    setCanScrollNext(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 1);
  }

  useEffect(() => {
    checkScrollability();
    window.addEventListener("resize", checkScrollability);
    return () => window.removeEventListener("resize", checkScrollability);
  }, [services]);

  // Fetch services from API on component mount
  useEffect(() => {
    async function fetchServices() {
      try {
        const response = await fetch("/api/services");
        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }
        const apiServices = await response.json();

        // Merge API data with visual metadata from services.js
        const mergedServices = apiServices.map((apiService) => {
          const metadata = servicesMetadata.find((m) => m.id === apiService.slug);
          return {
            id: apiService.slug, // Use slug as the string ID for navigation
            name: apiService.name, // API is authoritative for name
            tagline: apiService.description, // Map description to tagline
            price: apiService.price, // API is authoritative for price
            image: metadata?.image || "/Plumbing.png", // Preserve image from metadata
            color: metadata?.color || "#3AA6FF", // Preserve color from metadata
            icon: metadata?.icon || "Wrench", // Preserve icon from metadata
          };
        });

        setServices(mergedServices);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching services:", err);
        setError("Failed to load services. Please try again.");
        setLoading(false);
      }
    }

    fetchServices();
  }, []);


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

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}>
            <p>Loading services...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#ff4b4b" }}>
            <p>{error}</p>
            <button
              onClick={() => window.location.reload()}
              style={{
                marginTop: "12px",
                padding: "8px 16px",
                background: "var(--accent-orange, #ff6b00)",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && services.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}>
            <p>No services available at the moment.</p>
          </div>
        )}

        {/* Services Carousel */}
        {!loading && !error && services.length > 0 && (
          <div className="services-carousel">
            {canScrollPrevious && (
              <button
                type="button"
                className="services-carousel-previous"
                onClick={scrollToPreviousServices}
                aria-label="Show previous services"
              >
                <ChevronLeft size={22} />
              </button>
            )}
            <div
              className="services-grid"
              ref={carouselRef}
              onScroll={updateScrollControls}
              aria-label="Popular services"
            >
              {services.map((service) => {
                const Icon = icons[service.icon] || Wrench;
                const targetUrl = !user
                  ? `/login?redirect=${encodeURIComponent(`/book/${service.id}`)}`
                  : user.role === "partner"
                  ? "/partner-dashboard"
                  : `/book/${service.id}`;

                return (
                  <Link
                    to={targetUrl}
                    className="service-card"
                    key={service.id}
                    title={!user ? `Log in to book ${service.name}` : `Book ${service.name}`}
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
                        style={{ background: `${service.color}22`, color: service.color }}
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
            {canScrollNext && (
              <button
                type="button"
                className="services-carousel-next"
                onClick={scrollToNextServices}
                aria-label="Show more services"
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
