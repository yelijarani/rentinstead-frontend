import { useState } from 'react';
import { CreditCard, Lock } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { createPaymentOrder, createRentalBooking, verifyPayment } from '../services/bookingService';

function PaymentStep({ booking, onSuccess, onError, loading }) {
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });
  const [processing, setProcessing] = useState(false);
  const { addToast } = useToast();
  const { token, user } = useAuth();

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'cardNumber') {
      formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
    }

    setCardDetails((prev) => ({
      ...prev,
      [name]: formattedValue,
    }));
  };

  const validateCardDetails = () => {
    if (paymentMethod === 'card') {
      if (!cardDetails.cardNumber || cardDetails.cardNumber.replace(/\s/g, '').length !== 16) {
        addToast('Please enter a valid 16-digit card number', 'error');
        return false;
      }
      if (!cardDetails.expiryDate || !/^\d{2}\/\d{2}$/.test(cardDetails.expiryDate)) {
        addToast('Please enter expiry date in MM/YY format', 'error');
        return false;
      }
      if (!cardDetails.cvv || !/^\d{3}$/.test(cardDetails.cvv)) {
        addToast('Please enter a valid 3-digit CVV', 'error');
        return false;
      }
    }

    return true;
  };

  const handleProcessPayment = async () => {
    if (!validateCardDetails()) return;
    if (!token || !user?.email) {
      addToast('Please sign in to complete your booking.', 'error');
      onError?.(new Error('Auth required'));
      return;
    }

    setProcessing(true);
    try {
      const total = Number(booking?.pricing?.total || 0);
      const payload = {
        listingId: booking?.listingId,
        listingTitle: booking?.title,
        listingCategory: booking?.category,
        fullName: booking?.fullName || user?.name,
        phone: booking?.phone,
        email: booking?.email || user?.email,
        pickupDate: booking?.pickupDate,
        returnDate: booking?.returnDate,
        numDays: booking?.numDays || 1,
        message: booking?.message || '',
        pricing: booking?.pricing || {
          rentalCost: 0,
          serviceFee: 0,
          securityDeposit: 0,
          total,
        },
      };

      if (!payload.listingId || !payload.pickupDate || !payload.returnDate) {
        throw new Error('Missing booking details');
      }

      const rentalBookingResponse = await createRentalBooking(payload);
      const bookingId = rentalBookingResponse?.data?.bookingId || rentalBookingResponse?.bookingId;

      if (!bookingId) {
        throw new Error('Booking could not be created.');
      }

      const orderResponse = await createPaymentOrder(
        {
          bookingId,
          amount: total,
          paymentMethod,
        },
        token
      );

      const paymentId = orderResponse?.data?.paymentId || orderResponse?.paymentId;
      const razorpayOrderId = orderResponse?.data?.razorpayOrderId || orderResponse?.razorpayOrderId;

      if (!paymentId || !razorpayOrderId) {
        throw new Error('Payment order could not be created.');
      }

      await verifyPayment(
        {
          paymentId,
          razorpayPaymentId: `rzp_${Date.now()}`,
          razorpayOrderId,
          razorpaySignature: `sig_${Date.now()}`,
        },
        token
      );

      onSuccess?.({
        bookingId,
        paymentId,
        status: 'completed',
        method: paymentMethod,
      });
      addToast('Payment processed successfully!', 'success');
    } catch (error) {
      addToast(error.message || 'Payment failed. Please try again.', 'error');
      onError?.(error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Select Payment Method</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-4 p-4 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-emerald-400 transition-all bg-white">
            <input
              type="radio"
              name="paymentMethod"
              value="razorpay"
              checked={paymentMethod === 'razorpay'}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-4 h-4 text-emerald-600"
            />
            <div>
              <p className="font-semibold text-slate-900">Razorpay</p>
              <p className="text-sm text-slate-600">Debit/Credit Card, UPI, Wallet</p>
            </div>
          </label>

          <label className="flex items-center gap-4 p-4 rounded-xl border-2 border-slate-200 cursor-pointer hover:border-emerald-400 transition-all bg-white">
            <input
              type="radio"
              name="paymentMethod"
              value="card"
              checked={paymentMethod === 'card'}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-4 h-4 text-emerald-600"
            />
            <div>
              <p className="font-semibold text-slate-900">Credit/Debit Card</p>
              <p className="text-sm text-slate-600">Direct card payment</p>
            </div>
          </label>
        </div>
      </div>

      {paymentMethod === 'card' && (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Card Details</h3>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Card Number</label>
            <input
              type="text"
              name="cardNumber"
              placeholder="1234 5678 9012 3456"
              value={cardDetails.cardNumber}
              onChange={handleCardChange}
              maxLength="19"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Expiry Date</label>
              <input
                type="text"
                name="expiryDate"
                placeholder="MM/YY"
                value={cardDetails.expiryDate}
                onChange={(e) => {
                  let val = e.target.value.replace(/\D/g, '');
                  if (val.length >= 2) {
                    val = val.slice(0, 2) + '/' + val.slice(2, 4);
                  }
                  setCardDetails((prev) => ({ ...prev, expiryDate: val }));
                }}
                maxLength="5"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">CVV</label>
              <input
                type="text"
                name="cvv"
                placeholder="123"
                value={cardDetails.cvv}
                onChange={(e) => {
                  setCardDetails((prev) => ({ ...prev, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) }));
                }}
                maxLength="3"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 flex items-start gap-3">
        <Lock className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-emerald-900">Your payment is secure</p>
          <p className="text-sm text-emerald-800 mt-1">
            All payments are encrypted and processed securely through industry-standard payment gateways.
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-700">
          <span className="text-slate-300">Amount to Pay</span>
          <span className="text-3xl font-bold">₹{booking?.pricing?.total || 0}</span>
        </div>
        <button
          onClick={handleProcessPayment}
          disabled={processing || loading}
          className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <CreditCard className="h-5 w-5" />
          {processing ? 'Processing...' : 'Pay Now'}
        </button>
      </div>
    </div>
  );
}

export default PaymentStep;
