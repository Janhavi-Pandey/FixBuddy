import express from "express";
import http from "node:http";
import crypto from "node:crypto";
import { setupSocketServer } from "./src/server/socketHandler.js";
import { testConnection } from "./src/server/db.js";
import pool from "./src/server/db.js";

const PORT = process.env.PORT || 4000;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash) return false;
  if (storedHash === "mock_auth_placeholder_hash_v1") {
    return true;
  }
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, original);
}

async function buildUserPayload(user) {
  let professionalProfileId = null;
  if (user.role === "partner") {
    const [profiles] = await pool.query(
      "SELECT id FROM professional_profiles WHERE user_id = ?",
      [user.id]
    );
    if (profiles.length > 0) {
      professionalProfileId = profiles[0].id;
    }
  }
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    city: user.city,
    address: user.address || "",
    professionalProfileId,
  };
}

async function createAccountInDb({
  name,
  email,
  passwordHash,
  phone,
  dbRole,
  address,
  city,
  category,
  experience,
}) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      "INSERT INTO users (name, email, password_hash, phone, role, address, city) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        name.trim(),
        email.trim().toLowerCase(),
        passwordHash,
        phone || "+91 98765 43210",
        dbRole,
        address || "",
        city || "Mumbai",
      ]
    );

    const newUserId = result.insertId;
    let professionalProfileId = null;

    if (dbRole === "partner") {
      let serviceId = null;
      if (category) {
        const [matchedServices] = await connection.query(
          "SELECT id FROM services WHERE is_active = 1 AND (LOWER(name) = LOWER(?) OR LOWER(name) LIKE LOWER(?)) ORDER BY id ASC LIMIT 1",
          [category, `%${category.split(" ")[0]}%`]
        );
        if (matchedServices.length > 0) {
          serviceId = matchedServices[0].id;
        }
      }
      if (!serviceId) {
        const [fallbackServices] = await connection.query(
          "SELECT id FROM services WHERE is_active = 1 ORDER BY id ASC LIMIT 1"
        );
        if (fallbackServices.length === 0) {
          throw new Error("No active services configured in database");
        }
        serviceId = fallbackServices[0].id;
      }

      const [profileResult] = await connection.query(
        "INSERT INTO professional_profiles (user_id, primary_service_id, experience, is_available) VALUES (?, ?, ?, 1)",
        [newUserId, serviceId, experience || "1-3 Years"]
      );
      professionalProfileId = profileResult.insertId;
    }

    await connection.commit();
    return {
      id: newUserId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || "+91 98765 43210",
      role: dbRole,
      city: city || "Mumbai",
      address: address || "",
      professionalProfileId,
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

// Create Express app
const app = express();

// Enable JSON parsing for request bodies
app.use(express.json());

// Real signup endpoint (stores hashed password in TiDB/MySQL for both customers & partners)
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password, phone, role, city, address, category, experience } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        error: "Missing required fields",
        message: "Name, email, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: "Weak password",
        message: "Password must be at least 6 characters long.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const dbRole = role === "partner" ? "partner" : "customer";

    const [existingUsers] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        error: "Email already registered",
        message: "An account with this email already exists. Please log in instead.",
      });
    }

    const passwordHash = hashPassword(password);
    const createdUser = await createAccountInDb({
      name,
      email: normalizedEmail,
      passwordHash,
      phone,
      dbRole,
      address,
      city,
      category,
      experience,
    });

    res.status(201).json(createdUser);
  } catch (error) {
    console.error("[API] Error during signup:", error.message);
    res.status(500).json({
      error: "Signup failed",
      message: "An error occurred while creating your account.",
    });
  }
});

// Real login endpoint (verifies password hash in TiDB/MySQL)
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        error: "Missing credentials",
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [users] = await pool.query(
      "SELECT id, name, email, password_hash, phone, role, address, city FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        error: "Invalid credentials",
        message: "No account found with that email.",
      });
    }

    const user = users[0];
    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        error: "Invalid credentials",
        message: "Incorrect password. Please try again.",
      });
    }

    const requestedDbRole = role === "partner" ? "partner" : "customer";
    if (role && user.role !== requestedDbRole) {
      return res.status(403).json({
        error: "Role mismatch",
        message: `This email is registered as a ${user.role}. Please switch to the ${user.role === "partner" ? "Partner" : "User"} Login tab.`,
      });
    }

    const payload = await buildUserPayload(user);
    res.json(payload);
  } catch (error) {
    console.error("[API] Error during login:", error.message);
    res.status(500).json({
      error: "Login failed",
      message: "An error occurred while logging in.",
    });
  }
});

// Google OAuth verification endpoint (verifies access token with Google UserInfo API)
app.post("/api/auth/google", async (req, res) => {
  try {
    const { accessToken, role, category, city, phone, address, experience } = req.body;

    if (!accessToken) {
      return res.status(400).json({
        error: "Missing token",
        message: "Google access token is required.",
      });
    }

    const googleRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!googleRes.ok) {
      return res.status(401).json({
        error: "Invalid Google token",
        message: "Could not verify your Google account. Please try again.",
      });
    }

    const googleProfile = await googleRes.json();
    if (!googleProfile?.email) {
      return res.status(400).json({
        error: "Email missing",
        message: "Your Google account did not provide an email address.",
      });
    }

    const normalizedEmail = googleProfile.email.trim().toLowerCase();
    const [existingUsers] = await pool.query(
      "SELECT id, name, email, phone, role, address, city FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (existingUsers.length > 0) {
      const payload = await buildUserPayload(existingUsers[0]);
      return res.json(payload);
    }

    const dbRole = role === "partner" ? "partner" : "customer";
    const randomUnusableHash = hashPassword(crypto.randomBytes(32).toString("hex"));
    const createdUser = await createAccountInDb({
      name: googleProfile.name || normalizedEmail.split("@")[0],
      email: normalizedEmail,
      passwordHash: randomUnusableHash,
      phone,
      dbRole,
      address,
      city,
      category,
      experience,
    });

    res.status(201).json(createdUser);
  } catch (error) {
    console.error("[API] Error during Google auth:", error.message);
    res.status(500).json({
      error: "Google auth failed",
      message: "An error occurred while signing in with Google.",
    });
  }
});

// Simple API health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "FixBuddy Backend API",
    timestamp: new Date().toISOString(),
  });
});

// Get all active services
app.get("/api/services", async (req, res) => {
  try {
    // Query active services from database
    const [rows] = await pool.query(
      "SELECT id, name, description, base_price FROM services WHERE is_active = 1 ORDER BY id ASC"
    );

    // Transform database results to match frontend format
    const services = rows.map((row) => ({
      id: row.id,
      slug: row.name.toLowerCase().replace(/\s+/g, "-"),
      name: row.name,
      description: row.description,
      price: Number(row.base_price),
    }));

    res.json(services);
  } catch (error) {
    console.error("[API] Error fetching services:", error.message);
    res.status(500).json({
      error: "Failed to fetch services",
      message: "An error occurred while retrieving service data",
    });
  }
});

// Ensure user exists in database (for mock auth bridge)
// This is NOT a real authentication endpoint - it's a bridge for the MVP mock auth system
// DO NOT use this in production without proper password hashing and validation
app.post("/api/users/ensure", async (req, res) => {
  try {
    const { email, name, phone, role, city, address } = req.body;

    // Validate required fields
    if (!email || !name || !role) {
      return res.status(400).json({
        error: "Missing required fields",
        message: "email, name, and role are required",
      });
    }

    // Normalize role to match database ENUM
    const dbRole = role === "user" ? "customer" : role;

    // Check if user already exists by email
    const [existingUsers] = await pool.query(
      "SELECT id, name, email, phone, role, city FROM users WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      // User exists, return existing data
      const user = existingUsers[0];

      // For partners, also fetch their professional profile ID
      let professionalProfileId = null;
      if (user.role === "partner") {
        const [profiles] = await pool.query(
          "SELECT id FROM professional_profiles WHERE user_id = ?",
          [user.id]
        );
        if (profiles.length > 0) {
          professionalProfileId = profiles[0].id;
        }
      }

      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        professionalProfileId,
      });
    } else {
      // User doesn't exist
      // For partners, only allow if this is a seeded partner email
      // Do not auto-create partner accounts
      if (dbRole === "partner") {
        // Check if this is one of the seeded partner emails
        const seededPartnerEmails = [
          "rajesh.kumar@fixbuddy.mock",
          "meera.joseph@fixbuddy.mock",
          "suresh.patel@fixbuddy.mock",
        ];

        if (!seededPartnerEmails.includes(email)) {
          return res.status(404).json({
            error: "Partner not found",
            message: "Partner account not found. Only seeded partner accounts are supported.",
          });
        }

        // For seeded partners, this should not happen since they were seeded
        // But if it does, it's a data inconsistency
        return res.status(500).json({
          error: "Partner data inconsistency",
          message: "Seeded partner email not found in database. Please check the seed script.",
        });
      }

      // For customers, create new record
      // NOTE: This uses a placeholder password hash for MVP mock auth
      // In production, you MUST require real password input and proper hashing
      const placeholderPasswordHash = "mock_auth_placeholder_hash_v1";

      const [result] = await pool.query(
        "INSERT INTO users (name, email, password_hash, phone, role, address, city) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          name,
          email,
          placeholderPasswordHash,
          phone || "+91 98765 43210",
          dbRole,
          address || "",
          city || "Mumbai",
        ]
      );

      const newUserId = result.insertId;

      res.json({
        id: newUserId,
        name,
        email,
        phone: phone || "+91 98765 43210",
        role: dbRole,
        city: city || "Mumbai",
        professionalProfileId: null,
      });
    }
  } catch (error) {
    console.error("[API] Error ensuring user:", error.message);
    res.status(500).json({
      error: "Failed to ensure user",
      message: "An error occurred while creating or retrieving user",
    });
  }
});

// Get professional profile ID by mock professional ID
// This provides the mapping from frontend mock IDs to database profile IDs
app.get("/api/professionals/:mockId", async (req, res) => {
  try {
    const { mockId } = req.params;

    // Mapping from mock professional IDs to partner emails
    const emailMap = {
      "pro-1": "rajesh.kumar@fixbuddy.mock",
      "pro-2": "meera.joseph@fixbuddy.mock",
      "pro-3": "suresh.patel@fixbuddy.mock",
    };

    const partnerEmail = emailMap[mockId];

    if (!partnerEmail) {
      return res.status(404).json({
        error: "Professional not found",
        message: `No professional found with mock ID: ${mockId}`,
      });
    }

    // Query the professional profile
    const [rows] = await pool.query(
      `SELECT
        pp.id AS professional_profile_id,
        u.id AS user_id,
        u.name AS name,
        u.email AS email,
        u.phone AS phone,
        s.id AS service_id,
        s.name AS service_name,
        pp.experience,
        pp.is_available
      FROM professional_profiles pp
      JOIN users u ON pp.user_id = u.id
      JOIN services s ON pp.primary_service_id = s.id
      WHERE u.email = ?`,
      [partnerEmail]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: "Professional profile not found",
        message: "Partner user exists but has no professional profile. Run the seed script.",
      });
    }

    const profile = rows[0];
    res.json({
      mockId,
      professionalProfileId: profile.professional_profile_id,
      userId: profile.user_id,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      serviceId: profile.service_id,
      serviceName: profile.service_name,
      experience: profile.experience,
      isAvailable: profile.is_available === 1,
    });
  } catch (error) {
    console.error("[API] Error fetching professional profile:", error.message);
    res.status(500).json({
      error: "Failed to fetch professional profile",
      message: "An error occurred while retrieving professional data",
    });
  }
});

// Create a new booking
app.post("/api/bookings", async (req, res) => {
  try {
    const {
      customerId,
      serviceSlug,
      providerMockId,
      address,
      city,
      slot,
      promoCode,
      notes,
    } = req.body;

    // Validate required fields
    if (!customerId || !serviceSlug || !providerMockId || !address || !city || !slot) {
      return res.status(400).json({
        error: "Missing required fields",
        message: "customerId, serviceSlug, providerMockId, address, city, and slot are required",
      });
    }

    // Validate customer exists and is a customer
    const [customerRows] = await pool.query(
      "SELECT id, name, email, phone, city FROM users WHERE id = ? AND role = 'customer'",
      [customerId]
    );

    if (customerRows.length === 0) {
      return res.status(404).json({
        error: "Customer not found",
        message: "No customer found with the provided ID",
      });
    }

    const customer = customerRows[0];

    // Get service by slug
    const [serviceRows] = await pool.query(
      "SELECT id, name, base_price FROM services WHERE name = ? AND is_active = 1",
      [serviceSlug.replace(/-/g, " ")]
    );

    if (serviceRows.length === 0) {
      return res.status(404).json({
        error: "Service not found",
        message: "No active service found with the provided slug",
      });
    }

    const service = serviceRows[0];

    // Get professional profile by mock ID
    const [professionalRows] = await pool.query(
      `SELECT
        pp.id AS professional_profile_id,
        pp.user_id,
        pp.primary_service_id,
        pp.is_available,
        u.name AS professional_name
      FROM professional_profiles pp
      JOIN users u ON pp.user_id = u.id
      WHERE u.email = ?`,
      [providerMockId === "pro-1" ? "rajesh.kumar@fixbuddy.mock" :
        providerMockId === "pro-2" ? "meera.joseph@fixbuddy.mock" :
          providerMockId === "pro-3" ? "suresh.patel@fixbuddy.mock" : null]
    );

    if (professionalRows.length === 0) {
      return res.status(404).json({
        error: "Professional not found",
        message: "No professional found with the provided mock ID",
      });
    }

    const professional = professionalRows[0];

    // Validate professional is available
    if (professional.is_available === 0) {
      return res.status(400).json({
        error: "Professional unavailable",
        message: "The selected professional is currently unavailable",
      });
    }

    // Validate professional's service matches booking service
    if (professional.primary_service_id !== service.id) {
      return res.status(400).json({
        error: "Service mismatch",
        message: "The selected professional does not provide the requested service",
      });
    }

    // Parse slot format "Today, 4:00 PM" or "Tomorrow, 10:00 AM"
    const slotParts = slot.split(", ");
    if (slotParts.length !== 2) {
      return res.status(400).json({
        error: "Invalid slot format",
        message: "Slot must be in format 'Today, 4:00 PM' or 'Tomorrow, 10:00 AM'",
      });
    }

    const [dayPart, timePart] = slotParts;
    const now = new Date();
    let scheduledDate;

    if (dayPart === "Today") {
      scheduledDate = now;
    } else if (dayPart === "Tomorrow") {
      scheduledDate = new Date(now);
      scheduledDate.setDate(scheduledDate.getDate() + 1);
    } else {
      return res.status(400).json({
        error: "Invalid day format",
        message: "Day must be 'Today' or 'Tomorrow'",
      });
    }

    // Format date as YYYY-MM-DD
    const scheduledDateStr = scheduledDate.toISOString().split("T")[0];

    // Parse time (e.g., "4:00 PM" -> "16:00:00")
    const timeMatch = timePart.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!timeMatch) {
      return res.status(400).json({
        error: "Invalid time format",
        message: "Time must be in format '4:00 PM' or '10:00 AM'",
      });
    }

    let hours = parseInt(timeMatch[1], 10);
    const minutes = parseInt(timeMatch[2], 10);
    const meridiem = timeMatch[3].toUpperCase();

    if (meridiem === "PM" && hours !== 12) {
      hours += 12;
    } else if (meridiem === "AM" && hours === 12) {
      hours = 0;
    }

    const scheduledTimeStr = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:00`;

    // Calculate price with promo code
    let agreedTotalPrice = Number(service.base_price);
    if (promoCode && promoCode.trim().toUpperCase() === "FIRST20") {
      agreedTotalPrice = Math.round(agreedTotalPrice * 0.8);
    }

    // Insert booking
    const [result] = await pool.query(
      `INSERT INTO bookings (
        customer_id,
        service_id,
        assigned_professional_id,
        service_address,
        service_city,
        scheduled_date,
        scheduled_time,
        notes,
        promo_code,
        agreed_total_price,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customerId,
        service.id,
        professional.professional_profile_id,
        address,
        city,
        scheduledDateStr,
        scheduledTimeStr,
        notes || null,
        promoCode || null,
        agreedTotalPrice,
        "pending",
      ]
    );

    const bookingId = result.insertId;

    // Return the created booking
    res.status(201).json({
      id: bookingId,
      customerId,
      serviceId: service.id,
      serviceName: service.name,
      assignedProfessionalId: professional.professional_profile_id,
      professionalName: professional.professional_name,
      serviceAddress: address,
      serviceCity: city,
      scheduledDate: scheduledDateStr,
      scheduledTime: scheduledTimeStr,
      notes,
      promoCode,
      agreedTotalPrice,
      status: "pending",
    });
  } catch (error) {
    console.error("[API] Error creating booking:", error.message);
    res.status(500).json({
      error: "Failed to create booking",
      message: "An error occurred while creating the booking",
    });
  }
});

// Get bookings for a customer or professional
app.get("/api/bookings", async (req, res) => {
  try {
    const { customerId, professionalProfileId, status } = req.query;

    // Require either customerId or professionalProfileId
    if (!customerId && !professionalProfileId) {
      return res.status(400).json({
        error: "Missing identifier",
        message: "Either customerId or professionalProfileId is required",
      });
    }

    // Build query based on filters
    let query = `
      SELECT
        b.id,
        b.customer_id,
        b.service_id,
        b.assigned_professional_id,
        b.service_address,
        b.service_city,
        b.scheduled_date,
        b.scheduled_time,
        b.notes,
        b.promo_code,
        b.agreed_total_price,
        b.status,
        b.created_at,
        b.updated_at,
        u.name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        s.name AS service_name,
        s.description AS service_description,
        s.base_price AS service_base_price,
        pp.user_id AS professional_user_id,
        u2.name AS professional_name,
        u2.email AS professional_email
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      JOIN services s ON b.service_id = s.id
      LEFT JOIN professional_profiles pp ON b.assigned_professional_id = pp.id
      LEFT JOIN users u2 ON pp.user_id = u2.id
      WHERE 1=1
    `;

    const params = [];

    if (customerId) {
      query += " AND b.customer_id = ?";
      params.push(customerId);
    }

    if (professionalProfileId) {
      query += " AND b.assigned_professional_id = ?";
      params.push(professionalProfileId);
    }

    if (status) {
      query += " AND b.status = ?";
      params.push(status);
    }

    query += " ORDER BY b.created_at DESC";

    const [rows] = await pool.query(query, params);

    const bookings = rows.map((row) => ({
      id: row.id,
      customerId: row.customer_id,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      customerPhone: row.customer_phone,
      serviceId: row.service_id,
      serviceName: row.service_name,
      serviceDescription: row.service_description,
      serviceBasePrice: Number(row.service_base_price),
      assignedProfessionalId: row.assigned_professional_id,
      professionalUserId: row.professional_user_id,
      professionalName: row.professional_name,
      professionalEmail: row.professional_email,
      serviceAddress: row.service_address,
      serviceCity: row.service_city,
      scheduledDate: row.scheduled_date,
      scheduledTime: row.scheduled_time,
      notes: row.notes,
      promoCode: row.promo_code,
      agreedTotalPrice: Number(row.agreed_total_price),
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    res.json(bookings);
  } catch (error) {
    console.error("[API] Error fetching bookings:", error.message);
    res.status(500).json({
      error: "Failed to fetch bookings",
      message: "An error occurred while retrieving bookings",
    });
  }
});

// Decline a booking (does not cancel, records provider attempt)
app.post("/api/bookings/:id/decline", async (req, res) => {
  try {
    const { id } = req.params;
    const { professionalProfileId, reason } = req.body;

    // Validate required fields
    if (!professionalProfileId) {
      return res.status(400).json({
        error: "Missing professionalProfileId",
        message: "professionalProfileId is required",
      });
    }

    // Start transaction
    await pool.query("START TRANSACTION");

    // Get current booking
    const [bookingRows] = await pool.query(
      "SELECT id, customer_id, assigned_professional_id, status FROM bookings WHERE id = ?",
      [id]
    );

    if (bookingRows.length === 0) {
      await pool.query("ROLLBACK");
      return res.status(404).json({
        error: "Booking not found",
        message: "No booking found with the provided ID",
      });
    }

    const booking = bookingRows[0];

    // Validate professional is assigned to this booking
    if (booking.assigned_professional_id !== parseInt(professionalProfileId)) {
      await pool.query("ROLLBACK");
      return res.status(403).json({
        error: "Forbidden",
        message: "This booking is not assigned to the specified professional",
      });
    }

    // Validate booking is pending (only pending bookings can be declined)
    if (booking.status !== "pending") {
      await pool.query("ROLLBACK");
      return res.status(400).json({
        error: "Invalid status",
        message: "Only pending bookings can be declined",
      });
    }

    // Insert or update decline in booking_provider_attempts
    // Uses INSERT IGNORE to handle multiple decline attempts on same booking
    await pool.query(
      `INSERT INTO booking_provider_attempts (booking_id, professional_id, response_status, responded_at)
       VALUES (?, ?, 'declined', CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE response_status = 'declined', responded_at = CURRENT_TIMESTAMP`,
      [id, professionalProfileId]
    );

    // Commit transaction
    await pool.query("COMMIT");

    res.json({
      success: true,
      message: "Decline recorded successfully",
    });
  } catch (error) {
    console.error("[API] Error declining booking:", error.message);
    await pool.query("ROLLBACK");
    res.status(500).json({
      error: "Failed to decline booking",
      message: "An error occurred while declining the booking",
    });
  }
});

// Update booking status
app.put("/api/bookings/:id/status", async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const { id } = req.params;
    const { status, professionalProfileId } = req.body;

    // Validate required fields
    if (!status) {
      return res.status(400).json({
        error: "Missing status",
        message: "status is required",
      });
    }

    // Validate status is a valid enum value
    const validStatuses = ["accepted", "in_progress", "completed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid status",
        message: `Status must be one of: ${validStatuses.join(", ")}`,
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    // Get current booking
    const [bookingRows] = await connection.query(
      "SELECT id, customer_id, assigned_professional_id, status FROM bookings WHERE id = ?",
      [id]
    );

    if (bookingRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({
        error: "Booking not found",
        message: "No booking found with the provided ID",
      });
    }

    const booking = bookingRows[0];

    // Validate professional is assigned to this booking (if professionalProfileId provided)
    if (professionalProfileId && booking.assigned_professional_id !== parseInt(professionalProfileId)) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(403).json({
        error: "Forbidden",
        message: "This booking is not assigned to the specified professional",
      });
    }

    // Validate status transition is legal
    const currentStatus = booking.status;
    const validTransitions = {
      pending: ["accepted", "cancelled"],
      accepted: ["in_progress", "cancelled"],
      in_progress: ["completed", "cancelled"],
      completed: [], // Final state
      cancelled: [], // Final state
    };

    if (!validTransitions[currentStatus].includes(status)) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(400).json({
        error: "Invalid status transition",
        message: `Cannot transition from ${currentStatus} to ${status}`,
      });
    }

    // Update booking status
    await connection.query(
      "UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [status, id]
    );

    // For accept, also record in booking_provider_attempts
    if (status === "accepted" && booking.assigned_professional_id) {
      await connection.query(
        `INSERT INTO booking_provider_attempts (booking_id, professional_id, response_status, responded_at)
         VALUES (?, ?, 'accepted', CURRENT_TIMESTAMP)
         ON DUPLICATE KEY UPDATE response_status = 'accepted', responded_at = CURRENT_TIMESTAMP`,
        [id, booking.assigned_professional_id]
      );
    }

    // Insert notification for customer
    const notificationTypes = {
      accepted: "booking_accepted",
      in_progress: "booking_started",
      completed: "booking_completed",
      cancelled: "booking_cancelled",
    };

    const notificationTitles = {
      accepted: "Booking Accepted",
      in_progress: "Job Started",
      completed: "Job Completed",
      cancelled: "Booking Cancelled",
    };

    const notificationMessages = {
      accepted: "Your booking has been accepted by the service provider.",
      in_progress: "The service provider has started working on your booking.",
      completed: "Your booking has been completed successfully.",
      cancelled: "Your booking has been cancelled.",
    };

    await connection.query(
      `INSERT INTO notifications (user_id, booking_id, type, title, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        booking.customer_id,
        id,
        notificationTypes[status],
        notificationTitles[status],
        notificationMessages[status],
      ]
    );

    const [updatedRows] = await connection.query(
      "SELECT * FROM bookings WHERE id = ?",
      [id]
    );

    await connection.commit();
    transactionStarted = false;

    const updatedBooking = updatedRows[0];
    io.to(`customer:${String(booking.customer_id)}`).emit("booking_status_updated", {
      bookingId: String(updatedBooking.id),
      customerId: booking.customer_id,
      status: updatedBooking.status,
    });

    res.json(updatedBooking);
  } catch (error) {
    console.error("[API] Error updating booking status:", error.message);
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("[API] Error rolling back booking status update:", rollbackError.message);
      }
    }
    res.status(500).json({
      error: "Failed to update booking status",
      message: "An error occurred while updating the booking status",
    });
  } finally {
    connection?.release();
  }
});

// Create a review for a completed booking
// NOTE: This uses mock authentication (client-supplied customerId). This is NOT production-secure.
// In production, implement proper authentication tokens and validate them in every protected endpoint.
app.post("/api/reviews", async (req, res) => {
  try {
    const { customerId, bookingId, rating, comment } = req.body;

    // Validate required fields
    if (!customerId || !bookingId || !rating) {
      return res.status(400).json({
        error: "Missing required fields",
        message: "customerId, bookingId, and rating are required",
      });
    }

    // Validate rating is an integer between 1 and 5
    const ratingNum = parseInt(rating, 10);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({
        error: "Invalid rating",
        message: "Rating must be an integer between 1 and 5",
      });
    }

    // Get booking with validation
    const [bookingRows] = await pool.query(
      "SELECT id, customer_id, assigned_professional_id, status FROM bookings WHERE id = ?",
      [bookingId]
    );

    if (bookingRows.length === 0) {
      return res.status(404).json({
        error: "Booking not found",
        message: "No booking found with the provided ID",
      });
    }

    const booking = bookingRows[0];

    // Validate booking is completed
    if (booking.status !== "completed") {
      return res.status(400).json({
        error: "Invalid booking status",
        message: "Only completed bookings can be reviewed",
      });
    }

    // Validate booking has an assigned professional
    if (!booking.assigned_professional_id) {
      return res.status(400).json({
        error: "Invalid booking",
        message: "Cannot review a booking without an assigned professional",
      });
    }

    // Validate customer owns the booking
    if (booking.customer_id !== parseInt(customerId)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "This booking does not belong to the specified customer",
      });
    }

    // Insert review (UNIQUE constraint handles duplicate)
    const [result] = await pool.query(
      "INSERT INTO reviews (booking_id, customer_id, professional_id, rating, comment) VALUES (?, ?, ?, ?, ?)",
      [bookingId, customerId, booking.assigned_professional_id, ratingNum, comment || null]
    );

    // Fetch the created review with customer and professional names
    const [reviewRows] = await pool.query(
      `SELECT
        r.id,
        r.booking_id AS bookingId,
        r.customer_id AS customerId,
        u.name AS customerName,
        r.professional_id AS professionalId,
        u2.name AS professionalName,
        r.rating,
        r.comment,
        r.created_at AS createdAt
       FROM reviews r
       JOIN users u ON r.customer_id = u.id
       JOIN professional_profiles pp ON r.professional_id = pp.id
       JOIN users u2 ON pp.user_id = u2.id
       WHERE r.id = ?`,
      [result.insertId]
    );

    const review = reviewRows[0];

    res.status(201).json(review);
  } catch (error) {
    console.error("[API] Error creating review:", error.message);

    // Handle duplicate key error (UNIQUE constraint on booking_id)
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: "Duplicate review",
        message: "A review already exists for this booking",
      });
    }

    res.status(500).json({
      error: "Failed to create review",
      message: "An error occurred while creating the review",
    });
  }
});

// Get review for a specific booking
app.get("/api/reviews/booking/:bookingId", async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { customerId } = req.query;

    // Get review with customer and professional names
    const [rows] = await pool.query(
      `SELECT
        r.id,
        r.booking_id AS bookingId,
        r.customer_id AS customerId,
        u.name AS customerName,
        r.professional_id AS professionalId,
        u2.name AS professionalName,
        r.rating,
        r.comment,
        r.created_at AS createdAt
       FROM reviews r
       JOIN users u ON r.customer_id = u.id
       JOIN professional_profiles pp ON r.professional_id = pp.id
       JOIN users u2 ON pp.user_id = u2.id
       WHERE r.booking_id = ?`,
      [bookingId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: "Review not found",
        message: "No review found for this booking",
      });
    }

    const review = rows[0];

    // Optional: Validate customer ownership if customerId provided
    if (customerId && review.customerId !== parseInt(customerId)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "This review does not belong to the specified customer",
      });
    }

    res.json(review);
  } catch (error) {
    console.error("[API] Error fetching review:", error.message);
    res.status(500).json({
      error: "Failed to fetch review",
      message: "An error occurred while fetching the review",
    });
  }
});

// Get rating summary for a professional
app.get("/api/professionals/:professionalProfileId/rating-summary", async (req, res) => {
  try {
    const { professionalProfileId } = req.params;

    // Validate professional profile exists
    const [profRows] = await pool.query(
      `SELECT pp.id, u.name AS professionalName
       FROM professional_profiles pp
       JOIN users u ON pp.user_id = u.id
       WHERE pp.id = ?`,
      [professionalProfileId]
    );

    if (profRows.length === 0) {
      return res.status(404).json({
        error: "Professional not found",
        message: "No professional profile found with the provided ID",
      });
    }

    const professional = profRows[0];

    // Calculate average rating and total reviews
    const [ratingRows] = await pool.query(
      `SELECT
        AVG(r.rating) AS averageRating,
        COUNT(r.id) AS totalReviews
       FROM reviews r
       WHERE r.professional_id = ?`,
      [professionalProfileId]
    );

    const ratingData = ratingRows[0];
    const averageRating = ratingData.averageRating ? parseFloat(parseFloat(ratingData.averageRating).toFixed(1)) : null;
    const totalReviews = ratingData.totalReviews || 0;

    // Get rating distribution
    const [distributionRows] = await pool.query(
      `SELECT rating, COUNT(*) AS count
       FROM reviews
       WHERE professional_id = ?
       GROUP BY rating
       ORDER BY rating DESC`,
      [professionalProfileId]
    );

    // Build distribution object with all 5 ratings
    const ratingDistribution = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };

    distributionRows.forEach((row) => {
      ratingDistribution[row.rating] = row.count;
    });

    res.json({
      professionalId: parseInt(professionalProfileId),
      professionalName: professional.professionalName,
      averageRating,
      totalReviews,
      ratingDistribution,
    });
  } catch (error) {
    console.error("[API] Error fetching rating summary:", error.message);
    res.status(500).json({
      error: "Failed to fetch rating summary",
      message: "An error occurred while fetching the rating summary",
    });
  }
});

// The status API updates updated_at on every transition, and completed is terminal, so the
// updated_at value on completed bookings records the completion transition date.
function isValidDateParameter(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === value;
}

function isValidProfessionalProfileId(value) {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0;
}

app.get("/api/professionals/:professionalProfileId/earnings", async (req, res) => {
  try {
    const { professionalProfileId } = req.params;
    const { startDate, endDate } = req.query;

    if (!isValidProfessionalProfileId(professionalProfileId)) {
      return res.status(400).json({
        error: "Invalid professional profile ID",
        message: "professionalProfileId must be a positive integer",
      });
    }

    if ((startDate && !isValidDateParameter(startDate)) || (endDate && !isValidDateParameter(endDate))) {
      return res.status(400).json({
        error: "Invalid date",
        message: "startDate and endDate must be valid dates in YYYY-MM-DD format",
      });
    }

    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({
        error: "Invalid date range",
        message: "startDate must be on or before endDate",
      });
    }

    const [professionalRows] = await pool.query(
      "SELECT id FROM professional_profiles WHERE id = ?",
      [professionalProfileId]
    );

    if (professionalRows.length === 0) {
      return res.status(404).json({
        error: "Professional not found",
        message: "No professional profile found with the provided ID",
      });
    }

    const dateConditions = [];
    const queryParams = [professionalProfileId];
    if (startDate) {
      dateConditions.push("b.updated_at >= ?");
      queryParams.push(startDate);
    }
    if (endDate) {
      dateConditions.push("b.updated_at < DATE_ADD(?, INTERVAL 1 DAY)");
      queryParams.push(endDate);
    }

    const [earningsRows] = await pool.query(
      `SELECT COALESCE(SUM(b.agreed_total_price), 0) AS totalEarnings,
              COUNT(*) AS completedJobs
       FROM bookings b
       WHERE b.assigned_professional_id = ? AND b.status = 'completed'
       ${dateConditions.map((condition) => `AND ${condition}`).join("\n       ")}`,
      queryParams
    );

    res.json({
      professionalId: Number(professionalProfileId),
      totalEarnings: Number(earningsRows[0].totalEarnings),
      completedJobs: Number(earningsRows[0].completedJobs),
      commissionRate: 0,
      currency: "INR",
    });
  } catch (error) {
    console.error("[API] Error fetching professional earnings:", error.message);
    res.status(500).json({
      error: "Failed to fetch earnings",
      message: "An error occurred while retrieving earnings data",
    });
  }
});

app.get("/api/professionals/:professionalProfileId/earnings/history", async (req, res) => {
  try {
    const { professionalProfileId } = req.params;
    const { page: pageParam = "1", limit: limitParam = "10", startDate, endDate } = req.query;

    if (!isValidProfessionalProfileId(professionalProfileId)) {
      return res.status(400).json({
        error: "Invalid professional profile ID",
        message: "professionalProfileId must be a positive integer",
      });
    }

    if (!/^\d+$/.test(pageParam) || !/^\d+$/.test(limitParam)) {
      return res.status(400).json({
        error: "Invalid pagination",
        message: "page and limit must be positive integers",
      });
    }

    const page = Number(pageParam);
    const limit = Number(limitParam);
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        error: "Invalid pagination",
        message: "page must be a positive integer and limit must be between 1 and 100",
      });
    }

    if ((startDate && !isValidDateParameter(startDate)) || (endDate && !isValidDateParameter(endDate))) {
      return res.status(400).json({
        error: "Invalid date",
        message: "startDate and endDate must be valid dates in YYYY-MM-DD format",
      });
    }

    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({
        error: "Invalid date range",
        message: "startDate must be on or before endDate",
      });
    }

    const [professionalRows] = await pool.query(
      "SELECT id FROM professional_profiles WHERE id = ?",
      [professionalProfileId]
    );

    if (professionalRows.length === 0) {
      return res.status(404).json({
        error: "Professional not found",
        message: "No professional profile found with the provided ID",
      });
    }

    const offset = (page - 1) * limit;
    if (!Number.isSafeInteger(offset)) {
      return res.status(400).json({
        error: "Invalid pagination",
        message: "The requested page is too large",
      });
    }

    const dateConditions = [];
    const queryParams = [professionalProfileId];
    if (startDate) {
      dateConditions.push("b.updated_at >= ?");
      queryParams.push(startDate);
    }
    if (endDate) {
      dateConditions.push("b.updated_at < DATE_ADD(?, INTERVAL 1 DAY)");
      queryParams.push(endDate);
    }

    const whereConditions = `b.assigned_professional_id = ? AND b.status = 'completed'
       ${dateConditions.map((condition) => `AND ${condition}`).join("\n       ")}`;

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM bookings b
       WHERE b.assigned_professional_id = ? AND b.status = 'completed'
       ${dateConditions.map((condition) => `AND ${condition}`).join("\n       ")}`,
      queryParams
    );

    const [bookingRows] = await pool.query(
      `SELECT b.id, s.name AS serviceName, b.agreed_total_price AS agreedServicePrice,
              DATE_FORMAT(b.updated_at, '%Y-%m-%d') AS completionDate, b.status
       FROM bookings b
       JOIN services s ON s.id = b.service_id
       WHERE ${whereConditions}
       ORDER BY b.updated_at DESC, b.id DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const total = Number(countRows[0].total);
    res.json({
      professionalId: Number(professionalProfileId),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      bookings: bookingRows.map((row) => ({
        bookingId: row.id,
        serviceName: row.serviceName,
        agreedServicePrice: Number(row.agreedServicePrice),
        amountEarned: Number(row.agreedServicePrice),
        completionDate: row.completionDate,
        status: row.status,
      })),
    });
  } catch (error) {
    console.error("[API] Error fetching professional earnings history:", error.message);
    res.status(500).json({
      error: "Failed to fetch earnings history",
      message: "An error occurred while retrieving earnings history",
    });
  }
});

// Create HTTP server from Express app
const server = http.createServer(app);

// Attach Socket.IO to the HTTP server
const io = setupSocketServer(server);

// Start the server
server.listen(PORT, async () => {
  console.log(`> FixBuddy Backend server running at http://localhost:${PORT}`);
  console.log(`> API available at http://localhost:${PORT}/api/health`);
  console.log(`> Socket.IO server running on same port`);

  // Test database connection on startup
  await testConnection();
});
