import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import LoadingSpinner from '../components/LoadingSpinner';

const initialFormState = {
  fullName: '',
  email: '',
  phoneNumber: '',
  checkIn: '',
  checkOut: '',
  guests: 1,
  message: '',
};

function BookProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { productById, addBooking, removeFromCart, isInCart } = useStore();

  const [product, setProduct] = useState(null);
  const [form, setForm] = useState(initialFormState);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const item = productById(id);
    setProduct(item || null);
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: user.name || prev.fullName,
        email: user.email || prev.email,
      }));
    }
    setLoading(false);
  }, [id, productById, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage(null);
    setSuccess(null);

    if (!form.checkIn || !form.checkOut) {
      setMessage('Both check-in and check-out dates are required.');
      return;
    }
    if (Number(form.guests) <= 0) {
      setMessage('Total guests must be greater than 0.');
      return;
    }
    if (!product) {
      setMessage('Unable to complete booking because the product is missing.');
      return;
    }

    setSubmitting(true);

    try {
      const nextBooking = addBooking({
        productId: product.id,
        ...form,
        totalPrice: (product.pricePerDay || 0) * Number(form.guests),
      });

      if (!nextBooking) {
        throw new Error('Could not save booking.');
      }

      if (isInCart(product.id)) {
        removeFromCart(product.id);
      }

      setSuccess('Booking confirmed! Redirecting to your bookings...');
      setTimeout(() => navigate('/bookings'), 1500);
    } catch (err) {
      setMessage(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-[2rem] bg-white/90 p-10 shadow-xl">
        <LoadingSpinner />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-[2rem] bg-white p-8 shadow-xl text-red-600">
        Product not available.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-[2rem] bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-semibold text-slate-900">Book {product.title}</h1>
        <p className="mt-2 text-slate-600">Reserve this rental with a simple booking form and view your confirmation instantly.</p>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] bg-white p-8 shadow-xl">
          <img
            src={product.image || product.imageUrl}
            alt={product.title}
            className="h-96 w-full rounded-[2rem] object-cover"
          />
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-cyan-500">Booking details</p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-900">{product.title}</h2>
              </div>
              <div className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white">₹{product.pricePerDay}/day</div>
            </div>
            <p className="text-slate-600">{product.description}</p>
            <div className="grid gap-4 sm:grid-cols-3 text-sm text-slate-700">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-slate-500">Location</p>
                <p className="mt-2 font-semibold text-slate-900">{product.location}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-slate-500">Category</p>
                <p className="mt-2 font-semibold text-slate-900">{product.category}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-slate-500">Rating</p>
                <p className="mt-2 font-semibold text-slate-900">{product.rating ?? 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-[2rem] bg-slate-950/95 p-8 shadow-xl text-white">
          <div className="rounded-[2rem] bg-cyan-600/10 p-6">
            <h2 className="text-2xl font-semibold text-white">Confirm your booking</h2>
            <p className="mt-2 text-slate-200">Enter your details to complete the reservation.</p>
          </div>

          {message && <div className="rounded-3xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>}
          {success && <div className="rounded-3xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-200">
              <span>Full Name</span>
              <input
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </label>
            <label className="block text-sm text-slate-200">
              <span>Email</span>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </label>
          </div>

          <label className="block text-sm text-slate-200">
            <span>Phone Number</span>
            <input
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              required
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-200">
              <span>Check-In Date</span>
              <input
                name="checkIn"
                type="date"
                value={form.checkIn}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </label>
            <label className="block text-sm text-slate-200">
              <span>Check-Out Date</span>
              <input
                name="checkOut"
                type="date"
                value={form.checkOut}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </label>
          </div>

          <label className="block text-sm text-slate-200">
            <span>Guests</span>
            <input
              name="guests"
              type="number"
              min="1"
              value={form.guests}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              required
            />
          </label>

          <label className="block text-sm text-slate-200">
            <span>Message</span>
            <textarea
              name="message"
              rows="4"
              value={form.message}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center rounded-3xl bg-emerald-500 px-6 py-4 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            {submitting ? 'Confirming...' : 'Confirm booking'}
          </button>

          <div className="rounded-3xl bg-slate-900 p-4 text-sm text-slate-300">
            <p>
              Estimated total: <strong>₹{(product.pricePerDay || 0) * Number(form.guests)}</strong>
            </p>
          </div>

          <Link to={`/product/${product.id}`} className="block text-center text-sm text-cyan-300 hover:underline">
            Back to listing details
          </Link>
        </form>
      </div>
    </div>
  );
}

export default BookProduct;
