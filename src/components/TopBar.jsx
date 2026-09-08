import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import "./TopBar.css";

export default function TopBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { label: "Services", href: "/#services" },
    { label: "How It Works", href: "/#how-it-works" },
  ];

  function closeMenu() {
    setMenuOpen(false);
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
          <div className="mobile-nav-auth">
            <Link to="/login" onClick={closeMenu}>Log in</Link>
            <Link to="/signup" className="nav-signup-button" onClick={closeMenu}>Sign up</Link>
          </div>
        </nav>

        <div className="topbar-actions">
          <Link to="/login" className="nav-login">Log in</Link>
          <Link to="/signup" className="nav-signup-button desktop-signup-button">Sign up</Link>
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
