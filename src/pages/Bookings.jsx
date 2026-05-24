import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import MapPreview from '../components/MapPreview';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

const defaultReviewDraft = { rating: 5, comment: '', location: '' };

function Bookings() {
  const { bookings, submitReview, getReviewForBooking } = useStore();
  const { addToast } = useToast();
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [reviewSubmitting, setReviewSubmitting] = useState({});

  const confirmedBookings = useMemo(() => bookings.filter((booking) => booking.status === 'Confirmed'), [bookings]);

  const handleReviewDraftChange = (bookingId, field, value) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [bookingId]: {
        ...(prev[bookingId] || defaultReviewDraft),
        [field]: value,
      },
    }));
  };

  const handleSubmitReview = (event, booking) => {
    event.preventDefault();

    const draft = reviewDrafts[booking.id] || defaultReviewDraft;
    const rating = Number(draft.rating);
    const comment = draft.comment?.trim() || '';
    const location = (draft.location || booking.location || '').trim();

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      addToast('Please choose a rating between 1 and 5 stars.', 'error');
      return;
    }

    if (!comment) {
      addToast('Please add a short review comment before submitting.', 'error');
      return;
    }

    if (!location) {
      addToast('Please enter a location for your review.', 'error');
      return;
    }

    setReviewSubmitting((prev) => ({ ...prev, [booking.id]: true }));

    try {
      submitReview({
        bookingId: booking.id,
        productId: booking.productId,
        productTitle: booking.productTitle,
        rating,
        comment,
        customerName: booking.name,
        customerEmail: booking.email,
        location,
      });

      setReviewDrafts((prev) => ({
        ...prev,
        [booking.id]: defaultReviewDraft,
      }));

      addToast('Review saved. Thank you for sharing your experience!', 'success');
    } finally {
      setReviewSubmitting((prev) => ({ ...prev, [booking.id]: false }));
    }
  };

  const renderStars = (rating, interactive = false, bookingId = null) => {
    const currentRating = Number(rating || 0);

    return [1, 2, 3, 4, 5].map((value) => {
      const filled = value <= currentRating;
      const buttonClass = interactive
        ? 'rounded-full p-1 transition hover:scale-110'
        : 'pointer-events-none';

      return (
        <button
          key={value}
          type={interactive ? 'button' : 'button'}
          onClick={() => interactive && bookingId && handleReviewDraftChange(bookingId, 'rating', value)}
          className={buttonClass}
          aria-label={`Rate ${value} star${value === 1 ? '' : 's'}`}
        >
          <Star className={`h-5 w-5 ${filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
        </button>
      );
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-[2rem] bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-semibold text-slate-900">Your Bookings</h1>
        <p className="mt-2 text-slate-600">Track completed purchases and leave a review for the products you rented.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <p className="text-xl font-semibold text-slate-900">No bookings yet</p>
          <p className="mt-2 text-slate-600">Browse rentals and book one of your favorites to see it here.</p>
          <Link
            to="/properties"
            className="mt-6 inline-flex rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Browse rentals
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const existingReview = getReviewForBooking(booking.id);
            const canReview = booking.status === 'Confirmed' && !existingReview;

            return (
              <div key={booking.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="grid gap-6 lg:grid-cols-[180px_1fr]">
                  <img src={booking.image} alt={booking.productTitle} className="h-48 w-full rounded-[1.5rem] object-cover" />
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-sm uppercase tracking-[0.35em] text-emerald-500">{booking.location}</p>
                        <h2 className="mt-2 text-2xl font-semibold text-slate-900">{booking.productTitle}</h2>
                      </div>
                      <div className="rounded-3xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-900">{booking.status}</div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 text-sm text-slate-600">
                      <div>
                        <p className="text-slate-500">Check-in</p>
                        <p className="mt-1 font-semibold text-slate-900">{new Date(booking.checkIn).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Check-out</p>
                        <p className="mt-1 font-semibold text-slate-900">{new Date(booking.checkOut).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Total paid</p>
                        <p className="mt-1 font-semibold text-slate-900">₹{booking.totalPrice}</p>
                      </div>
                    </div>

                    <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                      <p className="font-semibold text-slate-900">Guest</p>
                      <p>{booking.name}</p>
                      <p className="mt-2 text-slate-500">{booking.email}</p>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      {existingReview ? (
                        <div className="rounded-3xl bg-amber-50 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold text-slate-900">Review submitted</p>
                              <p className="text-sm text-slate-600">Thanks for sharing your experience.</p>
                            </div>
                            <div className="flex items-center gap-1">{renderStars(existingReview.rating)}</div>
                          </div>
                          {existingReview.location && (
                            <p className="mt-3 text-sm font-semibold text-slate-700">Location: {existingReview.location}</p>
                          )}
                          <p className="mt-3 text-sm leading-6 text-slate-700">{existingReview.comment}</p>
                        </div>
                      ) : canReview ? (
                        <form onSubmit={(event) => handleSubmitReview(event, booking)} className="rounded-3xl bg-slate-50 p-4 space-y-4">
                          <div>
                            <p className="font-semibold text-slate-900">Leave a review</p>
                            <p className="mt-1 text-sm text-slate-600">Share how your rental experience was so future customers can trust this product.</p>
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-700">Rating</p>
                            <div className="mt-2 flex items-center gap-1">
                              {renderStars(reviewDrafts[booking.id]?.rating || 5, true, booking.id)}
                            </div>
                          </div>

                          <label className="block text-sm text-slate-700">
                            <span className="font-semibold">Location</span>
                            <input
                              type="text"
                              required
                              value={reviewDrafts[booking.id]?.location || booking.location || ''}
                              onChange={(event) => handleReviewDraftChange(booking.id, 'location', event.target.value)}
                              placeholder="Add your city or neighborhood"
                              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                            />
                          </label>

                          <MapPreview
                            location={reviewDrafts[booking.id]?.location || booking.location || ''}
                            title="Map preview"
                          />

                          <label className="block text-sm text-slate-700">
                            <span className="font-semibold">Your review</span>
                            <textarea
                              rows="4"
                              required
                              value={reviewDrafts[booking.id]?.comment || ''}
                              onChange={(event) => handleReviewDraftChange(booking.id, 'comment', event.target.value)}
                              placeholder="Tell others what worked well, the condition, and if you’d rent it again."
                              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                            />
                          </label>

                          <button
                            type="submit"
                            disabled={reviewSubmitting[booking.id]}
                            className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
                          >
                            {reviewSubmitting[booking.id] ? 'Saving review...' : 'Submit review'}
                          </button>
                        </form>
                      ) : (
                        <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
                          Reviews are available after your purchase is confirmed.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Bookings;
