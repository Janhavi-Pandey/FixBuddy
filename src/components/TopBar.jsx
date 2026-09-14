import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, User, Briefcase, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./TopBar.css";

export default function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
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
    closeMenu();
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
              <>
                <Link to="/login" onClick={closeMenu}>Log in</Link>
                <Link to="/signup" className="nav-signup-button" onClick={closeMenu}>Sign up</Link>
              </>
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
                <span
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
                </span>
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
              <Link to="/login" className="nav-login">Log in</Link>
              <Link to="/signup" className="nav-signup-button desktop-signup-button">Sign up</Link>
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
