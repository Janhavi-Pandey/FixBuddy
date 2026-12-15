import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, User, Briefcase, ArrowRight, ShieldCheck, Info } from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

const GoogleIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

const AppleIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.32c.67-.82 1.12-1.96.99-3.1-.97.04-2.14.65-2.83 1.46-.62.72-1.16 1.88-1.01 3 .09.01 2.18-.54 2.85-1.36z" />
  </svg>
);

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, loginWithGoogle, user } = useAuth();

  const redirectPath = searchParams.get("redirect") || "/";
  const initialRole = searchParams.get("role") === "partner" ? "partner" : "user";

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const roleParam = searchParams.get("role");
    if (roleParam === "partner") {
      setRole("partner");
    } else if (roleParam === "user") {
      setRole("user");
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      if (user.role === "partner") {
        navigate("/partner-dashboard");
      } else if (redirectPath && redirectPath !== "/") {
        navigate(redirectPath);
      } else {
        navigate("/dashboard");
      }
    }
  }, [user, navigate, redirectPath]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login({ email, password, role });
      if (loggedUser.role === "partner") {
        navigate("/partner-dashboard");
      } else {
        navigate(redirectPath !== "/" ? redirectPath : "/dashboard");
      }
    } catch (err) {
      setError(err.message || "Failed to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSocialAuth(provider) {
    setError("");
    if (provider === "Apple") {
      setError(
        "Apple Sign-In requires an Apple Developer Service ID. Please use Google or email/password."
      );
      return;
    }

    setLoading(true);
    try {
      const socialUser = await loginWithGoogle({ role });
      if (socialUser.role === "partner") {
        navigate("/partner-dashboard");
      } else {
        navigate(redirectPath !== "/" ? redirectPath : "/dashboard");
      }
    } catch (err) {
      setError(err.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(demoRole) {
    setError("");
    setLoading(true);
    try {
      const demoEmail =
        demoRole === "partner"
          ? "rajesh.kumar@fixbuddy.mock"
          : "alex.customer@fixbuddy.mock";
      const loggedUser = await login({
        email: demoEmail,
        password: "password123",
        role: demoRole,
        isDemo: true,
      });
      if (loggedUser.role === "partner") {
        navigate("/partner-dashboard");
      } else {
        navigate(redirectPath !== "/" ? redirectPath : "/dashboard");
      }
    } catch (err) {
      setError(err.message || "Demo login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <TopBar />
      <section className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <span className={`auth-badge ${role === "partner" ? "partner-badge" : "user-badge"}`}>
                <ShieldCheck size={14} />
                {role === "partner" ? "Partner Portal" : "Customer Access"}
              </span>
              <h1>Welcome Back</h1>
              <p>
                {role === "partner"
                  ? "Log in to manage service jobs & earnings"
                  : "Log in to book and track home services"}
              </p>
            </div>

            {redirectPath && redirectPath !== "/" && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "12px 14px",
                  background: "rgba(255, 106, 61, 0.12)",
                  border: "1px solid var(--accent-orange)",
                  borderRadius: "var(--radius-sm)",
                  marginBottom: "20px",
                  fontSize: "13px",
                  color: "var(--accent-orange)",
                }}
              >
                <Info size={16} style={{ flexShrink: 0 }} />
                <span>Please log in to continue booking your service.</span>
              </div>
            )}

            {/* Role Tabs */}
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${role === "user" ? "active user-tab" : ""}`}
                onClick={() => setRole("user")}
              >
                <User size={16} />
                User Login
              </button>
              <button
                type="button"
                className={`auth-tab ${role === "partner" ? "active partner-tab" : ""}`}
                onClick={() => setRole("partner")}
              >
                <Briefcase size={16} />
                Partner Login
              </button>
            </div>

            {/* Social Logins */}
            <div className="social-auth-buttons">
              <button
                type="button"
                className="social-auth-btn google-btn"
                onClick={() => handleSocialAuth("Google")}
              >
                <GoogleIcon size={18} />
                Continue with Google
              </button>
              <button
                type="button"
                className="social-auth-btn apple-btn"
                onClick={() => handleSocialAuth("Apple")}
              >
                <AppleIcon size={18} />
                Continue with Apple ID
              </button>
            </div>

            <div className="auth-divider">
              <span>Or log in with email</span>
            </div>

            {error && (
              <div
                style={{
                  color: "var(--accent-pink)",
                  fontSize: "13px",
                  marginBottom: "16px",
                  textAlign: "center",
                }}
              >
                {error}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email address</label>
                <div className="form-input-wrapper">
                  <Mail size={16} className="form-input-icon" />
                  <input
                    type="email"
                    className="form-input"
                    placeholder={role === "partner" ? "pro@fixbuddy.com" : "you@example.com"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="form-input-wrapper">
                  <Lock size={16} className="form-input-icon" />
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`auth-submit-btn ${role === "partner" ? "partner-btn" : ""}`}
              >
                {loading ? "Logging in..." : `Log In as ${role === "partner" ? "Partner" : "User"}`}
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Don't have an account yet?{" "}
                <Link
                  to={`/signup?role=${role}${redirectPath !== "/" ? `&redirect=${encodeURIComponent(redirectPath)}` : ""}`}
                  className="auth-link"
                >
                  Sign up as {role === "partner" ? "Partner" : "User"}
                </Link>
              </p>
            </div>

            {/* Quick Demo Login */}
            <div className="demo-login-box">
              <p>⚡ Fast Demo Login (Click to test instantly)</p>
              <div className="demo-buttons">
                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => handleDemoLogin("user")}
                >
                  👤 Log in as Customer
                </button>
                <button
                  type="button"
                  className="demo-btn"
                  onClick={() => handleDemoLogin("partner")}
                >
                  🛠️ Log in as Partner
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
