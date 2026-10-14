import { bookings as defaultBookings } from "../data/bookings.js";

const STORAGE_KEY = "fixbuddy_saved_bookings";

export function getSavedBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultBookings;
    const custom = JSON.parse(raw);
    if (!Array.isArray(custom)) return defaultBookings;

    // Merge custom (newest first) with default bookings, avoiding duplicates
    const existingIds = new Set(custom.map((b) => b.id));
    const merged = [...custom, ...defaultBookings.filter((b) => !existingIds.has(b.id))];
    return merged;
  } catch (e) {
    console.error("Error reading bookings from localStorage:", e);
    return defaultBookings;
  }
}

export function saveBooking(newBooking) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const updated = [newBooking, ...existing.filter((b) => b.id !== newBooking.id)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Error saving booking to localStorage:", e);
    return [newBooking];
  }
}
