import { Briefcase, Star, ShieldCheck, Clock } from "lucide-react";
import { stats } from "../data/services.js";
import "./StatsBar.css";

const icons = { Briefcase, Star, ShieldCheck, Clock };

export default function StatsBar() {
  return (
    <section className="stats">
      <div className="container stats-grid">
        {stats.map((stat) => {
          const Icon = icons[stat.icon];
          return (
            <div className="stat-card" key={stat.id}>
              <span className="stat-icon">
                <Icon size={18} />
              </span>
              <div>
                <p className="stat-value">{stat.value}</p>
                <p className="stat-label">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
