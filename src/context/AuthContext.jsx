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

  // Refresh partner identity if professionalProfileId is missing (for users who logged in before identity bridge)
  useEffect(() => {
    async function refreshPartnerIdentity() {
      if (!user || user.role !== "partner" || user.professionalProfileId) {
        return;
      }

      console.log("[Auth] Refreshing partner identity for:", user.email);
      try {
        const response = await fetch("/api/users/ensure", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            name: user.name,
            phone: user.phone,
            role: user.role,
            city: user.city,
            address: user.address || "",
          }),
        });

        if (response.ok) {
          const dbUser = await response.json();
          console.log("[Auth] Refreshed partner identity:", dbUser);
          console.log("[Auth] professionalProfileId from API:", dbUser.professionalProfileId);

          // Check if professionalProfileId is null (partner exists but has no profile)
          if (dbUser.professionalProfileId === null) {
            console.error("[Auth] Partner has no professional profile");
            alert("This partner account does not have a professional profile. Please log in with a seeded partner account (rajesh.kumar@fixbuddy.mock, meera.joseph@fixbuddy.mock, or suresh.patel@fixbuddy.mock).");
            return;
          }

          console.log("[Auth] Updating user with professionalProfileId:", dbUser.professionalProfileId);
          // Update user with fresh database data
          setUser((prev) => {
            const updated = {
              ...prev,
              dbId: dbUser.id,
              role: dbUser.role,
              professionalProfileId: dbUser.professionalProfileId,
            };
            console.log("[Auth] Updated user object:", updated);
            return updated;
          });
        } else {
          const errorData = await response.json();
          console.error("[Auth] Failed to refresh partner identity:", response.status, errorData.message);

          // If partner not found (404), this is a non-seeded partner account
          // Show error to user
          if (response.status === 404) {
            console.error("[Auth] Non-seeded partner account detected");
            alert("This partner account is not supported. Only seeded partner accounts can use the dashboard. Please log in with a seeded partner account (rajesh.kumar@fixbuddy.mock, meera.joseph@fixbuddy.mock, or suresh.patel@fixbuddy.mock).");
          }
        }
      } catch (err) {
        console.error("[Auth] Error refreshing partner identity:", err);
      }
    }

    refreshPartnerIdentity();
  }, [user?.email, user?.role, user?.professionalProfileId]);

  async function login({ email, password, role = "user" }) {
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

    // Bridge to database: ensure user exists and get numeric ID
    try {
      const response = await fetch("/api/users/ensure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loggedInUser.email,
          name: loggedInUser.name,
          phone: loggedInUser.phone,
          role: loggedInUser.role,
          city: loggedInUser.city,
          address: "",
        }),
      });

      if (response.ok) {
        const dbUser = await response.json();
        // Update with numeric database ID and database role
        loggedInUser.dbId = dbUser.id;
        loggedInUser.role = dbUser.role; // Use database role ("customer" or "partner")
        // For partners, also store professional profile ID
        if (dbUser.professionalProfileId) {
          loggedInUser.professionalProfileId = dbUser.professionalProfileId;
        }
      } else {
        const errorData = await response.json();
        console.warn("[Auth] Failed to ensure user in database:", errorData.message);
        // For partners, if the API fails (e.g., not a seeded partner), show error
        if (role === "partner") {
          throw new Error(errorData.message || "Partner account not found");
        }
      }
    } catch (err) {
      console.warn("[Auth] Error ensuring user in database:", err);
      // For partners, fail if database lookup fails
      if (role === "partner") {
        throw err;
      }
      // For customers, continue with mock ID if API fails
    }

    setUser(loggedInUser);
    return loggedInUser;
  }

  async function signup(data) {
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

    // Bridge to database: ensure user exists and get numeric ID
    try {
      const response = await fetch("/api/users/ensure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newUser.email,
          name: newUser.name,
          phone: newUser.phone,
          role: newUser.role,
          city: newUser.city,
          address: newUser.address,
        }),
      });

      if (response.ok) {
        const dbUser = await response.json();
        // Update with numeric database ID and database role
        newUser.dbId = dbUser.id;
        newUser.role = dbUser.role; // Use database role ("customer" or "partner")
        // For partners, also store professional profile ID
        if (dbUser.professionalProfileId) {
          newUser.professionalProfileId = dbUser.professionalProfileId;
        }
      } else {
        const errorData = await response.json();
        console.warn("[Auth] Failed to ensure user in database:", errorData.message);
        // For partners, if the API fails (e.g., not a seeded partner), show error
        if (data.role === "partner") {
          throw new Error(errorData.message || "Partner account not found");
        }
      }
    } catch (err) {
      console.warn("[Auth] Error ensuring user in database:", err);
      // For partners, fail if database lookup fails
      if (data.role === "partner") {
        throw err;
      }
      // For customers, continue with mock ID if API fails
    }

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
