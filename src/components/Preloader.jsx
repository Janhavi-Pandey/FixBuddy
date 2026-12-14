


import React, { useEffect, useState } from "react";
import "./Preloader.css";

const fixBuddyLogo = "/FixBuddy-logo.png";

export default function Preloader({ onFinish }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2200);
    const removeTimer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 2700);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [onFinish]);

  return (
    <div className={`fb-preloader ${fadeOut ? "fb-preloader--hidden" : ""}`}>
      <div className="fb-loader-stage">
        {/* Shooting Star Orbital Ring */}
        <svg className="fb-orbit-svg" viewBox="0 0 160 160" aria-hidden="true">
          <defs>
            <linearGradient id="shootingStarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00D2FF" stopOpacity="0" />
              <stop offset="65%" stopColor="#00D2FF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FF6B35" stopOpacity="1" />
            </linearGradient>
          </defs>
          <circle
            className="fb-orbit-track"
            cx="80"
            cy="80"
            r="68"
          />
          <circle
            className="fb-shooting-star"
            cx="80"
            cy="80"
            r="68"
            stroke="url(#shootingStarGrad)"
          />
        </svg>

        {/* Spinning & Settling FixBuddy Logo */}
        <img
          src={fixBuddyLogo}
          alt="FixBuddy Logo"
          className="fb-logo-spinner"
        />
      </div>

      {/* Brand Text Reveal */}
      <div className="fb-brand-copy">
        <h1 className="fb-brand-title">
          Fix<span>Buddy</span>
        </h1>
        <p className="fb-brand-tagline">Fix it fast. Live stress-free.</p>
      </div>
    </div>
  );
}
