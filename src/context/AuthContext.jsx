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

  function mapDbUserToSession(dbUser, extra = {}) {
    return {
      ...extra,
      id: `usr_${dbUser.id}`,
      dbId: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      phone: dbUser.phone,
      role: dbUser.role, // "customer" or "partner"
      city: dbUser.city || extra.city || "Mumbai",
      address: dbUser.address || extra.address || "",
      professionalProfileId: dbUser.professionalProfileId || null,
      joinedAt: extra.joinedAt || new Date().toISOString(),
    };
  }

  async function login({ email, password, role = "user", isDemo = false }) {
    if (isDemo) {
      const demoName = role === "partner" ? "Rajesh Kumar" : "Alex Customer";
      const response = await fetch("/api/users/ensure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: demoName,
          phone: "+91 98765 43210",
          role,
          city: "Mumbai",
          address: "",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Demo login failed");
      }

      const sessionUser = mapDbUserToSession(data, {
        category: role === "partner" ? "Electrical" : undefined,
      });
      setUser(sessionUser);
      return sessionUser;
    }

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Invalid email or password");
    }

    const sessionUser = mapDbUserToSession(data);
    setUser(sessionUser);
    return sessionUser;
  }

  async function signup(data) {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        role: data.role || "user",
        city: data.city || "Mumbai",
        address: data.address || "",
        category: data.category,
        experience: data.experience,
      }),
    });

    const dbUser = await response.json();
    if (!response.ok) {
      throw new Error(dbUser.message || "Failed to create account");
    }

    const sessionUser = mapDbUserToSession(dbUser, {
      category: data.role === "partner" ? data.category : undefined,
      experience: data.role === "partner" ? data.experience : undefined,
      latitude: data.latitude || null,
      longitude: data.longitude || null,
    });

    setUser(sessionUser);
    return sessionUser;
  }

  function loginWithGoogle(options = {}) {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      return Promise.reject(
        new Error(
          "Google Sign-In is not configured yet (missing VITE_GOOGLE_CLIENT_ID)."
        )
      );
    }

    if (!window.google?.accounts?.oauth2) {
      return Promise.reject(
        new Error("Google Sign-In script is still loading. Please try again.")
      );
    }

    return new Promise((resolve, reject) => {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "openid email profile",
        prompt: "select_account",
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            reject(
              new Error(
                tokenResponse.error_description || "Google sign-in was cancelled."
              )
            );
            return;
          }

          try {
            const res = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                accessToken: tokenResponse.access_token,
                role: options.role || "user",
                category: options.category,
                city: options.city,
                phone: options.phone,
                address: options.address,
                experience: options.experience,
              }),
            });

            const dbUser = await res.json();
            if (!res.ok) {
              reject(new Error(dbUser.message || "Google authentication failed."));
              return;
            }

            const sessionUser = mapDbUserToSession(dbUser, {
              category:
                dbUser.role === "partner" ? options.category : undefined,
            });
            setUser(sessionUser);
            resolve(sessionUser);
          } catch (err) {
            reject(err);
          }
        },
      });

      tokenClient.requestAccessToken();
    });
  }

  function logout() {
    setUser(null);
  }

  function updateUser(updates) {
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  }

  return (
    <AuthContext.Provider
      value={{ user, login, signup, loginWithGoogle, logout, updateUser }}
    >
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
