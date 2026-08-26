import { Link } from "react-router-dom";
import { Wrench } from "lucide-react";
import "./TopBar.css";

export default function TopBar() {
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Wrench size={16} />
          </span>
          FixBuddy
        </Link>
        <nav className="topnav">
          <Link to="/services">Services</Link>
          <Link to="/book">Book a service</Link>
        </nav>
      </div>
    </header>
  );
}
