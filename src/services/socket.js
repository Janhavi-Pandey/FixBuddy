import { io } from "socket.io-client";

let socketInstance = null;

// Determine socket server endpoint
export function getSocketUrl() {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  if (typeof window !== "undefined") {
    // Vite dev server hosts socket.io directly, or port 4000 if running standalone server
    return window.location.origin;
  }
  return "http://localhost:5173";
}

export function getSocket() {
  if (!socketInstance) {
    const url = getSocketUrl();
    socketInstance = io(url, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      transports: ["websocket", "polling"],
    });

    socketInstance.on("connect", () => {
      console.log("[FixBuddy Socket] Connected successfully:", socketInstance.id);
    });

    socketInstance.on("connect_error", (err) => {
      console.warn("[FixBuddy Socket] Connection error on", url, err.message);
      // If primary origin fails and not already port 4000, try standalone server on port 4000
      if (!url.includes(":4000") && typeof window !== "undefined" && window.location.port !== "4000") {
        console.log("[FixBuddy Socket] Attempting fallback connection to http://localhost:4000...");
        socketInstance.disconnect();
        socketInstance = io("http://localhost:4000", {
          autoConnect: true,
          reconnection: true,
          transports: ["websocket", "polling"],
        });
      }
    });

    socketInstance.on("disconnect", (reason) => {
      console.log("[FixBuddy Socket] Disconnected:", reason);
    });
  }

  return socketInstance;
}

// Play notification sound using Web Audio API (smooth modern chime)
export function playChimeSound(type = "request") {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === "request") {
      // Pleasant two-tone chime (high-pitch alert)
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.18); // A5

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(880, now + 0.2); // A5
      osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.45); // D6

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.2);
      osc2.start(now + 0.2);
      osc2.stop(now + 0.7);
    } else if (type === "accept") {
      // Upbeat celebration chime
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.15, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.35);
      });
    } else if (type === "decline") {
      // Soft gentle descending note
      const now = ctx.currentTime;
      [440, 349.23].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.15);
        gain.gain.setValueAtTime(0.12, now + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + 0.3);
      });
    }
  } catch (err) {
    console.debug("Audio chime could not play:", err);
  }
}
