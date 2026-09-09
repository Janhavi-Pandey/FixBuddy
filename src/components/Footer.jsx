import { Link } from "react-router-dom";
import { Camera, Globe2, MessageCircle, Users } from "lucide-react";
import "./Footer.css";

const footerGroups = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "#about" },
      { label: "Terms & Conditions", href: "#about" },
      { label: "Privacy Policy", href: "#about" },
    ],
  },
  {
    title: "For customers",
    links: [
      { label: "Categories Near You", href: "/#services" },
      { label: "Contact Us", href: "#about" },
      { label: "Book a Service", href: "/services" },
    ],
  },
  {
    title: "For partners",
    links: [
      { label: "Join as Professional", href: "#partner" },
      { label: "Partner Guidelines", href: "#partner" },
      { label: "Partner Support", href: "#partner" },
    ],
  },
];

const socialLinks = [
  { label: "Facebook", icon: Globe2 },
  { label: "Instagram", icon: Camera },
  { label: "LinkedIn", icon: Users },
  { label: "Twitter", icon: MessageCircle },
];

export default function Footer() {
  return (
    <footer className="site-footer" id="about">
      <div className="container">

        <div className="footer-brand-row">
          <div className="footer-brand-column">
            <Link to="/" className="footer-brand">
              <img src="/FixBuddy-logo.png" alt="FixBuddy" />
              <span>FixBuddy</span>
            </Link>

            <p>
              The premium home services marketplace for urban professionals.
            </p>
          </div>
        </div>

        <div className="footer-main">

          <div className="footer-links">
          {footerGroups.map((group) => (
  <div className="footer-group" key={group.title}>
    <h2>{group.title}</h2>

    <div className="footer-group-links">
      {group.links.map((link) => (
        <a href={link.href} key={link.label}>
          {link.label}
        </a>
      ))}
    </div>
  </div>
))}
          </div>

          <div className="footer-social-column">
            <h2>Social links</h2>

            <div
              className="footer-socials"
              aria-label="Social media links"
            >
              {socialLinks.map(({ label, icon: Icon }) => (
                <a
                  href="#about"
                  aria-label={label}
                  key={label}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

        </div>

        <div className="footer-bottom">
          <span>© 2026 FixBuddy Technologies. All rights reserved.</span>
        </div>

      </div>
    </footer>
  );
}
 