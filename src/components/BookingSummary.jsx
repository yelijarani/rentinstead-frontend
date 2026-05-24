import { MapPin, Star, Calendar } from 'lucide-react';

function BookingSummary({ listing, pickupDate, returnDate, numDays }) {
  const rentalCost = (listing?.pricePerDay || 0) * numDays;
  const serviceFee = Math.round(rentalCost * 0.1);
  const securityDeposit = Math.round(rentalCost * 0.15);
  const total = rentalCost + serviceFee + securityDeposit;

  const formatDate = (date) => {
    if (!date) return '--';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-white to-slate-50 shadow-lg border border-slate-200/50 p-8 space-y-6">
      {/* Listing Image */}
      {listing?.images?.[0] && (
        <div className="rounded-2xl overflow-hidden h-48 sm:h-64">
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      {/* Listing Info */}
      <div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">{listing?.title}</h3>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="h-4 w-4 text-slate-500" />
            {listing?.location}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-900">{listing?.rating}</span>
            <span className="text-slate-500">({listing?.reviews})</span>
          </div>
        </div>
      </div>

      {/* Date Selection */}
      <div className="border-t border-slate-200/50 pt-6">
        <h4 className="text-sm font-bold text-slate-900 mb-4">Booking Dates</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-100/50 p-4">
            <p className="text-xs font-semibold text-slate-600 mb-1">Pickup Date</p>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-600" />
              <p className="font-semibold text-slate-900">{formatDate(pickupDate)}</p>
            </div>
          </div>
          <div className="rounded-xl bg-slate-100/50 p-4">
            <p className="text-xs font-semibold text-slate-600 mb-1">Return Date</p>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-600" />
              <p className="font-semibold text-slate-900">{formatDate(returnDate)}</p>
            </div>
          </div>
        </div>
        <p className="text-sm text-slate-600 mt-3">
          <span className="font-semibold">{numDays}</span> day{numDays !== 1 ? 's' : ''} rental
        </p>
      </div>

      {/* Pricing Breakdown */}
      <div className="border-t border-slate-200/50 pt-6">
        <h4 className="text-sm font-bold text-slate-900 mb-4">Price Breakdown</h4>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">
              ₹{listing?.pricePerDay} × {numDays} day{numDays !== 1 ? 's' : ''}
            </span>
            <span className="font-semibold text-slate-900">₹{rentalCost}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Service fee (10%)</span>
            <span className="font-semibold text-slate-900">₹{serviceFee}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Security deposit (15%)</span>
            <span className="font-semibold text-slate-900">₹{securityDeposit}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200/50 pt-3 text-base">
            <span className="font-bold text-slate-900">Total to pay</span>
            <span className="font-bold text-emerald-600 text-lg">₹{total}</span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="rounded-2xl bg-blue-50 border border-blue-200/50 p-4">
        <p className="text-xs text-blue-700">
          ℹ️ You'll see the full payment breakdown before confirming your booking. Security deposit is refundable.
        </p>
      </div>
    </div>
  );
}

export default BookingSummary;
