import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkle, Check, Copy } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./PromoBanner.css";

export default function PromoBanner() {
  const [copied, setCopied] = useState(false);
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const code = "FIRST20";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard may be unavailable */
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleBookNow() {
    if (isLoggedIn) {
      navigate("/book");
    } else {
      navigate("/login?redirect=/book");
    }
  }

  return (
    <section className="promo">
      <div className="container">
        <div className="promo-card">

          <div className="promo-mascot">
            <img
              src="/promo-boy.png"
              alt="FixBuddy first booking offer"
            />
          </div>

          <div className="promo-copy">
            <span className="promo-eyebrow">
              <Sparkle size={13} />
              First booking offer!
            </span>

            <h3>Get 20% off on your first service</h3>

            <button
              type="button"
              className="promo-code"
              onClick={handleCopy}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied!" : `Use code ${code}`}
            </button>
          </div>

          <button
            type="button"
            className="promo-cta"
            onClick={handleBookNow}
            style={{ border: "none", cursor: "pointer" }}
          >
            Book Now
          </button>

        </div>
      </div>
    </section>
  );
}