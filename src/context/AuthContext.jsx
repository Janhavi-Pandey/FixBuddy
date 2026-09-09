import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "fixbuddy_auth_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to save auth state to localStorage", e);
    }
  }, [user]);

  function login({ email, password, role = "user" }) {
    // Generate or fetch user mock object
    const nameFromEmail = email.split("@")[0].replace(/[._]/g, " ");
    const formattedName = nameFromEmail
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    const loggedInUser = {
      id: "usr_" + Date.now(),
      name: formattedName || (role === "partner" ? "Partner Pro" : "Valued Customer"),
      email,
      role: role || "user",
      phone: "+91 98765 43210",
      city: "Mumbai",
      category: role === "partner" ? "Plumbing" : undefined,
      rating: role === "partner" ? 4.9 : undefined,
      completedJobs: role === "partner" ? 142 : undefined,
      earnings: role === "partner" ? 48500 : undefined,
      joinedAt: new Date().toISOString(),
    };

    setUser(loggedInUser);
    return loggedInUser;
  }

  function signup(data) {
    const newUser = {
      id: "usr_" + Date.now(),
      name: data.name || (data.role === "partner" ? "Partner Pro" : "Valued Customer"),
      email: data.email,
      phone: data.phone || "+91 98765 00000",
      role: data.role || "user",
      city: data.city || "Mumbai",
      address: data.address || "",
      category: data.category || (data.role === "partner" ? "Plumbing" : undefined),
      experience: data.experience || (data.role === "partner" ? "3-5 Years" : undefined),
      latitude: data.latitude || null,
      longitude: data.longitude || null,
      rating: data.role === "partner" ? 5.0 : undefined,
      completedJobs: data.role === "partner" ? 0 : undefined,
      earnings: data.role === "partner" ? 0 : undefined,
      joinedAt: new Date().toISOString(),
    };

    setUser(newUser);
    return newUser;
  }

  function logout() {
    setUser(null);
  }

  function updateUser(updates) {
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
