import React from 'react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getIncomingRequests, acceptBooking, rejectBooking } from '../services/bookingService';
import { setTrustedStatus } from '../services/userService';
import { initSocket } from '../services/socketService';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import BookingStatusModal from '../components/BookingStatusModal';
import { Link, useNavigate } from 'react-router-dom';

function BookingRequests() {
  const { token, user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getIncomingRequests(token);
      setRequests(data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/login', { replace: true });
        setError('Unauthorized. Please login again.');
      } else {
        setError(err.response?.data?.message || err.message || 'Unable to load booking requests.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetchRequests();
  }, [token]);

  useEffect(() => {
    if (!token || !user) return;
    const socket = initSocket(user._id);

    const handleNewBookingRequest = (payload) => {
      const newStatus = payload.status || 'Pending';
      addToast('New booking request received', 'info');
      fetchRequests();
    };

    const handleBookingUpdated = (payload) => {
      if (!payload) return;
      const status = String(payload.status || '').toLowerCase();
      addToast(`Booking ${status}`, status === 'confirmed' ? 'success' : 'error');
      fetchRequests();
    };

    socket.on('newBookingRequest', handleNewBookingRequest);
    socket.on('bookingUpdated', handleBookingUpdated);

    return () => {
      socket.off('newBookingRequest', handleNewBookingRequest);
      socket.off('bookingUpdated', handleBookingUpdated);
    };
  }, [token, user]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const openDetails = (request) => {
    setSelectedRequest(request);
    setDetailsOpen(true);
  };

  const closeDetails = () => {
    setDetailsOpen(false);
    setSelectedRequest(null);
  };

  const handleResponse = async (requestId, action) => {
    setProcessing(requestId);
    try {
      const response = action === 'accept'
        ? await acceptBooking(requestId, token)
        : await rejectBooking(requestId, token);

      addToast(
        `Booking ${action === 'accept' ? 'accepted' : 'rejected'}.`, 
        action === 'accept' ? 'success' : 'error'
      );

      setRequests((prev) => prev.filter((item) => item._id !== requestId));
      return response;
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Unable to update request.';
      addToast(errorMsg, 'error');
      setError(errorMsg);
    } finally {
      setProcessing(null);
    }
  };

  const handleTrust = async (userId, currentTrusted) => {
    setProcessing(userId);
    try {
      await setTrustedStatus(userId, !currentTrusted, token);
      addToast(`Renter is now ${currentTrusted ? 'untrusted' : 'trusted'}.`, 'success');
      await fetchRequests();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Unable to update trusted status.';
      addToast(errorMsg, 'error');
      setError(errorMsg);
    } finally {
      setProcessing(null);
    }
  };

  const formatCountdown = (expiresAt) => {
    if (!expiresAt) return 'No expiry';
    const ms = new Date(expiresAt).getTime() - currentTime;
    if (ms <= 0) return 'Expired';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  };

  const messageRenter = (request) => {
    const email = request.user?.email || request.email;
    if (!email) {
      addToast('Renter email unavailable.', 'warning');
      return;
    }
    const subject = encodeURIComponent(`Booking request for ${request.property?.title || 'your property'}`);
    const body = encodeURIComponent(`Hi ${request.user?.name || request.fullName || 'there'},%0D%0A%0D%0AI wanted to follow up on your booking request.%0D%0A%0D%0AThanks!`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-8 shadow-xl backdrop-blur-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Booking Requests</h1>
        <p className="mt-2 text-slate-600">Manage incoming booking requests from renters and respond within 24 hours.</p>
      </div>

      {error && <div className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">{error}</div>}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="animate-pulse rounded-3xl bg-white p-8 shadow-sm" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-3xl bg-slate-50 p-10 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">No pending requests</h2>
          <p className="mt-3 text-slate-600">There are no booking requests for your properties right now.</p>
          <Link to="/dashboard" className="mt-6 inline-flex rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-cyan-700">
            Back to Dashboard
          </Link>
        </div>
      ) : (
        <div>
          <div className="grid gap-6 xl:grid-cols-2">
            {requests.map((request) => {
              const property = request.property || {};
              const renter = request.user || {};
              const expiresAt = request.expiresAt ? new Date(request.expiresAt).toLocaleString() : 'N/A';
              return (
                <div key={request._id} className="overflow-hidden rounded-3xl bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-2xl">
                <div className="relative h-52 overflow-hidden bg-slate-200">
                  <img src={property.imageUrl || 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'} alt={property.title || 'Property image'} className="h-full w-full object-cover" />
                  <div className="absolute right-4 top-4">
                    <StatusBadge status={request.status} />
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{property.title || 'Property'}</h2>
                      <p className="mt-2 text-sm text-slate-500">{property.address}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Link to={`/properties/${property._id}`} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
                        View Property
                      </Link>
                      <button
                        type="button"
                        onClick={() => openDetails(request)}
                        className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
                      >
                        View Details
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                      <div className="text-slate-500">Requester</div>
                      <div className="mt-1 font-semibold text-slate-900">{renter.name || request.fullName}</div>
                      <div className="mt-1 text-slate-500">{renter.email || request.email}</div>
                      <div className="mt-1 text-slate-500">{renter.phone || request.phoneNumber}</div>
                      <div className="mt-3 rounded-2xl bg-slate-100 px-3 py-2 text-xs uppercase tracking-[0.08em] text-slate-600">
                        {renter.trusted ? 'Trusted renter' : 'New renter'}
                      </div>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                      <div className="text-slate-500">Booking dates</div>
                      <div className="mt-2 font-semibold text-slate-900">{new Date(request.checkIn).toLocaleDateString()} → {new Date(request.checkOut).toLocaleDateString()}</div>
                      <div className="mt-3 text-slate-500">Guests</div>
                      <div className="mt-1 font-semibold text-slate-900">{request.guests}</div>
                    </div>
                  </div>

                  <div className="mt-6 rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                    <div className="text-slate-500">Expires in</div>
                    <div className="mt-1 font-semibold text-slate-900">{formatCountdown(request.expiresAt)}</div>
                  </div>

                  <div className="mt-6 rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                    <div className="text-slate-500">Approval timeline</div>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="flex flex-col items-center gap-2 text-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700">1</div>
                        <span className="text-xs text-slate-500">Requested</span>
                      </div>
                      <div className="h-0.5 flex-1 bg-slate-200" />
                      <div className="flex flex-col items-center gap-2 text-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">2</div>
                        <span className="text-xs text-slate-500">Pending</span>
                      </div>
                      <div className="h-0.5 flex-1 bg-slate-200" />
                      <div className="flex flex-col items-center gap-2 text-center">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${request.status?.toLowerCase() === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : request.status?.toLowerCase() === 'rejected' || request.status?.toLowerCase() === 'declined' || request.status?.toLowerCase() === 'expired' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>{request.status?.toLowerCase() === 'confirmed' ? '✓' : request.status?.toLowerCase() === 'rejected' || request.status?.toLowerCase() === 'declined' ? '✕' : request.status?.toLowerCase() === 'expired' ? '⌛' : '3'}</div>
                        <span className="text-xs text-slate-500">Response</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      onClick={() => handleTrust(request.user._id, renter.trusted)}
                      disabled={processing === request.user._id}
                      className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {processing === request.user._id ? 'Updating...' : renter.trusted ? 'Trusted' : 'Mark Trusted'}
                    </button>
                    <button
                      onClick={() => handleResponse(request._id, 'accept')}
                      disabled={processing === request._id}
                      className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {processing === request._id ? 'Accepting...' : 'Accept'}
                    </button>
                    <button
                      onClick={() => handleResponse(request._id, 'reject')}
                      disabled={processing === request._id}
                      className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {processing === request._id ? 'Rejecting...' : 'Reject'}
                    </button>
                    <button
                      type="button"
                      onClick={() => messageRenter(request)}
                      className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-200"
                    >
                      Message Renter
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
          <BookingStatusModal open={detailsOpen} onClose={closeDetails} booking={selectedRequest} />
        </div>
      )}
    </div>
  );
}

export default BookingRequests;
