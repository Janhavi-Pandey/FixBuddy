import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, User, Briefcase, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./TopBar.css";

export default function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const { user, logout, isPartner } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: "Services", href: "/#services" },
    { label: "How It Works", href: "/#how-it-works" },
  ];

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    logout();
    setUserDropdownOpen(false);
    navigate("/");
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
          {navItems.map((item) => (
            <a
              href={item.href}
              className="nav-link"
              key={item.label}
              onClick={closeMenu}
            >
              {item.label}
            </a>
          ))}

          {isPartner && (
            <Link to="/partner-dashboard" className="nav-link" onClick={closeMenu} style={{ color: "var(--accent-teal)" }}>
              Partner Portal
            </Link>
          )}

          {!user ? (
            <div className="mobile-nav-auth">
              <Link to="/login" onClick={closeMenu}>Log in</Link>
              <Link to="/signup" className="nav-signup-button" onClick={closeMenu}>Sign up</Link>
            </div>
          ) : (
            <div className="mobile-nav-auth" style={{ flexDirection: "column", alignItems: "flex-start", gap: "10px" }}>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>
                👋 Hi, {user.name}
              </div>
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  closeMenu();
                }}
                style={{
                  color: "var(--accent-pink)",
                  background: "transparent",
                  border: "none",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Log out
              </button>
            </div>
          )}
        </nav>

        <div className="topbar-actions">
          {!user ? (
            <>
              <Link to="/login" className="nav-login">Log in</Link>
              <Link to="/signup" className="nav-signup-button desktop-signup-button">Sign up</Link>
            </>
          ) : (
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 14px",
                  borderRadius: "var(--radius-pill)",
                  background: "var(--bg-raised)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                  fontWeight: "600",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {isPartner ? (
                  <Briefcase size={15} style={{ color: "var(--accent-teal)" }} />
                ) : (
                  <User size={15} style={{ color: "var(--accent-blue)" }} />
                )}
                <span>{user.name.split(" ")[0]}</span>
                <ChevronDown size={14} style={{ color: "var(--text-muted)" }} />
              </button>

              {userDropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 8px)",
                    right: 0,
                    width: "200px",
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    padding: "8px 0",
                    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4)",
                    zIndex: 100,
                  }}
                >
                  <div style={{ padding: "8px 16px", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-primary)" }}>
                      {user.name}
                    </div>
                    <div style={{ fontSize: "11px", color: isPartner ? "var(--accent-teal)" : "var(--accent-blue)", marginTop: "2px" }}>
                      {isPartner ? "FixBuddy Partner" : "Customer Account"}
                    </div>
                  </div>

                  {isPartner ? (
                    <Link
                      to="/partner-dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: "block",
                        padding: "8px 16px",
                        fontSize: "13px",
                        color: "var(--text-primary)",
                      }}
                    >
                      Partner Portal
                    </Link>
                  ) : (
                    <Link
                      to="/services"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: "block",
                        padding: "8px 16px",
                        fontSize: "13px",
                        color: "var(--text-primary)",
                      }}
                    >
                      Book a Service
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "8px 16px",
                      fontSize: "13px",
                      color: "var(--accent-pink)",
                      background: "transparent",
                      border: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      cursor: "pointer",
                    }}
                  >
                    <LogOut size={14} />
                    Log out
                  </button>
                </div>
              )}
            </div>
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
