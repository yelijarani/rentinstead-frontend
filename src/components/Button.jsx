export default function Button({ children, onClick, variant = 'primary', className = '', type = 'button' }) {
  const base = 'inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold shadow-md transition-transform duration-200';
  const variants = {
    primary: 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-500 hover:to-emerald-400',
    gold: 'bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-900 shadow-[0_8px_30px_rgba(249,115,22,0.12)]',
    ghost: 'bg-transparent border border-white/10 text-white hover:bg-white/5',
  };

  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant] ?? variants.primary} ${className}`}>
      {children}
    </button>
  );
}
