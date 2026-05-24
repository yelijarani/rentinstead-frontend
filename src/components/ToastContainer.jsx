import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  const getTypeStyles = (type) => {
    const styles = {
      success: {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        icon: '✓',
        iconColor: 'text-emerald-600',
        textColor: 'text-emerald-900',
        progress: 'bg-emerald-500',
      },
      error: {
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        icon: '✕',
        iconColor: 'text-rose-600',
        textColor: 'text-rose-900',
        progress: 'bg-rose-500',
      },
      info: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        icon: 'ℹ',
        iconColor: 'text-blue-600',
        textColor: 'text-blue-900',
        progress: 'bg-blue-500',
      },
      warning: {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        icon: '⚠',
        iconColor: 'text-amber-600',
        textColor: 'text-amber-900',
        progress: 'bg-amber-500',
      },
    };
    return styles[type] || styles.info;
  };

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 space-y-3">
      <AnimatePresence>
        {toasts.map((toast) => {
          const styles = getTypeStyles(toast.type);
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, x: 400 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, y: -20, x: 400 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="pointer-events-auto"
            >
              <div className={`flex items-start gap-3 rounded-lg border ${styles.bg} ${styles.border} p-4 shadow-lg`}>
                <span className={`mt-0.5 text-lg font-bold ${styles.iconColor}`}>{styles.icon}</span>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${styles.textColor}`}>{toast.message}</p>
                  {toast.duration > 0 && (
                    <motion.div
                      initial={{ width: '100%' }}
                      animate={{ width: '0%' }}
                      transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                      className={`mt-2 h-1 rounded-full ${styles.progress}`}
                      onAnimationComplete={() => removeToast(toast.id)}
                    />
                  )}
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className={`text-lg font-bold ${styles.iconColor} hover:opacity-70`}
                >
                  ×
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export default ToastContainer;
