import { motion } from 'framer-motion';

function StatusBadge({ status, onClick, className = '', showSpinner = false }) {
  const normalized = String(status || '').toLowerCase();
  const statusConfigMap = {
    pending: {
      bg: 'bg-amber-500',
      bgHover: 'hover:bg-amber-600',
      text: 'text-white',
      icon: '⏱️',
      label: 'PENDING',
    },
    confirmed: {
      bg: 'bg-emerald-600',
      bgHover: 'hover:bg-emerald-700',
      text: 'text-white',
      icon: '✓',
      label: 'CONFIRMED',
    },
    rejected: {
      bg: 'bg-rose-600',
      bgHover: 'hover:bg-rose-700',
      text: 'text-white',
      icon: '✕',
      label: 'REJECTED',
    },
    declined: {
      bg: 'bg-rose-600',
      bgHover: 'hover:bg-rose-700',
      text: 'text-white',
      icon: '✕',
      label: 'REJECTED',
    },
    expired: {
      bg: 'bg-slate-900',
      bgHover: 'hover:bg-slate-800',
      text: 'text-white',
      icon: '⏸',
      label: 'EXPIRED',
    },
    cancelled: {
      bg: 'bg-slate-700',
      bgHover: 'hover:bg-slate-800',
      text: 'text-white',
      icon: '✖',
      label: 'CANCELLED',
    },
  };

  const config = statusConfigMap[normalized] || statusConfigMap.pending;

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      className={`relative inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition ${config.bg} ${config.bgHover} ${config.text} ${className}`}
    >
      {/* Animated spinner for pending */}
      {showSpinner && status === 'Pending' && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="h-3 w-3 rounded-full border-2 border-white border-t-transparent"
        />
      )}

      {/* Status icon */}
      {!showSpinner && <span className="text-base">{config.icon}</span>}

      {/* Status label */}
      <span>{config.label}</span>
    </motion.button>
  );
}

export default StatusBadge;
