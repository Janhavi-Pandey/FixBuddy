import { useCallback, useEffect, useRef, useState } from "react";

function promptStorageKey(userId, bookingId) {
  return `fixbuddy_review_prompt_dismissed:${userId}:${bookingId}`;
}

function wasPromptDismissed(userId, bookingId) {
  try {
    return sessionStorage.getItem(promptStorageKey(userId, bookingId)) === "true";
  } catch (error) {
    console.warn("[CustomerReview] Could not read review prompt state:", error);
    return false;
  }
}

export default function useCustomerReviews(bookings, userId) {
  const [reviewStates, setReviewStates] = useState({});
  const [modalBookingId, setModalBookingId] = useState(null);
  const [, setDismissalVersion] = useState(0);
  const checkedBookings = useRef({ userId: null, ids: new Set() });
  const userIdKey = userId == null ? null : String(userId);

  const loadReview = useCallback(async (bookingId) => {
    if (!userIdKey) return;

    setReviewStates((current) => ({
      ...current,
      [bookingId]: { status: "loading", review: current[bookingId]?.review },
    }));

    try {
      const response = await fetch(
        `/api/reviews/booking/${encodeURIComponent(bookingId)}?customerId=${encodeURIComponent(userIdKey)}`
      );
      if (checkedBookings.current.userId !== userIdKey) return;

      if (response.status === 404) {
        setReviewStates((current) => ({
          ...current,
          [bookingId]: { status: "none" },
        }));
        return;
      }

      const data = await response.json();
      if (checkedBookings.current.userId !== userIdKey) return;
      if (!response.ok) {
        throw new Error(data.message || "Failed to check this review.");
      }

      setReviewStates((current) => ({
        ...current,
        [bookingId]: { status: "reviewed", review: data },
      }));
    } catch (error) {
      if (checkedBookings.current.userId !== userIdKey) return;
      console.error(`[CustomerReview] Error checking booking ${bookingId}:`, error);
      setReviewStates((current) => ({
        ...current,
        [bookingId]: { status: "error", error: "Could not check the review for this booking." },
      }));
    }
  }, [userIdKey]);

  useEffect(() => {
    if (checkedBookings.current.userId !== userIdKey) {
      checkedBookings.current = { userId: userIdKey, ids: new Set() };
      setReviewStates({});
      setModalBookingId(null);
    }

    if (!userIdKey) return;

    bookings
      .filter((booking) => booking.status === "completed")
      .forEach((booking) => {
        const id = String(booking.id);
        if (checkedBookings.current.ids.has(id)) return;
        checkedBookings.current.ids.add(id);
        loadReview(id);
      });
  }, [bookings, loadReview, userIdKey]);

  const openReview = useCallback((bookingId) => {
    const booking = bookings.find((item) => String(item.id) === String(bookingId));
    if (booking?.status === "completed" && reviewStates[booking.id]?.status === "none") {
      setModalBookingId(String(booking.id));
    }
  }, [bookings, reviewStates]);

  const selectedBooking = bookings.find((booking) =>
    String(booking.id) === modalBookingId && booking.status === "completed"
  );
  const promptedBooking = !modalBookingId && userIdKey
    ? bookings.find((booking) =>
      booking.status === "completed" &&
      reviewStates[booking.id]?.status === "none" &&
      !wasPromptDismissed(userIdKey, booking.id)
    )
    : null;
  const modalBooking = selectedBooking || promptedBooking;

  const closeReview = useCallback((deferPrompt = false) => {
    const activeBookingId = modalBooking?.id;
    if (deferPrompt && userIdKey && activeBookingId) {
      try {
        sessionStorage.setItem(promptStorageKey(userIdKey, activeBookingId), "true");
      } catch (error) {
        console.warn("[CustomerReview] Could not save review prompt state:", error);
      }
      setDismissalVersion((current) => current + 1);
    }
    setModalBookingId(null);
  }, [modalBooking, userIdKey]);

  const markReviewed = useCallback((bookingId, review) => {
    setModalBookingId(String(bookingId));
    setReviewStates((current) => ({
      ...current,
      [bookingId]: { status: "reviewed", review },
    }));
  }, []);

  const keepReviewOpen = useCallback((bookingId) => {
    setModalBookingId(String(bookingId));
  }, []);

  return {
    reviewStates,
    modalBooking,
    openReview,
    closeReview,
    loadReview,
    markReviewed,
    keepReviewOpen,
  };
}
