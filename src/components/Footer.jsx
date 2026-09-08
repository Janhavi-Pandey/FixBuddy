import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Footer.css";

// Official Social & Gmail Vector Icons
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

const XTwitterIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const GmailIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L12 9.545l8.073-6.052C21.69 2.279 24 3.434 24 5.457z" />
  </svg>
);

const socialLinks = [
  { label: "Facebook", href: "https://facebook.com", icon: FacebookIcon, class: "social-fb" },
  { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon, class: "social-insta" },
  { label: "X (Twitter)", href: "https://x.com", icon: XTwitterIcon, class: "social-x" },
  { label: "Gmail", href: "mailto:support@fixbuddy.com", icon: GmailIcon, class: "social-gmail" },
];

export default function Footer() {
  const { isPartner, isLoggedIn } = useAuth();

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
        { label: "Customer Login", href: "/login?role=user" },
        { label: "Book a Service", href: isLoggedIn ? "/services" : "/login?redirect=/services" },
      ],
    },
    {
      title: "For partners",
      links: [
        { label: "Join as Professional", href: isPartner ? "/partner-dashboard" : "/signup?role=partner" },
        { label: "Partner Login", href: isPartner ? "/partner-dashboard" : "/login?role=partner" },
        { label: "Partner Dashboard", href: isPartner ? "/partner-dashboard" : "/login?role=partner" },
      ],
    },
  ];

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
                    <Link to={link.href} key={link.label}>
                      {link.label}
                    </Link>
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
              {socialLinks.map(({ label, href, icon: Icon, class: className }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  key={label}
                  className={className}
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