import { Link } from "react-router-dom";
import "./Footer.css";

const FacebookIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const TwitterIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const GmailIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.272H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
  </svg>
);

const footerGroups = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "#top", isRouter: false },
      { label: "Terms & Conditions", href: "#top", isRouter: false },
      { label: "Privacy Policy", href: "#top", isRouter: false },
    ],
  },
  {
    title: "For customers",
    links: [
      { label: "Categories Near You", href: "/#services", isRouter: false },
      { label: "Book a Service", href: "/services", isRouter: true },
      { label: "Customer Login", href: "/login?role=user", isRouter: true },
    ],
  },
  {
    title: "For partners",
    links: [
      { label: "Join as Professional", href: "/signup?role=partner", isRouter: true },
      { label: "Partner Login", href: "/login?role=partner", isRouter: true },
      { label: "Partner Dashboard", href: "/partner-dashboard", isRouter: true },
    ],
  },
];

const socialLinks = [
  {
    label: "Facebook",
    icon: FacebookIcon,
    href: "https://facebook.com",
    className: "social-fb",
  },
  {
    label: "Instagram",
    icon: InstagramIcon,
    href: "https://instagram.com",
    className: "social-ig",
  },
  {
    label: "Twitter",
    icon: TwitterIcon,
    href: "https://twitter.com",
    className: "social-tw",
  },
  {
    label: "Gmail",
    icon: GmailIcon,
    href: "mailto:support@fixbuddy.com",
    className: "social-gm",
  },
];

export default function Footer({ compact = false }) {
  if (compact) {
    return (
      <footer className="site-footer dashboard-footer">
        <div className="dashboard-footer-main">
          <div className="dashboard-footer-brand">
            <Link to="/" className="footer-brand">
              <img src="/FixBuddy-logo.png" alt="FixBuddy" />
              <span>FixBuddy</span>
            </Link>
            <p>Services Made Simple</p>
            <span>© 2026 FixBuddy Technologies. All rights reserved.</span>
          </div>

          <div className="dashboard-footer-links">
            <h2>Quick Links</h2>
            <div>
              <Link to="/services">Services</Link>
              <Link to="/history">Bookings</Link>
              <Link to="/notifications">Help &amp; Support</Link>
              <a href="#privacy">Privacy</a>
              <a href="#terms">Terms</a>
            </div>
          </div>

        </div>
      </footer>
    );
  }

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
                  {group.links.map((link) =>
                    link.isRouter ? (
                      <Link to={link.href} key={link.label}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} key={link.label}>
                        {link.label}
                      </a>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="footer-social-column">
            <h2>Social links</h2>

            <div className="footer-socials" aria-label="Social media links">
              {socialLinks.map(({ label, icon: Icon, href, className }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  key={label}
                  className={`social-link ${className}`}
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
 