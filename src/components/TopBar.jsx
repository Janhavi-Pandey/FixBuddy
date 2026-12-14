import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  User,
  Briefcase,
  LogOut,
  ChevronDown,
  Wrench,
  Zap,
  Sparkles,
  Wind,
  Cog,
  PaintRoller,
  Hammer,
  Bug,
  ClipboardList,
  UserCircle2,
  Send,
  Star,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { services as servicesMetadata, steps as howItWorksSteps } from "../data/services.js";
import "./TopBar.css";

const serviceIcons = { Wrench, Zap, Sparkles, Wind, Cog, PaintRoller, Hammer, Bug };
const stepIcons = { ClipboardList, UserCircle2, Send, Star };

const loginOptions = [
  {
    label: "Customer Login",
    to: "/login?role=user",
    icon: User,
    color: "var(--accent-orange)",
    bg: "var(--accent-orange-dim)",
  },
  {
    label: "Partner Login",
    to: "/login?role=partner",
    icon: Briefcase,
    color: "var(--accent-teal)",
    bg: "rgba(41, 217, 168, 0.14)",
  },
];

const signupOptions = [
  {
    label: "Sign up as Customer",
    to: "/signup?role=user",
    icon: User,
    color: "var(--accent-orange)",
    bg: "var(--accent-orange-dim)",
  },
  {
    label: "Sign up as Partner",
    to: "/signup?role=partner",
    icon: Briefcase,
    color: "var(--accent-teal)",
    bg: "rgba(41, 217, 168, 0.14)",
  },
];

export default function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [services, setServices] = useState(servicesMetadata);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function fetchServices() {
      try {
        const response = await fetch("/api/services");
        if (!response.ok) return;
        const apiServices = await response.json();
        if (ignore || !Array.isArray(apiServices) || apiServices.length === 0) return;

        const merged = apiServices.map((apiService) => {
          const metadata = servicesMetadata.find((m) => m.id === apiService.slug);
          return {
            id: apiService.slug,
            name: apiService.name,
            color: metadata?.color || "#3AA6FF",
            icon: metadata?.icon || "Wrench",
          };
        });
        setServices(merged);
      } catch {
        // Keep static servicesMetadata fallback if backend is unavailable
      }
    }

    fetchServices();
    return () => {
      ignore = true;
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
    setOpenDropdown(null);
  }

  function toggleDropdown(name) {
    setOpenDropdown((current) => (current === name ? null : name));
  }

  function getServiceTargetUrl(serviceId) {
    if (!user) {
      return `/login?redirect=${encodeURIComponent(`/book/${serviceId}`)}`;
    }
    if (user.role === "partner") {
      return "/partner-dashboard";
    }
    return `/book/${serviceId}`;
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/");
  }

  function renderAuthDropdownMenu(options, ariaLabel) {
    return (
      <div className="nav-dropdown-menu nav-dropdown-menu-right" role="menu" aria-label={ariaLabel}>
        <div className="nav-dropdown-list">
          {options.map((option) => {
            const Icon = option.icon;
            return (
              <Link
                key={option.to}
                to={option.to}
                className="nav-dropdown-item"
                role="menuitem"
                onClick={closeMenu}
              >
                <span
                  className="nav-dropdown-item-icon"
                  style={{ background: option.bg, color: option.color }}
                >
                  <Icon size={14} />
                </span>
                <span>{option.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <header className="topbar" id="top">
      <div className="container topbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <img src="/FixBuddy-logo.png" alt="FixBuddy" className="brand-logo" />
          <span className="brand-name">FixBuddy</span>
        </Link>

        <nav className={`topnav ${menuOpen ? "topnav-open" : ""}`} aria-label="Primary navigation">
          <div className="mobile-nav-header">
            <span>Menu</span>
            <button type="button" className="icon-button" aria-label="Close menu" onClick={closeMenu}>
              <X size={19} />
            </button>
          </div>

          <div
            className={`nav-dropdown ${openDropdown === "services" ? "nav-dropdown-open" : ""}`}
            onMouseEnter={() => setOpenDropdown("services")}
            onMouseLeave={() => setOpenDropdown((curr) => (curr === "services" ? null : curr))}
          >
            <div className="nav-dropdown-trigger-row">
              <a
                href="/#services"
                className="nav-link nav-dropdown-trigger"
                aria-haspopup="true"
                aria-expanded={openDropdown === "services"}
                onClick={closeMenu}
              >
                <span>Services</span>
                <ChevronDown size={14} className="nav-dropdown-caret" />
              </a>
              <button
                type="button"
                className="nav-dropdown-mobile-toggle"
                aria-label="Toggle services list"
                aria-expanded={openDropdown === "services"}
                onClick={() => toggleDropdown("services")}
              >
                <ChevronDown size={16} className="nav-dropdown-caret" />
              </button>
            </div>

            <div className="nav-dropdown-menu" role="menu" aria-label="Services">
              <div className="nav-dropdown-list">
                {services.map((service) => {
                  const Icon = serviceIcons[service.icon] || Wrench;
                  return (
                    <Link
                      key={service.id}
                      to={getServiceTargetUrl(service.id)}
                      className="nav-dropdown-item"
                      role="menuitem"
                      onClick={closeMenu}
                    >
                      <span
                        className="nav-dropdown-item-icon"
                        style={{
                          background: `${service.color}1f`,
                          color: service.color,
                        }}
                      >
                        <Icon size={14} />
                      </span>
                      <span>{service.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className={`nav-dropdown ${openDropdown === "how-it-works" ? "nav-dropdown-open" : ""}`}
            onMouseEnter={() => setOpenDropdown("how-it-works")}
            onMouseLeave={() => setOpenDropdown((curr) => (curr === "how-it-works" ? null : curr))}
          >
            <div className="nav-dropdown-trigger-row">
              <a
                href="/#how-it-works"
                className="nav-link nav-dropdown-trigger"
                aria-haspopup="true"
                aria-expanded={openDropdown === "how-it-works"}
                onClick={closeMenu}
              >
                <span>How It Works</span>
                <ChevronDown size={14} className="nav-dropdown-caret" />
              </a>
              <button
                type="button"
                className="nav-dropdown-mobile-toggle"
                aria-label="Toggle how it works steps"
                aria-expanded={openDropdown === "how-it-works"}
                onClick={() => toggleDropdown("how-it-works")}
              >
                <ChevronDown size={16} className="nav-dropdown-caret" />
              </button>
            </div>

            <div className="nav-dropdown-menu" role="menu" aria-label="How It Works">
              <div className="nav-dropdown-list">
                {howItWorksSteps.map((step) => {
                  const Icon = stepIcons[step.icon] || ClipboardList;
                  return (
                    <a
                      key={step.id}
                      href="/#how-it-works"
                      className="nav-dropdown-item"
                      role="menuitem"
                      onClick={closeMenu}
                    >
                      <span
                        className="nav-dropdown-item-icon"
                        style={{
                          background: "var(--accent-orange-dim)",
                          color: "var(--accent-orange)",
                        }}
                      >
                        <Icon size={14} />
                      </span>
                      <span>{step.id}. {step.title}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {user && user.role === "partner" && (
            <Link to="/partner-dashboard" className="nav-link" onClick={closeMenu}>
              Partner Dashboard
            </Link>
          )}

          <div className="mobile-nav-auth">
            {user ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-primary)", fontWeight: "600" }}>
                  {user.role === "partner" ? <Briefcase size={16} color="var(--accent-teal)" /> : <User size={16} color="var(--accent-orange)" />}
                  <span>{user.name}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    padding: "8px 12px",
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    color: "var(--accent-pink)",
                    borderRadius: "var(--radius-sm)",
                    fontWeight: "600",
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="mobile-auth-groups">
                <div className={`nav-dropdown ${openDropdown === "mobile-login" ? "nav-dropdown-open" : ""}`}>
                  <div className="nav-dropdown-trigger-row">
                    <Link to="/login" className="nav-link" onClick={closeMenu}>
                      Log in
                    </Link>
                    <button
                      type="button"
                      className="nav-dropdown-mobile-toggle"
                      aria-label="Toggle login options"
                      aria-expanded={openDropdown === "mobile-login"}
                      onClick={() => toggleDropdown("mobile-login")}
                    >
                      <ChevronDown size={16} className="nav-dropdown-caret" />
                    </button>
                  </div>
                  {renderAuthDropdownMenu(loginOptions, "Login options")}
                </div>

                <div className={`nav-dropdown ${openDropdown === "mobile-signup" ? "nav-dropdown-open" : ""}`}>
                  <div className="nav-dropdown-trigger-row">
                    <Link to="/signup" className="nav-signup-button" onClick={closeMenu}>
                      Sign up
                    </Link>
                    <button
                      type="button"
                      className="nav-dropdown-mobile-toggle"
                      aria-label="Toggle sign up options"
                      aria-expanded={openDropdown === "mobile-signup"}
                      onClick={() => toggleDropdown("mobile-signup")}
                    >
                      <ChevronDown size={16} className="nav-dropdown-caret" />
                    </button>
                  </div>
                  {renderAuthDropdownMenu(signupOptions, "Sign up options")}
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="topbar-actions">
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {user.role === "partner" ? (
                <Link
                  to="/partner-dashboard"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "6px 12px",
                    background: "rgba(41, 217, 168, 0.15)",
                    border: "1px solid rgba(41, 217, 168, 0.3)",
                    color: "var(--accent-teal)",
                    borderRadius: "var(--radius-pill)",
                    fontSize: "12px",
                    fontWeight: "700",
                  }}
                >
                  <Briefcase size={13} />
                  Dashboard
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "var(--text-primary)",
                  }}
                >
                  <User size={14} color="var(--accent-orange)" />
                  {user.name?.split(" ")[0]}
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "32px",
                  height: "32px",
                  background: "transparent",
                  border: "1px solid var(--border)",
                  borderRadius: "50%",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <>
              <div
                className={`nav-dropdown nav-auth-dropdown ${openDropdown === "login" ? "nav-dropdown-open" : ""}`}
                onMouseEnter={() => setOpenDropdown("login")}
                onMouseLeave={() => setOpenDropdown((curr) => (curr === "login" ? null : curr))}
              >
                <Link
                  to="/login"
                  className="nav-login nav-dropdown-trigger"
                  aria-haspopup="true"
                  aria-expanded={openDropdown === "login"}
                  onClick={closeMenu}
                >
                  <span>Log in</span>
                  <ChevronDown size={13} className="nav-dropdown-caret" />
                </Link>
                {renderAuthDropdownMenu(loginOptions, "Login options")}
              </div>

              <div
                className={`nav-dropdown nav-auth-dropdown desktop-signup-button ${openDropdown === "signup" ? "nav-dropdown-open" : ""}`}
                onMouseEnter={() => setOpenDropdown("signup")}
                onMouseLeave={() => setOpenDropdown((curr) => (curr === "signup" ? null : curr))}
              >
                <Link
                  to="/signup"
                  className="nav-signup-button nav-dropdown-trigger"
                  aria-haspopup="true"
                  aria-expanded={openDropdown === "signup"}
                  onClick={closeMenu}
                >
                  <span>Sign up</span>
                  <ChevronDown size={13} className="nav-dropdown-caret" />
                </Link>
                {renderAuthDropdownMenu(signupOptions, "Sign up options")}
              </div>
            </>
          )}

          <button
            type="button"
            className="icon-button menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}
