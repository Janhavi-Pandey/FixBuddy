import { ClipboardList, UserCircle2, Send, Star } from "lucide-react";
import { steps } from "../data/services.js";
import "./HowItWorks.css";

const icons = { ClipboardList, UserCircle2, Send, Star };

export default function HowItWorks() {
  return (
    <section className="how-it-works" id="how-it-works">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Simple 5 steps, zero hassle
          </span>
          <h2>How FixBuddy works</h2>
        </div>

        <div className="steps-row">
          {steps.map((step) => {
            const Icon = icons[step.icon];
            return (
              <div className="step" key={step.id}>
                <span className={`step-icon ${step.active ? "step-icon-active" : ""}`}>
                  <Icon size={20} />
                  <span className="step-number">{step.id}</span>
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
