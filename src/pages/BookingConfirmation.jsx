import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Check, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import BookingSummary from '../components/BookingSummary';
import PaymentStep from '../components/PaymentStep';

function BookingConfirmation() {
  const { listingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { user } = useAuth();
  const { productById, productsLoading } = useStore();

  const product = useMemo(() => productById(listingId), [listingId, productById]);
  const listing = useMemo(() => {
    if (!product) return null;

    return {
      id: product.id,
      title: product.title,
      category: product.category,
      location: product.location,
      pricePerDay: Number(product.pricePerDay || 0),
      images: product.images || (product.imageUrl ? [product.imageUrl] : []),
      rating: Number(product.rating || 0),
      reviews: Number(product.reviews || 0),
      availability: Boolean(product.availability),
      description: product.description,
    };
  }, [product]);

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: '',
    message: '',
  });
  const [bookingData, setBookingData] = useState({
    listingId,
    title: listing?.title || '',
    category: listing?.category || '',
    pickupDate: location.state?.pickupDate || '',
    returnDate: location.state?.returnDate || '',
    numDays: location.state?.numDays || 1,
    fullName: user?.name || '',
    phone: '',
    message: '',
    email: user?.email || '',
  });

  useEffect(() => {
    if (user?.name && !formData.fullName) {
      setFormData((prev) => ({ ...prev, fullName: user.name }));
    }
    if (user?.email && !bookingData.email) {
      setBookingData((prev) => ({ ...prev, email: user.email }));
    }
  }, [user, formData.fullName, bookingData.email]);

  useEffect(() => {
    const savedBooking = localStorage.getItem('bookingFormData');
    if (savedBooking) {
      try {
        const saved = JSON.parse(savedBooking);
        if (saved.formData) {
          setFormData(saved.formData);
        }
        if (saved.bookingData) {
          setBookingData((prev) => ({ ...prev, ...saved.bookingData }));
        }
        if (typeof saved.currentStep === 'number') {
          setCurrentStep(saved.currentStep);
        }
      } catch (error) {
        console.error('Error loading saved booking:', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      'bookingFormData',
      JSON.stringify({
        formData,
        currentStep,
        bookingData,
      })
    );
  }, [formData, currentStep, bookingData]);

  const numDays = Number(bookingData.numDays || 1);
  const rentalCost = (listing?.pricePerDay || 0) * numDays;
  const serviceFee = Math.round(rentalCost * 0.1);
  const securityDeposit = Math.round(rentalCost * 0.15);
  const total = rentalCost + serviceFee + securityDeposit;

  useEffect(() => {
    setBookingData((prev) => ({
      ...prev,
      title: listing?.title || prev.title,
      category: listing?.category || prev.category,
      pricing: {
        rentalCost,
        serviceFee,
        securityDeposit,
        total,
      },
    }));
  }, [listing?.title, listing?.category, rentalCost, serviceFee, securityDeposit, total]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setBookingData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateStep1 = () => {
    if (!formData.fullName.trim()) {
      addToast('Please enter your full name', 'error');
      return false;
    }
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, '').length < 10) {
      addToast('Please enter a valid phone number', 'error');
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    if (currentStep === 1 && !validateStep1()) return;
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setCurrentStep(Math.max(1, currentStep - 1));
  };

  const handlePaymentSuccess = () => {
    setCurrentStep(3);
    addToast('Booking confirmed! Check your email for details.', 'success');
  };

  const handlePaymentError = () => {
    addToast('Payment failed. Please try again.', 'error');
  };

  const handleGoToBookings = () => {
    localStorage.removeItem('bookingFormData');
    navigate('/my-bookings/pending');
  };

  const steps = [
    { num: 1, label: 'Details', completed: currentStep > 1 },
    { num: 2, label: 'Payment', completed: currentStep > 2 },
    { num: 3, label: 'Confirm', completed: false },
  ];

  if (productsLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-24 animate-pulse rounded-[2rem] bg-white/70" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 h-80 animate-pulse rounded-[2rem] bg-white/70" />
          <div className="h-[32rem] animate-pulse rounded-[2rem] bg-white/70" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="rounded-3xl bg-white p-8 shadow-lg border border-slate-200">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 mx-auto text-red-500 mb-3" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Listing Not Found</h2>
          <p className="text-slate-600 mb-6">The listing you're trying to book doesn't exist.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-full transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 px-8 py-12 text-white shadow-xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-6"
        >
          <ChevronLeft className="h-5 w-5" />
          Back
        </button>
        <h1 className="text-4xl sm:text-5xl font-bold mb-3">Confirm your booking</h1>
        <p className="text-lg text-white/80">Review details before you pay</p>
      </div>

      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <div key={step.num} className="flex items-center flex-1">
              <div
                className={`flex items-center justify-center h-12 w-12 rounded-full font-bold transition-all ${
                  currentStep >= step.num
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {currentStep > step.num ? <Check className="h-6 w-6" /> : step.num}
              </div>

              <div className="ml-3 flex-1">
                <p
                  className={`text-sm font-semibold ${
                    currentStep >= step.num ? 'text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {step.label}
                </p>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-2 rounded-full transition-colors ${
                    currentStep > step.num ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mx-auto max-w-6xl px-4">
        <div className="lg:col-span-2">
          {currentStep === 1 && (
            <div className="rounded-3xl bg-white shadow-lg border border-slate-200/50 p-8 space-y-6">
              <h2 className="text-2xl font-bold text-slate-900">Your Details</h2>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleFormChange}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData((prev) => ({ ...prev, phone: value }));
                    setBookingData((prev) => ({ ...prev, phone: value }));
                  }}
                  placeholder="10-digit phone number"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Used for booking confirmation</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Message to Owner</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleFormChange}
                  placeholder="Any special requests or questions?"
                  rows="4"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-slate-500 mt-1">Optional - helps the owner prepare better</p>
              </div>

              <div className="flex gap-4 pt-6 border-t border-slate-200">
                <button
                  onClick={handleBack}
                  disabled
                  className="flex-1 py-3 border-2 border-slate-300 text-slate-900 font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Back
                </button>
                <button
                  onClick={handleContinue}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="rounded-3xl bg-white shadow-lg border border-slate-200/50 p-8 space-y-6">
              <h2 className="text-2xl font-bold text-slate-900">Payment Details</h2>
              <PaymentStep
                booking={bookingData}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
                loading={loading}
              />

              <div className="flex gap-4 pt-6 border-t border-slate-200">
                <button
                  onClick={handleBack}
                  className="flex-1 py-3 border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-bold rounded-xl transition-all"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-white shadow-lg border border-emerald-200 p-8 space-y-6">
              <div className="text-center mb-8">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 mb-4">
                  <Check className="h-8 w-8 text-emerald-600" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Booking Confirmed!</h2>
                <p className="text-lg text-slate-600">A confirmation email has been sent to your registered email address.</p>
              </div>

              <div className="bg-white rounded-2xl p-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Booking ID:</span>
                  <span className="font-semibold text-slate-900">#BK{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Guest:</span>
                  <span className="font-semibold text-slate-900">{formData.fullName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Total Amount:</span>
                  <span className="font-semibold text-slate-900">₹{total}</span>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                <h3 className="font-bold text-blue-900 mb-3">What's Next?</h3>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li>✓ Check your email for booking confirmation and details</li>
                  <li>✓ Owner will review your request</li>
                  <li>✓ You'll receive a notification once your booking is confirmed</li>
                  <li>✓ Add to calendar: {bookingData.pickupDate}</li>
                </ul>
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 py-3 border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-bold rounded-xl transition-all"
                >
                  Continue Shopping
                </button>
                <button
                  onClick={handleGoToBookings}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl"
                >
                  View My Bookings
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <BookingSummary
              listing={listing}
              pickupDate={bookingData.pickupDate}
              returnDate={bookingData.returnDate}
              numDays={numDays}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmation;
