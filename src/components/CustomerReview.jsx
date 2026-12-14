import { useState } from "react";
import { CheckCircle2, Star, X } from "lucide-react";

export function ReviewStars({ rating, label }) {
  const value = Number(rating) || 0;
  return (
    <span className="customer-review-stars" aria-label={label || `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={16} fill={star <= value ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

export default function CustomerReviewModal({ booking, userId, review, onClose, onSubmitted, onConflict }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedReview, setSubmittedReview] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("Choose a rating from 1 to 5 stars.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          customerId: userId,
          rating,
          comment: comment.trim() || null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          onConflict?.();
          setError("This booking has already been reviewed. Refresh the review status to see it.");
        } else if (response.status === 400) {
          setError(data.message || "This booking cannot be reviewed yet. Select a rating and try again.");
        } else if (response.status === 403) {
          setError("You don't have permission to review this booking.");
        } else if (response.status === 404) {
          setError("This booking could not be found.");
        } else {
          setError(data.message || "We couldn't submit your review. Please try again.");
        }
        return;
      }

      setSubmittedReview(data);
      onSubmitted(data);
    } catch (submitError) {
      console.error("[CustomerReview] Error submitting review:", submitError);
      setError("We couldn't submit your review. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="customer-review-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !submitting) onClose(true);
    }}>
      <section
        className="customer-review-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-review-title"
      >
        <button
          type="button"
          className="customer-review-close"
          aria-label="Maybe later"
          onClick={() => onClose(true)}
          disabled={submitting}
        >
          <X size={19} />
        </button>

        {submittedReview || review ? (
          <div className="customer-review-success" role="status">
            <span className="customer-review-success-icon"><CheckCircle2 size={26} /></span>
            <h2 id="customer-review-title">Thanks for your review!</h2>
            <p>Your feedback helps others choose a trusted professional.</p>
            <ReviewStars rating={(submittedReview || review).rating} />
            {(submittedReview || review).comment && <blockquote>{(submittedReview || review).comment}</blockquote>}
            <button type="button" className="customer-review-submit" onClick={() => onClose(false)}>
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="customer-review-kicker">Service completed</p>
            <h2 id="customer-review-title">How was your service?</h2>
            <p className="customer-review-booking">
              {booking.serviceName}
              {booking.partnerName && booking.partnerName !== "Professional not assigned" && (
                <> with {booking.partnerName}</>
              )}
            </p>

            <form onSubmit={handleSubmit}>
              <fieldset className="customer-review-rating">
                <legend>Your rating</legend>
                <div className="customer-review-rating-buttons" onMouseLeave={() => setHoverRating(0)}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={(hoverRating || rating) >= value ? "selected" : ""}
                      aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                      aria-pressed={rating === value}
                      onMouseEnter={() => setHoverRating(value)}
                      onFocus={() => setHoverRating(value)}
                      onBlur={() => setHoverRating(0)}
                      onClick={() => {
                        setRating(value);
                        setError("");
                      }}
                    >
                      <Star size={34} fill={(hoverRating || rating) >= value ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="customer-review-comment">
                Your comment <span>(optional)</span>
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Tell us what went well..."
                />
              </label>

              {error && <p className="customer-review-error" role="alert">{error}</p>}
              <button type="submit" className="customer-review-submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit review"}
              </button>
              <button type="button" className="customer-review-later" onClick={() => onClose(true)} disabled={submitting}>
                Maybe later
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
