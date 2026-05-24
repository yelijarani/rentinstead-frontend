import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

function CountdownTimer({ expiresAt, onExpire }) {
  const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const expiry = new Date(expiresAt);
      const diff = expiry - now;

      if (diff <= 0) {
        setIsExpired(true);
        setTimeRemaining({ hours: 0, minutes: 0, seconds: 0 });
        onExpire?.();
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining({ hours, minutes, seconds });
      setIsExpired(false);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const totalSeconds = timeRemaining.hours * 3600 + timeRemaining.minutes * 60 + timeRemaining.seconds;
  const totalInitialSeconds = 24 * 3600; // 24 hours
  const progressPercentage = (totalSeconds / totalInitialSeconds) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-700">Time Remaining</span>
          <span className={`text-xs font-semibold ${isExpired ? 'text-rose-600' : progressPercentage <= 20 ? 'text-orange-600' : 'text-emerald-600'}`}>
            {progressPercentage.toFixed(0)}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <motion.div
            initial={{ width: '100%' }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.3 }}
            className={`h-full ${isExpired ? 'bg-rose-500' : progressPercentage <= 20 ? 'bg-orange-500' : 'bg-emerald-500'}`}
          />
        </div>
      </div>

      {/* Countdown Display */}
      <div className={`rounded-2xl p-6 text-center ${isExpired ? 'bg-rose-50' : 'bg-amber-50'}`}>
        <p className={`text-sm font-semibold ${isExpired ? 'text-rose-700' : 'text-amber-700'}`}>
          {isExpired ? 'Request Expired' : 'Approval Expires In'}
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          {!isExpired && (
            <>
              <motion.div
                key={`hours-${timeRemaining.hours}`}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center"
              >
                <span className="font-mono text-3xl font-bold text-amber-700">
                  {String(timeRemaining.hours).padStart(2, '0')}
                </span>
                <span className="text-xs text-amber-600 mt-1">hours</span>
              </motion.div>
              <span className="text-2xl font-bold text-amber-700">:</span>
              <motion.div
                key={`minutes-${timeRemaining.minutes}`}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center"
              >
                <span className="font-mono text-3xl font-bold text-amber-700">
                  {String(timeRemaining.minutes).padStart(2, '0')}
                </span>
                <span className="text-xs text-amber-600 mt-1">minutes</span>
              </motion.div>
              <span className="text-2xl font-bold text-amber-700">:</span>
              <motion.div
                key={`seconds-${timeRemaining.seconds}`}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center"
              >
                <span className="font-mono text-3xl font-bold text-amber-700">
                  {String(timeRemaining.seconds).padStart(2, '0')}
                </span>
                <span className="text-xs text-amber-600 mt-1">seconds</span>
              </motion.div>
            </>
          )}
        </div>
      </div>

      {/* Warning Message */}
      {progressPercentage <= 20 && !isExpired && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700"
        >
          ⚠️ Owner approval request expiring soon. Contact the owner if needed.
        </motion.div>
      )}

      {isExpired && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
        >
          Your booking request has expired. Try booking again or contact the owner directly.
        </motion.div>
      )}
    </motion.div>
  );
}

export default CountdownTimer;
