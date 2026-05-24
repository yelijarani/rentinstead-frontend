import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CountdownTimer from './CountdownTimer';
import StatusBadge from './StatusBadge';

function BookingStatusModal({ open, onClose, booking, onExpire }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !open || !booking) return null;

  const property = booking.property || {};
  const status = String(booking.status || '').toLowerCase();
  const isConfirmed = status === 'confirmed';
  const isPending = status === 'pending';
  const isDeclined = status === 'rejected' || status === 'declined';
  const isExpired = status === 'expired';

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  const Timeline = () => {
    const steps = [
      {
        label: 'Request Submitted',
        date: new Date(booking.createdAt),
        icon: '📝',
        completed: true,
      },
      {
        label: 'Awaiting Approval',
        date: null,
        icon: '⏱️',
        completed: false,
        active: isPending,
      },
      {
        label: isConfirmed ? 'Approved' : isDeclined ? 'Declined' : 'Response',
        date: booking.updatedAt ? new Date(booking.updatedAt) : null,
        icon: isConfirmed ? '✓' : isDeclined ? '✕' : '⏸',
        completed: isConfirmed || isDeclined || isExpired,
      },
    ];

    return (
      <div className="space-y-4">
        {steps.map((step, idx) => (
          <motion.div
            key={idx}
            variants={itemVariants}
            className="flex items-start gap-4"
          >
            <div className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: idx * 0.1, type: 'spring' }}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold ${
                  step.completed || step.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {step.icon}
              </motion.div>
              {idx < steps.length - 1 && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 40 }}
                  transition={{ delay: idx * 0.1 + 0.2 }}
                  className={`w-1 ${step.completed ? 'bg-emerald-200' : 'bg-slate-200'}`}
                />
              )}
            </div>
            <div className="pt-1">
              <p className="text-sm font-semibold text-slate-900">{step.label}</p>
              {step.date && (
                <p className="text-xs text-slate-500 mt-1">
                  {step.date.toLocaleString()}
                </p>
              )}
              {step.active && (
                <motion.p
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-xs text-amber-600 font-semibold mt-1"
                >
                  In progress...
                </motion.p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleBackdropClick}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-all duration-300"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >
            <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300">
              <img
                src={property.imageUrl || 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'}
                alt={property.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-4 right-4 flex items-center gap-2"
              >
                <StatusBadge status={booking.status} />
              </motion.div>

              <button
                onClick={onClose}
                className="absolute top-4 left-4 rounded-full bg-white/90 p-2 text-slate-700 hover:bg-white shadow-lg transition"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-4 left-4 right-4 text-white"
              >
                <h2 className="text-3xl font-bold">{property.title || 'Rental Property'}</h2>
                <p className="text-sm text-white/80 mt-1">{property.address}</p>
              </motion.div>
            </div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-8 px-6 py-8 sm:px-8"
            >
              <motion.div variants={itemVariants} className="text-center">
                {isConfirmed && (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.6 }}
                    className="flex justify-center mb-3"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                      <span className="text-3xl">✓</span>
                    </div>
                  </motion.div>
                )}
                {isPending && (
                  <div className="flex justify-center mb-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        className="text-3xl"
                      >
                        ⏱️
                      </motion.span>
                    </div>
                  </div>
                )}
                {isDeclined && (
                  <div className="flex justify-center mb-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
                      <span className="text-3xl">✕</span>
                    </div>
                  </div>
                )}
                {isExpired && (
                  <div className="flex justify-center mb-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-200">
                      <span className="text-3xl">⏸</span>
                    </div>
                  </div>
                )}

                <h3 className="text-2xl font-bold text-slate-900">
                  {isConfirmed && 'Booking Confirmed!'}
                  {isPending && 'Awaiting Owner Approval'}
                  {isDeclined && 'Request Declined'}
                  {isExpired && 'Request Expired'}
                </h3>
                <p className="mt-2 text-slate-600">
                  {isConfirmed && 'Your booking has been confirmed. Check your email for details.'}
                  {isPending && 'The owner is reviewing your booking request.'}
                  {isDeclined && 'The owner declined your booking request.'}
                  {isExpired && 'Your booking request expired without a response.'}
                </p>
              </motion.div>

              {isPending && booking.expiresAt && (
                <motion.div variants={itemVariants}>
                  <CountdownTimer expiresAt={booking.expiresAt} onExpire={onExpire} />
                </motion.div>
              )}

              <motion.div
                variants={itemVariants}
                className="rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-6"
              >
                <h4 className="font-semibold text-slate-900 mb-6">Request Timeline</h4>
                <Timeline />
              </motion.div>

              <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                  <p className="text-sm font-semibold text-slate-700">Check-in</p>
                  <p className="mt-2 text-lg font-bold text-slate-900">
                    {new Date(booking.checkIn).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(booking.checkIn).toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                  <p className="text-sm font-semibold text-slate-700">Check-out</p>
                  <p className="mt-2 text-lg font-bold text-slate-900">
                    {new Date(booking.checkOut).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(booking.checkOut).toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                  <p className="text-sm font-semibold text-slate-700">Guests</p>
                  <p className="mt-2 text-lg font-bold text-slate-900">{booking.guests}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {booking.guests === 1 ? 'guest' : 'guests'}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 border border-slate-200">
                  <p className="text-sm font-semibold text-slate-700">Monthly Rate</p>
                  <p className="mt-2 text-lg font-bold text-slate-900">
                    ${property.rent || 'N/A'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">per month</p>
                </div>
              </motion.div>

              {(property.bedrooms || property.bathrooms) && (
                <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-3">
                  {property.bedrooms && (
                    <div className="rounded-2xl bg-blue-50 p-4 text-center border border-blue-200">
                      <p className="text-2xl font-bold text-blue-600">{property.bedrooms}</p>
                      <p className="text-xs text-blue-700 mt-1">Bedroom(s)</p>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="rounded-2xl bg-purple-50 p-4 text-center border border-purple-200">
                      <p className="text-2xl font-bold text-purple-600">{property.bathrooms}</p>
                      <p className="text-xs text-purple-700 mt-1">Bathroom(s)</p>
                    </div>
                  )}
                  <div className="rounded-2xl bg-orange-50 p-4 text-center border border-orange-200">
                    <p className="text-2xl font-bold text-orange-600">
                      {Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24))}
                    </p>
                    <p className="text-xs text-orange-700 mt-1">Night(s)</p>
                  </div>
                </motion.div>
              )}

              <motion.div variants={itemVariants} className="flex gap-3 pt-4">
                {isDeclined && (
                  <>
                    <button
                      onClick={onClose}
                      className="flex-1 rounded-full bg-slate-100 px-6 py-3 font-semibold text-slate-900 shadow-sm hover:bg-slate-200 transition"
                    >
                      Close
                    </button>
                    <button
                      onClick={onClose}
                      className="flex-1 rounded-full bg-cyan-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-cyan-700 transition"
                    >
                      Browse Other Properties
                    </button>
                  </>
                )}
                {(isConfirmed || isExpired) && (
                  <button
                    onClick={onClose}
                    className="w-full rounded-full bg-slate-900 px-6 py-3 font-semibold text-white shadow-sm hover:bg-slate-800 transition"
                  >
                    Close
                  </button>
                )}
                {isPending && (
                  <button
                    onClick={onClose}
                    className="w-full rounded-full bg-slate-100 px-6 py-3 font-semibold text-slate-900 shadow-sm hover:bg-slate-200 transition"
                  >
                    Close
                  </button>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default BookingStatusModal;
