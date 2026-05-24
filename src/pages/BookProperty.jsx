import React from 'react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createBooking } from '../services/bookingService';
import { API } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const initialForm = {
  fullName: '',
  email: '',
  phoneNumber: '',
  checkIn: '',
  checkOut: '',
  guests: 1,
  message: '',
};

function BookProperty() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [property, setProperty] = useState(null);
  const [form, setForm] = useState({ ...initialForm });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const { data } = await API.get(`/properties/${id}`);
        setProperty(data);
        setForm((prev) => ({
          ...prev,
          fullName: user?.name || '',
          email: user?.email || '',
        }));
      } catch (err) {
        setMessage(err.response?.data?.message || err.message || 'Property not found');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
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

    setSubmitting(true);
    try {
      await createBooking(
        {
          propertyId: id,
          ...form,
        },
        token
      );
      setSuccess('Booking confirmed! Redirecting to My Bookings...');
      setForm({ ...initialForm, fullName: user?.name || '', email: user?.email || '' });
      setTimeout(() => navigate('/my-bookings'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || 'Booking failed.');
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

  if (!property) {
    return <div className="rounded-[2rem] bg-white p-8 shadow-xl text-red-600">Property not available.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white/80 p-8 shadow-xl backdrop-blur-sm">
        <Link to={`/properties/${id}`} className="text-sm text-cyan-600 hover:underline">
          &larr; Back to property
        </Link>
        <div className="mt-6 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6 rounded-3xl bg-slate-50 p-6 shadow-sm">
            <img src={property.imageUrl || 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'} alt={property.title} className="h-80 w-full rounded-3xl object-cover" />
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-semibold text-slate-900">{property.title}</h1>
                  <p className="mt-2 text-slate-600">{property.address}</p>
                </div>
                <div className="rounded-3xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white">${property.rent}/mo</div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 text-sm text-slate-700">
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <div className="text-slate-500">Bedrooms</div>
                  <div className="mt-2 text-lg font-semibold">{property.bedrooms}</div>
                </div>
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <div className="text-slate-500">Bathrooms</div>
                  <div className="mt-2 text-lg font-semibold">{property.bathrooms}</div>
                </div>
                <div className="rounded-3xl bg-white p-4 shadow-sm">
                  <div className="text-slate-500">Guests</div>
                  <div className="mt-2 text-lg font-semibold">Up to 6</div>
                </div>
              </div>
              <p className="text-slate-600">{property.description}</p>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-xl">
            <div className="mb-6 rounded-3xl bg-cyan-50 p-5">
              <h2 className="text-2xl font-semibold text-slate-900">Book your stay</h2>
              <p className="mt-2 text-slate-600">Complete your reservation with a few details and secure it instantly.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {message && <div className="rounded-3xl bg-red-50 p-4 text-sm text-red-700">{message}</div>}
              {success && <div className="rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700">{success}</div>}

              {[
                { name: 'fullName', label: 'Full Name', type: 'text' },
                { name: 'email', label: 'Email', type: 'email' },
                { name: 'phoneNumber', label: 'Phone Number', type: 'tel' },
              ].map((field) => (
                <label key={field.name} className="block text-sm text-slate-700">
                  <span>{field.label}</span>
                  <input
                    name={field.name}
                    type={field.type}
                    value={form[field.name]}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                    required
                  />
                </label>
              ))}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-slate-700">
                  <span>Check-In Date</span>
                  <input
                    name="checkIn"
                    type="date"
                    value={form.checkIn}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3"
                    required
                  />
                </label>
                <label className="block text-sm text-slate-700">
                  <span>Check-Out Date</span>
                  <input
                    name="checkOut"
                    type="date"
                    value={form.checkOut}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3"
                    required
                  />
                </label>
              </div>

              <label className="block text-sm text-slate-700">
                <span>Total Guests</span>
                <input
                  name="guests"
                  type="number"
                  min="1"
                  value={form.guests}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3"
                  required
                />
              </label>

              <label className="block text-sm text-slate-700">
                <span>Special Message</span>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows="4"
                  className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookProperty;
