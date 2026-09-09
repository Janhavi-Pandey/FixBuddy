import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

const STORAGE_KEY = "fixbuddy_active_user";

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
    } catch {
      /* ignore storage errors */
    }
  }, [user]);

  function login({ email, password, role = "user" }) {
    // Simulated authentication for demo
    const nameFromEmail = email.split("@")[0] || "User";
    const formattedName =
      nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);

    const authenticatedUser = {
      id: "usr_" + Date.now(),
      name: role === "partner" ? `${formattedName} (Pro)` : formattedName,
      email,
      role, // "user" or "partner"
      category: role === "partner" ? "Plumbing & Electrical" : null,
      city: "Mumbai",
      joinedAt: new Date().toISOString(),
    };

    setUser(authenticatedUser);
    return authenticatedUser;
  }

  function signup(formData) {
    const { name, email, role = "user", category, city, phone, experience } = formData;
    const newAccount = {
      id: "usr_" + Date.now(),
      name: name || "New Member",
      email,
      phone: phone || "",
      role, // "user" or "partner"
      category: category || (role === "partner" ? "General Repairs" : null),
      city: city || "Mumbai",
      experience: experience || (role === "partner" ? "1-3 Years" : null),
      joinedAt: new Date().toISOString(),
    };

    setUser(newAccount);
    return newAccount;
  }

  function logout() {
    setUser(null);
  }

  const value = {
    user,
    isLoggedIn: !!user,
    isPartner: user?.role === "partner",
    isCustomer: user?.role === "user",
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
