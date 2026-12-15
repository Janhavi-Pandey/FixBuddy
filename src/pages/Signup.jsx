import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  Briefcase,
  Phone,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Wrench,
  Award,
  Navigation,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Globe,
  AlertCircle,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { services, cities } from "../data/services.js";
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

const availableCities = cities.filter((c) => c !== "Select City");

const CITY_COORDINATES = [
  { name: "Delhi", lat: 28.6139, lng: 77.209 },
  { name: "Mumbai", lat: 19.076, lng: 72.8777 },
  { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { name: "Chandigarh", lat: 30.7333, lng: 76.7794 },
  { name: "Pune", lat: 18.5204, lng: 73.8567 },
  { name: "Hyderabad", lat: 17.385, lng: 78.4867 },
];

function getClosestCity(lat, lng) {
  let closest = null;
  let minDistance = Infinity;
  for (const c of CITY_COORDINATES) {
    const dLat = c.lat - lat;
    const dLng = c.lng - lng;
    const dist = Math.sqrt(dLat * dLat + dLng * dLng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = c.name;
    }
  }
  return closest;
}

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signup, loginWithGoogle, user } = useAuth();

  const redirectPath = searchParams.get("redirect") || "/";
  const initialRole = searchParams.get("role") === "partner" ? "partner" : "user";

  const [role, setRole] = useState(initialRole);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    category: services[0]?.name || "Plumbing Repair",
    city: "",
    address: "",
    experience: "3-5 Years",
    latitude: null,
    longitude: null,
    locationMethod: "manual",
  });

  const [geoLoading, setGeoLoading] = useState(false);
  const [geoStatus, setGeoStatus] = useState("");
  const [geoError, setGeoError] = useState("");
  const [error, setError] = useState("");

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

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleDetectLocation() {
    setGeoLoading(true);
    setGeoStatus("");
    setGeoError("");

    if (!navigator.geolocation) {
      setForm((prev) => ({
        ...prev,
        city: "",
        latitude: null,
        longitude: null,
        locationMethod: "manual",
      }));
      setGeoError("Allow location access to fetch device location");
      setGeoLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const detectedCity = getClosestCity(lat, lng) || "Mumbai";

        setForm((prev) => ({
          ...prev,
          city: detectedCity,
          latitude: lat,
          longitude: lng,
          locationMethod: "gps",
          address: prev.address || `Detected GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        }));
        setGeoStatus(`Location detected via GPS: ${detectedCity} (${lat.toFixed(2)}, ${lng.toFixed(2)})`);
        setGeoError("");
        setGeoLoading(false);
      },
      () => {
        setForm((prev) => ({
          ...prev,
          city: "",
          latitude: null,
          longitude: null,
          locationMethod: "manual",
        }));
        setGeoStatus("");
        setGeoError("Allow location access to fetch device location");
        setGeoLoading(false);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }

  function handleCityChange(selectedCity) {
    if (selectedCity === "DEVICE_LOCATION") {
      handleDetectLocation();
    } else {
      updateField("city", selectedCity);
      setGeoError("");
      if (selectedCity) {
        updateField("locationMethod", "manual");
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Please fill out all required fields.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!form.city || form.city === "Select City" || form.city === "DEVICE_LOCATION") {
      setError("Please select a city or allow location access to continue.");
      return;
    }

    try {
      const created = await signup({
        ...form,
        role,
      });

      if (created.role === "partner") {
        navigate("/partner-dashboard");
      } else {
        navigate(redirectPath !== "/" ? redirectPath : "/dashboard");
      }
    } catch (err) {
      setError(err.message || "Failed to create account. Please try again.");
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

    try {
      const socialUser = await loginWithGoogle({
        role,
        category: form.category,
        city: form.city,
        phone: form.phone,
        address: form.address,
        experience: form.experience,
      });

      if (socialUser.role === "partner") {
        navigate("/partner-dashboard");
      } else {
        navigate(redirectPath !== "/" ? redirectPath : "/dashboard");
      }
    } catch (err) {
      setError(err.message || "Google sign-in failed.");
    }
  }

  const googleMapsUrl =
    form.latitude && form.longitude
      ? `https://www.google.com/maps?q=${form.latitude},${form.longitude}`
      : `https://www.google.com/maps/search/${encodeURIComponent(form.city + " " + form.address)}`;

  return (
    <>
      <TopBar />
      <section className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <span className={`auth-badge ${role === "partner" ? "partner-badge" : "user-badge"}`}>
                <ShieldCheck size={14} />
                {role === "partner" ? "Partner Registration" : "Create Customer Account"}
              </span>
              <h1>Create Your Account</h1>
              <p>
                {role === "partner"
                  ? "Join FixBuddy network as a verified professional"
                  : "Sign up to book trusted home services instantly"}
              </p>
            </div>

            {/* Tabs */}
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${role === "user" ? "active user-tab" : ""}`}
                onClick={() => setRole("user")}
              >
                <User size={16} />
                User Sign Up
              </button>
              <button
                type="button"
                className={`auth-tab ${role === "partner" ? "active partner-tab" : ""}`}
                onClick={() => setRole("partner")}
              >
                <Briefcase size={16} />
                Partner Sign Up
              </button>
            </div>

            {/* Social Auth */}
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
              <span>Or sign up with email</span>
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
                <label>Full Name</label>
                <div className="form-input-wrapper">
                  <User size={16} className="form-input-icon" />
                  <input
                    type="text"
                    className="form-input"
                    placeholder={role === "partner" ? "e.g. Rahul Sharma" : "e.g. Ananya Roy"}
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <div className="form-input-wrapper">
                  <Mail size={16} className="form-input-icon" />
                  <input
                    type="email"
                    className="form-input"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <div className="form-input-wrapper">
                  <Phone size={16} className="form-input-icon" />
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Location Picker Section */}
              <div
                style={{
                  padding: "16px",
                  background: "var(--bg-raised)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ fontSize: "13px", fontWeight: "700", display: "flex", alignItems: "center", gap: "6px" }}>
                    <MapPin size={15} style={{ color: "var(--accent-orange)" }} />
                    {role === "partner" ? "Operating Location & Coverage" : "Your Service Location"}
                  </label>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => {
                      updateField("locationMethod", "manual");
                      setGeoError("");
                    }}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      fontSize: "12px",
                      fontWeight: "600",
                      borderRadius: "var(--radius-sm)",
                      border: form.locationMethod === "manual" ? "1px solid var(--accent-orange)" : "1px solid var(--border)",
                      background: form.locationMethod === "manual" ? "var(--accent-orange-dim)" : "var(--bg-card)",
                      color: form.locationMethod === "manual" ? "var(--accent-orange)" : "var(--text-secondary)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    <Globe size={13} />
                    Select Manually
                  </button>

                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={geoLoading}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      fontSize: "12px",
                      fontWeight: "600",
                      borderRadius: "var(--radius-sm)",
                      border: form.locationMethod === "gps" ? "1px solid var(--accent-teal)" : "1px solid var(--border)",
                      background: form.locationMethod === "gps" ? "rgba(41, 217, 168, 0.15)" : "var(--bg-card)",
                      color: form.locationMethod === "gps" ? "var(--accent-teal)" : "var(--text-secondary)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    {geoLoading ? (
                      <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                    ) : (
                      <Navigation size={13} />
                    )}
                    Use Device GPS
                  </button>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Select City</label>
                  <div className="form-input-wrapper">
                    <MapPin size={16} className="form-input-icon" />
                    <select
                      className="form-select"
                      value={form.city}
                      onChange={(e) => handleCityChange(e.target.value)}
                    >
                      <option value="">Select City</option>
                      <option value="DEVICE_LOCATION">Select location using device location</option>
                      {availableCities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Area / Street Address</label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: "14px" }}
                    placeholder="e.g. Flat 302, Green Valley, Andheri West"
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                  />
                </div>

                {geoStatus && (
                  <div style={{ fontSize: "12px", color: "var(--accent-teal)", display: "flex", alignItems: "center", gap: "6px" }}>
                    <CheckCircle2 size={13} />
                    {geoStatus}
                  </div>
                )}

                {geoError && (
                  <div
                    style={{
                      fontSize: "12px",
                      color: "var(--accent-pink, #ff5c7c)",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      background: "rgba(255, 92, 124, 0.1)",
                      border: "1px solid rgba(255, 92, 124, 0.25)",
                      padding: "8px 12px",
                      borderRadius: "var(--radius-sm)",
                    }}
                  >
                    <AlertCircle size={14} style={{ flexShrink: 0 }} />
                    <span>{geoError}</span>
                  </div>
                )}

                {form.latitude && form.longitude ? (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "12px",
                      color: "var(--accent-blue)",
                      textDecoration: "underline",
                      marginTop: "2px",
                    }}
                  >
                    <ExternalLink size={12} />
                    View location on Google Maps
                  </a>
                ) : null}
              </div>

              {/* Partner Specific Fields */}
              {role === "partner" && (
                <>
                  <div className="form-group">
                    <label>Primary Service Skill</label>
                    <div className="form-input-wrapper">
                      <Wrench size={16} className="form-input-icon" />
                      <select
                        className="form-select"
                        value={form.category}
                        onChange={(e) => updateField("category", e.target.value)}
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                        <option value="General Handyman Services">General Handyman Services</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Years of Work Experience</label>
                    <div className="form-input-wrapper">
                      <Award size={16} className="form-input-icon" />
                      <select
                        className="form-select"
                        value={form.experience}
                        onChange={(e) => updateField("experience", e.target.value)}
                      >
                        <option value="1-2 Years">1-2 Years</option>
                        <option value="3-5 Years">3-5 Years</option>
                        <option value="5-10 Years">5-10 Years</option>
                        <option value="10+ Years">10+ Years</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="form-group">
                <label>Password</label>
                <div className="form-input-wrapper">
                  <Lock size={16} className="form-input-icon" />
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`auth-submit-btn ${role === "partner" ? "partner-btn" : ""}`}
              >
                Create {role === "partner" ? "Partner" : "User"} Account
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Already registered?{" "}
                <Link
                  to={`/login?role=${role}${redirectPath !== "/" ? `&redirect=${encodeURIComponent(redirectPath)}` : ""}`}
                  className="auth-link"
                >
                  Log in as {role === "partner" ? "Partner" : "User"}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
