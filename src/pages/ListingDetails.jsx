import { useParams, useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { MapPin, Star, Heart, Check, Calendar, AlertCircle, Zap } from 'lucide-react';
import ImageGallery from '../components/ImageGallery';
import ImageModal from '../components/ImageModal';
import MapPreview from '../components/MapPreview';
import ShareButton from '../components/ShareButton';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { createBooking } from '../services/bookingService';

function ListingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { productById, productsLoading } = useStore();
  const { user, token } = useAuth();

  const product = useMemo(() => productById(id), [id, productById]);
  const listing = useMemo(() => {
    if (!product) return null;

    return {
      id: product.id,
      title: product.title,
      description: product.description,
      category: product.category,
      location: product.location,
      images: product.images || (product.imageUrl ? [product.imageUrl] : []),
      rating: Number(product.rating || 0),
      reviews: Number(product.reviews || 0),
      pricePerDay: Number(product.pricePerDay || 0),
      availability: Boolean(product.availability),
      features: Array.isArray(product.rawProperty?.features) ? product.rawProperty.features : [],
    };
  }, [product]);

  const [showModal, setShowModal] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [numDays, setNumDays] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  if (productsLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-24 animate-pulse rounded-[2rem] bg-white/70" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <div className="h-96 animate-pulse rounded-[2rem] bg-white/70" />
            <div className="h-64 animate-pulse rounded-[2rem] bg-white/70" />
          </div>
          <div className="h-[32rem] animate-pulse rounded-[2rem] bg-white/70" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="rounded-3xl bg-white p-8 shadow-lg border border-slate-200">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 mx-auto text-red-500 mb-3 animate-pulse" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Listing Not Found</h2>
          <p className="text-slate-600 mb-6">The listing you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-full transition-all shadow-lg hover:shadow-xl"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  const handleImageClick = (index) => {
    setModalIndex(index);
    setShowModal(true);
  };

  const handleViewAll = () => {
    setModalIndex(0);
    setShowModal(true);
  };

  const calculateTotal = () => {
    return (listing.pricePerDay || 0) * numDays;
  };

  const handleDateChange = () => {
    if (pickupDate && returnDate) {
      const pickup = new Date(pickupDate);
      const returnD = new Date(returnDate);
      const days = Math.max(1, Math.ceil((returnD - pickup) / (1000 * 60 * 60 * 24)));
      setNumDays(days);
    }
  };

  const handleInstantBook = async () => {
    if (!user) {
      toast.error('Please log in to book this property.');
      navigate('/login');
      return;
    }
    
    if (!pickupDate || !returnDate) {
      toast.error('Please select both Pickup and Return dates.');
      return;
    }
    
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    if (returnD <= pickup) {
      toast.error('Return date must be after pickup date.');
      return;
    }

    setSubmitting(true);
    
    const bookingData = {
      propertyId: listing.id,
      fullName: user.name,
      email: user.email,
      phoneNumber: user.phone || 'Not Provided',
      checkIn: pickupDate,
      checkOut: returnDate,
      guests: 1,
      message: 'Instant Booking',
    };

    try {
      await createBooking(bookingData, token);
      toast.success('Booking confirmed!');
      setTimeout(() => navigate('/my-bookings'), 1500);
    } catch (err) {
      toast.error(err.message || 'Failed to complete instant booking.');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-5xl font-bold text-slate-900 mb-3">{listing.title}</h1>
          <div className="flex items-center gap-6 text-sm text-slate-600 flex-wrap">
            <div className="flex items-center gap-1 bg-slate-100/50 px-4 py-2 rounded-full">
              <MapPin className="h-4 w-4 text-emerald-600" />
              {listing.location}
            </div>
            <div className="flex items-center gap-2 bg-slate-100/50 px-4 py-2 rounded-full">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-slate-900">{listing.rating}</span>
              </div>
              <span className="text-slate-500">({listing.reviews} reviews)</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setWishlisted(!wishlisted)}
            className="p-3 rounded-full bg-white border border-slate-200 hover:border-rose-300 transition-all shadow-md hover:shadow-lg hover:scale-105"
          >
            <Heart
              className={`h-5 w-5 transition-all ${wishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
            />
          </button>
          <ShareButton listingId={listing.id} listingTitle={listing.title} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded-3xl bg-white shadow-xl border border-slate-200/50 p-6 hover:shadow-2xl transition-all duration-300">
            <ImageGallery
              images={listing.images || []}
              onImageClick={handleImageClick}
              onViewAll={handleViewAll}
            />
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-white to-slate-50 shadow-lg border border-slate-200/50 p-8 hover:shadow-xl transition-all duration-300">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">About this {listing.category}</h2>
            <p className="text-slate-600 leading-relaxed mb-8 text-lg">{listing.description}</p>

            <div className="space-y-3 mb-8">
              <h3 className="text-xl font-bold text-slate-900">Location</h3>
              <p className="text-slate-600">{listing.location}</p>
              <MapPreview location={listing.location} title="Map preview" height="h-64" />
            </div>

            {listing.features.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-5">Premium Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {listing.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-br from-emerald-50/50 to-slate-50/50 border border-emerald-100/30 hover:border-emerald-200 hover:shadow-md transition-all duration-300"
                    >
                      <Check className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-white to-slate-50 shadow-lg border border-slate-200/50 p-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-8">Reviews</h2>
            <div className="flex items-center gap-8 mb-8 pb-8 border-b border-slate-200/50">
              <div className="text-center">
                <div className="text-6xl font-bold text-slate-900">{listing.rating}</div>
                <div className="flex justify-center gap-1 mt-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.round(listing.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600 mt-3 font-medium">{listing.reviews} reviews</p>
              </div>
              <div className="flex-1">
                <p className="text-slate-700 text-lg leading-relaxed">
                  Highly rated by <strong>{listing.reviews}</strong> satisfied guests. Users consistently praise the quality, condition, and reliable support throughout their rental experience.
                </p>
              </div>
            </div>
            <div className="space-y-6">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="border-b border-slate-100 pb-6 last:border-b-0">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-slate-200" />
                    <div>
                      <p className="font-semibold text-slate-900">Guest Name</p>
                      <p className="text-xs text-slate-500">Rented {idx + 1} week ago</p>
                    </div>
                  </div>
                  <p className="text-slate-600">Great experience! Exactly as described and very responsive support.</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-3xl bg-gradient-to-br from-white via-slate-50 to-slate-100 shadow-2xl border border-slate-200/50 p-8 space-y-8 backdrop-blur-xl">
            <div className="pb-8 border-b border-slate-200/50">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-slate-900">₹{listing.pricePerDay}</span>
                <span className="text-lg font-semibold text-slate-600">/day</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-3">
                  <Calendar className="inline h-4 w-4 mr-2 text-emerald-600" />
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => {
                    setPickupDate(e.target.value);
                    handleDateChange();
                  }}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-3">
                  <Calendar className="inline h-4 w-4 mr-2 text-emerald-600" />
                  Return Date
                </label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => {
                    setReturnDate(e.target.value);
                    handleDateChange();
                  }}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-slate-100/50 to-slate-50/50 p-6 space-y-4 text-sm border border-slate-200/30">
              <div className="flex justify-between text-slate-700">
                <span>₹{listing.pricePerDay} × {numDays} day{numDays !== 1 ? 's' : ''}</span>
                <span className="font-bold">₹{calculateTotal()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Service fee (10%)</span>
                <span className="font-semibold">₹{Math.round(calculateTotal() * 0.1)}</span>
              </div>
              <div className="border-t border-slate-200/50 pt-4 flex justify-between font-bold text-slate-900 text-base">
                <span>Total</span>
                <span className="text-emerald-600">₹{calculateTotal() + Math.round(calculateTotal() * 0.1)}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-emerald-50 to-emerald-100/50 border border-emerald-200/50 rounded-xl">
              <Zap className="h-5 w-5 text-emerald-600 flex-shrink-0" />
              <p className="text-sm font-semibold text-emerald-700">{listing.availability ? 'Available now' : 'Limited availability'}</p>
            </div>

            <div className="space-y-3 pt-4">
              <button
                onClick={() => {
                  navigate(`/booking/${listing.id}`, {
                    state: {
                      listing,
                      pickupDate,
                      returnDate,
                      numDays,
                    },
                  });
                }}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
              >
                Request to Book
              </button>
              <button 
                onClick={handleInstantBook}
                disabled={submitting}
                className="w-full py-4 border-2 border-slate-300 hover:border-emerald-400 text-slate-900 font-bold rounded-xl transition-all duration-300 bg-white hover:bg-slate-50 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? 'Booking...' : 'Instant Book'}
              </button>
            </div>

            <p className="text-xs text-slate-500 text-center leading-relaxed">
              You won't be charged yet. Confirm your details to proceed with booking.
            </p>
          </div>
        </div>
      </div>

      {showModal && (
        <ImageModal images={listing.images || []} initialIndex={modalIndex} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}

export default ListingDetails;
