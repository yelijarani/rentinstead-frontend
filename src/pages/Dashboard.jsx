import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import {
  LayoutGrid, Bookmark, Package, TrendingUp, User, FileText, Settings, ChevronRight,
  Calendar, Clock, AlertCircle, CheckCircle, Search as SearchIcon, Bell, Sun, MessageCircle,
  Plus, Filter, MoreHorizontal, X, Menu, Activity, Trash2, LogOut, ChevronDown, UserRound, Star
} from 'lucide-react';
import { fetchMyProperties } from '../services/propertyService';
import { getMyBookings, getUserRentalBookings } from '../services/bookingService';

const createMonthlyEarningsData = () => {
  const months = [];
  const today = new Date();

  for (let index = 5; index >= 0; index -= 1) {
    const currentMonth = new Date(today.getFullYear(), today.getMonth() - index, 1);
    months.push({
      name: currentMonth.toLocaleDateString('en-US', { month: 'short' }),
      amount: 0,
    });
  }

  return months;
};

const defaultStatsCards = [
  { id: 'earned', label: 'Total Earned', value: 0, prefix: '₹', suffix: '', trend: 'Live', color: 'text-emerald-400', icon: TrendingUp },
  { id: 'active', label: 'Active Rentals', value: 0, prefix: '', suffix: '', trend: 'Live', color: 'text-amber-400', icon: Package },
  { id: 'listings', label: 'My Listings', value: 0, prefix: '', suffix: '', trend: 'Live', color: 'text-sky-400', icon: Package },
  { id: 'pending', label: 'Pending Requests', value: 0, prefix: '', suffix: '', trend: 'Live', color: 'text-blue-400', icon: Clock },
];

const formatDateRange = (startDate, endDate) => {
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  if (!start || !end) {
    return 'Dates unavailable';
  }

  const format = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${format(start)} - ${format(end)}`;
};

const normalizeStatus = (status) => String(status || '').toLowerCase();

const formatCurrency = (value) => `₹${Math.round(Number(value) || 0).toLocaleString()}`;

const getPropertyImage = (property) => {
  if (property?.imageUrl) return property.imageUrl;
  if (Array.isArray(property?.images) && property.images[0]) return property.images[0];
  return '🏠';
};

// Helper for Animated Numbers
const AnimatedNumber = ({ value, prefix = '', suffix = '' }) => {
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {prefix}{value.toLocaleString()}{suffix}
    </motion.span>
  );
};

// UI Components
const GlassCard = ({ children, className = '', onClick }) => (
  <div 
    onClick={onClick}
    className={`relative overflow-hidden rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] transition-all duration-300 ${onClick ? 'cursor-pointer hover:shadow-[0_10px_40px_-10px_rgba(16,185,129,0.2)]' : ''} ${className}`}
  >
    {children}
  </div>
);

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const { tab } = useParams();
  const activeTab = tab || 'overview';
  const profileMenuRef = useRef(null);

  // States
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');

  // Rentals State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [rentals, setRentals] = useState([]);
  const [earningsData, setEarningsData] = useState(createMonthlyEarningsData());
  const [statsCards, setStatsCards] = useState(defaultStatsCards);

  // Notifications State
  const [notifications, setNotifications] = useState([]);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((segment) => segment[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'RI';

  // Live Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [navigate, token]);

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;

    const loadDashboardData = async () => {
      setIsLoading(true);
      setDashboardError('');

      try {
        const [propertyBookingsResult, rentalBookingsResult, propertiesResult] = await Promise.allSettled([
          getMyBookings(token),
          getUserRentalBookings(token),
          fetchMyProperties(token),
        ]);

        const propertyBookings = propertyBookingsResult.status === 'fulfilled' ? propertyBookingsResult.value || [] : [];
        const rentalBookingsResponse = rentalBookingsResult.status === 'fulfilled' ? rentalBookingsResult.value : null;
        const rentalBookings = rentalBookingsResponse?.data || [];
        const properties = propertiesResult.status === 'fulfilled' ? propertiesResult.value || [] : [];

        const now = new Date();
        const normalizedRentals = [];
        let totalEarnings = 0;
        let pendingRequests = 0;
        let activeRentals = 0;

        const monthlyTotals = createMonthlyEarningsData();
        const monthKeyMap = new Map(monthlyTotals.map((entry) => [entry.name, entry.amount]));

        const addRevenue = (amount, date) => {
          const revenueDate = date ? new Date(date) : new Date();
          const monthKey = revenueDate.toLocaleDateString('en-US', { month: 'short' });
          if (monthKeyMap.has(monthKey)) {
            monthKeyMap.set(monthKey, (monthKeyMap.get(monthKey) || 0) + amount);
          }
        };

        propertyBookings.forEach((booking) => {
          const status = normalizeStatus(booking.status);
          const property = booking.property || {};
          const checkIn = booking.checkIn ? new Date(booking.checkIn) : null;
          const checkOut = booking.checkOut ? new Date(booking.checkOut) : null;
          const nights = checkIn && checkOut ? Math.max(1, Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))) : 1;
          const nightlyRate = Number(property.rent || 0);
          const revenue = nightlyRate * nights;

          const isActive = status === 'confirmed' && checkIn && checkOut && now >= checkIn && now <= checkOut;
          const displayStatus = isActive ? 'active' : status;

          if (displayStatus === 'pending') {
            pendingRequests += 1;
          }

          if (displayStatus === 'active' || displayStatus === 'confirmed') {
            activeRentals += 1;
          }

          if (status === 'confirmed' || status === 'completed') {
            totalEarnings += revenue;
            addRevenue(revenue, booking.checkIn || booking.createdAt);
          }

          normalizedRentals.push({
            id: booking._id,
            image: getPropertyImage(property),
            name: property.title || 'Property booking',
            dates: formatDateRange(booking.checkIn, booking.checkOut),
            customer: property.owner?.name || booking.fullName || booking.email || 'Guest',
            price: formatCurrency(nightlyRate || revenue || 0),
            status: displayStatus,
          });
        });

        rentalBookings.forEach((booking) => {
          const status = normalizeStatus(booking.bookingStatus || booking.paymentStatus);
          const total = Number(booking.pricing?.total || 0);
          const pickup = booking.pickupDate ? new Date(booking.pickupDate) : null;
          const returnDate = booking.returnDate ? new Date(booking.returnDate) : null;

          if (status === 'pending') {
            pendingRequests += 1;
          }

          if (status === 'confirmed' || status === 'active' || status === 'completed') {
            activeRentals += 1;
          }

          if (status === 'confirmed' || status === 'completed') {
            totalEarnings += total;
            addRevenue(total, booking.createdAt || pickup || booking.returnDate);
          }

          normalizedRentals.push({
            id: booking._id,
            image: booking.listingCategory === 'cameras' ? '📷' : booking.listingCategory === 'electronics' ? '🔌' : '📦',
            name: booking.listingTitle || 'Product rental',
            dates: formatDateRange(booking.pickupDate, booking.returnDate),
            customer: booking.fullName || 'Guest',
            price: total ? formatCurrency(total) : '₹0',
            status: status === 'completed' ? 'active' : status,
          });
        });

        normalizedRentals.sort((a, b) => a.name.localeCompare(b.name));

        const nextStatsCards = defaultStatsCards.map((card) => {
          if (card.id === 'earned') return { ...card, value: totalEarnings };
          if (card.id === 'active') return { ...card, value: activeRentals };
          if (card.id === 'listings') return { ...card, value: properties.length };
          if (card.id === 'pending') return { ...card, value: pendingRequests };
          return card;
        });

        if (!cancelled) {
          setRentals(normalizedRentals);
          setStatsCards(nextStatsCards);
          setEarningsData(monthlyTotals.map((entry) => ({
            name: entry.name,
            amount: monthKeyMap.get(entry.name) || 0,
          })));
          setNotifications([]);
        }
      } catch (error) {
        if (!cancelled) {
          setDashboardError('Unable to load your dashboard data right now.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Loading simulation on tab change
  useEffect(() => {
    setIsLoading(true);
    const timeout = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timeout);
  }, [activeTab]);

  // Filter Logic
  const filteredRentals = rentals.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || r.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleNav = (id) => {
    navigate(`/dashboard/${id}`);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsProfileMenuOpen(false);
    addToast('Logged out successfully', 'success');
    navigate('/login', { replace: true });
  };

  const sidebarMenus = [
    { section: 'Main', items: [
      { id: 'overview', label: 'Overview', icon: LayoutGrid },
      { id: 'bookings', label: 'My Bookings', icon: Bookmark },
      { id: 'listings', label: 'My Listings', icon: Package },
      { id: 'earnings', label: 'Earnings', icon: TrendingUp },
    ]},
    { section: 'Account', items: [
      { id: 'profile', label: 'Profile', icon: User },
      { id: 'kyc', label: 'KYC / ID', icon: FileText },
      { id: 'reviews', label: 'Reviews', icon: Star },
      { id: 'settings', label: 'Settings', icon: Settings },
    ]}
  ];

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between mb-8 px-2 pt-2">
        {(sidebarExpanded || isMobileMenuOpen) && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-amber-300">
            Panel
          </motion.span>
        )}
        <button onClick={() => isMobileMenuOpen ? setIsMobileMenuOpen(false) : setSidebarExpanded(!sidebarExpanded)} className="p-2 hover:bg-white/10 rounded-xl transition-colors hidden lg:block relative z-20">
          <Menu className="h-5 w-5 text-slate-400" />
        </button>
        <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors lg:hidden relative z-20">
          <X className="h-5 w-5 text-slate-400" />
        </button>
      </div>

      <nav className="space-y-6 flex-1 overflow-y-auto no-scrollbar pb-6 relative z-10">
        {sidebarMenus.map((group, idx) => (
          <div key={group.section}>
            {(sidebarExpanded || isMobileMenuOpen) && <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3 px-3">{group.section}</h3>}
            <div className="space-y-1 relative">
              {group.items.map(item => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 group ${(!sidebarExpanded && !isMobileMenuOpen) && 'justify-center'}`}
                >
                  {activeTab === item.id && (
                    <motion.div layoutId="activeTab" className="absolute inset-0 bg-emerald-500/15 border border-emerald-500/30 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.2)]" />
                  )}
                  <item.icon className={`h-5 w-5 relative z-10 transition-colors ${activeTab === item.id ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  {(sidebarExpanded || isMobileMenuOpen) && (
                    <span className={`text-sm font-medium relative z-10 transition-colors ${activeTab === item.id ? 'text-emerald-50' : 'text-slate-400 group-hover:text-slate-200'}`}>
                      {item.label}
                    </span>
                  )}
                </button>
              ))}
            </div>
            {idx === 0 && <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-6" />}
          </div>
        ))}
      </nav>
    </>
  );

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-10 -my-8 px-4 sm:px-6 lg:px-10 py-8 min-h-screen bg-[#060b10] text-slate-200 relative overflow-x-hidden font-sans selection:bg-emerald-500/30">
      
      {/* Background Animated Blobs - MUST BE pointer-events-none and z-0 */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-emerald-600/10 blur-[120px] mix-blend-screen animate-pulse duration-10000" />
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] rounded-full bg-amber-500/5 blur-[100px] mix-blend-screen" />
        <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[150px] mix-blend-screen" />
      </div>

      <div className="flex gap-6 relative z-10">
        
        {/* DESKTOP SIDEBAR */}
        <motion.aside 
          animate={{ width: sidebarExpanded ? 280 : 88 }}
          className="hidden lg:flex flex-col sticky top-24 h-[calc(100vh-140px)] shrink-0 z-20"
        >
          <GlassCard className="flex-1 flex flex-col py-6 px-4">
            <SidebarContent />
          </GlassCard>
        </motion.aside>

        {/* MOBILE SIDEBAR (Off-canvas) */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 left-0 h-full w-72 bg-[#0a1018] border-r border-white/10 z-50 p-6 shadow-2xl flex flex-col lg:hidden"
              >
                <SidebarContent />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* MAIN CONTENT */}
        <div className="flex-1 space-y-8 pb-10 w-full min-w-0">
          
          {/* TOP HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative z-20">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 lg:hidden transition-colors">
                <Menu className="h-5 w-5 text-slate-300" />
              </button>
              <div>
                <motion.h1 
                  key={activeTab}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-1 sm:mb-2 capitalize"
                >
                  {activeTab === 'overview' ? (
                    <>Good morning, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300">{user?.name?.split(' ')[0]?.toUpperCase() || 'SUGU'}</span> 👋</>
                  ) : (
                    activeTab.replace('-', ' ')
                  )}
                </motion.h1>
                <p className="text-slate-400 text-xs sm:text-sm">Monitor your rentals, track earnings, and manage bookings.</p>
              </div>
            </div>

            {dashboardError && (
              <div className="w-full rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {dashboardError}
              </div>
            )}

            <div className="flex items-center gap-3 sm:gap-4 self-end md:self-auto">
              {/* Weather Widget */}
              <GlassCard className="hidden sm:flex items-center gap-3 px-4 py-2 border-white/5">
                <Sun className="h-5 w-5 text-amber-400" />
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-200">24°C, Sunny</p>
                </div>
              </GlassCard>

              {/* Clock Widget */}
              <GlassCard className="hidden md:flex items-center gap-3 px-4 py-2 border-white/5">
                <Clock className="h-5 w-5 text-blue-400" />
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-200">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </GlassCard>

              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-2 text-left shadow-[0_8px_30px_rgba(15,23,42,0.35)] transition-all duration-300 hover:border-emerald-400/50 hover:shadow-[0_0_25px_rgba(16,185,129,0.15)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-300 text-sm font-bold text-slate-950">
                    {initials}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-semibold text-white">{user?.name || 'Guest'}</p>
                    <p className="text-xs text-emerald-200">Premium dashboard</p>
                  </div>
                  <ChevronDown className={`hidden h-4 w-4 text-slate-300 transition-transform sm:block ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 12, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/90 p-2 shadow-[0_20px_60px_rgba(15,23,42,0.55)] backdrop-blur-xl"
                    >
                      <div className="rounded-xl border border-white/10 bg-white/[0.02] px-3 py-3">
                        <p className="text-sm font-semibold text-white">{user?.name || 'Guest'}</p>
                        <p className="text-xs text-slate-300">{user?.email || 'guest@rentinstead.com'}</p>
                      </div>

                      <div className="mt-2 space-y-1">
                        {[
                          { label: 'My Profile', icon: UserRound, path: '/dashboard/profile' },
                          { label: 'Dashboard', icon: LayoutGrid, path: '/dashboard/overview' },
                          { label: 'Settings', icon: Settings, path: '/dashboard/settings' },
                        ].map((item) => (
                          <button
                            key={item.label}
                            onClick={() => {
                              navigate(item.path);
                              setIsProfileMenuOpen(false);
                            }}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 transition-all duration-200 hover:bg-emerald-500/10 hover:text-white"
                          >
                            <item.icon className="h-4 w-4 text-emerald-300" />
                            {item.label}
                          </button>
                        ))}

                        <div className="my-1 h-px bg-white/10" />

                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-200 transition-all duration-200 hover:bg-rose-500/10 hover:text-rose-100"
                        >
                          <LogOut className="h-4 w-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notifications Toggle */}
              <button 
                onClick={() => setIsNotificationsOpen(true)}
                className="relative p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              >
                <Bell className="h-5 w-5 text-slate-300" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
                )}
              </button>
            </div>
          </div>

          {/* LOADING STATE OR CONTENT */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="w-full h-96 flex flex-col items-center justify-center gap-4"
              >
                <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                <p className="text-sm font-medium text-slate-400 animate-pulse">Loading {activeTab.replace('-', ' ')}...</p>
              </motion.div>
            ) : activeTab === 'overview' ? (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="space-y-8 relative z-10"
              >
                {/* STATS CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {statsCards.map((stat, i) => (
                    <motion.div
                      key={stat.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <GlassCard 
                        onClick={() => navigate(`/dashboard/${stat.id === 'earned' ? 'earnings' : stat.id === 'active' ? 'listings' : stat.id === 'rating' ? 'reviews' : 'overview'}`)}
                        className="p-5 group cursor-pointer hover:-translate-y-1 hover:shadow-[0_10px_40px_-10px_rgba(16,185,129,0.3)] z-20"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className={`p-2.5 rounded-xl bg-white/5 border border-white/5 ${stat.color}`}>
                            <stat.icon className="h-5 w-5" />
                          </div>
                          <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
                            {stat.trend}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">{stat.label}</h3>
                          <p className="text-2xl font-bold text-white pointer-events-none">
                            <AnimatedNumber value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
                          </p>
                        </div>
                        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      </GlassCard>
                    </motion.div>
                  ))}
                </div>

                {/* MIDDLE SECTION */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Active Rentals Panel */}
                  <GlassCard className="lg:col-span-2 p-6 flex flex-col z-20 relative">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                      <div>
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                          <Activity className="h-5 w-5 text-emerald-400" />
                          Active Rentals
                        </h2>
                      </div>
                      
                      <div className="flex items-center gap-2 w-full sm:w-auto relative z-30">
                        <div className="relative flex-1 sm:w-48">
                          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <input 
                            type="text" 
                            placeholder="Search rentals..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all pointer-events-auto"
                          />
                        </div>
                        <select 
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value)}
                          className="bg-slate-950/50 border border-white/10 rounded-xl py-2 px-3 text-sm text-slate-300 focus:outline-none focus:border-emerald-500/50 appearance-none cursor-pointer pointer-events-auto"
                        >
                          <option value="all">All</option>
                          <option value="active">Active</option>
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                      <AnimatePresence>
                        {filteredRentals.map(rental => (
                          <motion.div 
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            key={rental.id}
                            onClick={() => navigate(`/listing/${rental.id}`)}
                            className="group relative flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-emerald-500/30 transition-all cursor-pointer z-30 pointer-events-auto"
                          >
                            <div className="h-12 w-12 flex items-center justify-center text-3xl bg-slate-900 rounded-xl border border-white/10 group-hover:scale-110 transition-transform">
                              {rental.image}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-slate-200 truncate">{rental.name}</h4>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-slate-400">
                                <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {rental.customer}</span>
                                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {rental.dates}</span>
                              </div>
                            </div>
                            <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto mt-2 sm:mt-0">
                              <span className="font-bold text-emerald-400">{rental.price}</span>
                              <div className={`mt-1 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                                rental.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                rental.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              }`}>
                                {rental.status}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                        {filteredRentals.length === 0 && (
                          <div className="text-center py-10 text-slate-500">
                            No rentals found.
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </GlassCard>

                  {/* Quick Actions & Heatmap */}
                  <div className="space-y-6 z-20">
                    <GlassCard className="p-4 grid grid-cols-2 gap-3 relative z-30">
                      {[
                        { label: 'Browse Rentals', icon: SearchIcon, color: 'text-emerald-400', path: '/properties' },
                        { label: 'Add Listing', icon: Plus, color: 'text-blue-400', path: '/create-listing' },
                        { label: 'Messages', icon: MessageCircle, color: 'text-amber-400', path: '/messages' },
                        { label: 'Earnings', icon: TrendingUp, color: 'text-purple-400', path: '/dashboard/earnings' },
                      ].map((action, i) => (
                        <button 
                          key={i} 
                          onClick={() => navigate(action.path)}
                          className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all hover:scale-[1.02] active:scale-95 group pointer-events-auto"
                        >
                          <action.icon className={`h-5 w-5 mb-2 ${action.color} group-hover:animate-bounce`} />
                          <span className="text-xs font-medium text-slate-300">{action.label}</span>
                        </button>
                      ))}
                    </GlassCard>

                    {/* Heatmap Illusion */}
                    <GlassCard className="p-6">
                      <h2 className="text-sm font-bold text-white mb-4">Activity Heatmap</h2>
                      <div className="grid grid-cols-7 gap-1.5 pointer-events-auto">
                        {Array.from({ length: 28 }).map((_, i) => {
                          const intensity = Math.random();
                          const colorClass = intensity > 0.8 ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' :
                                            intensity > 0.5 ? 'bg-emerald-600' :
                                            intensity > 0.2 ? 'bg-emerald-900/50' : 'bg-white/5';
                          return <div key={i} className={`aspect-square rounded-sm ${colorClass} transition-colors hover:border hover:border-white/50 cursor-pointer`} title="Activity" />
                        })}
                      </div>
                    </GlassCard>
                  </div>
                </div>

                {/* Earnings Chart */}
                <GlassCard className="p-6 z-20 relative">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-lg font-bold text-white">Earnings Overview</h2>
                    </div>
                    <select className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none relative z-30 pointer-events-auto">
                      <option>Last 6 Months</option>
                      <option>This Year</option>
                    </select>
                  </div>
                  <div className="h-[250px] w-full pointer-events-none sm:pointer-events-auto">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={earningsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff20', borderRadius: '8px' }} itemStyle={{ color: '#10b981' }} />
                        <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorEarnings)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>

              </motion.div>
            ) : (
              /* DYNAMIC SUB-PAGES PLACEHOLDER */
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="w-full flex-1 min-h-[500px] relative z-20"
              >
                <GlassCard className="h-full p-8 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                    {activeTab === 'bookings' && <Bookmark className="h-10 w-10 text-emerald-400" />}
                    {activeTab === 'listings' && <Package className="h-10 w-10 text-emerald-400" />}
                    {activeTab === 'profile' && <User className="h-10 w-10 text-emerald-400" />}
                    {activeTab === 'settings' && <Settings className="h-10 w-10 text-emerald-400" />}
                    {activeTab === 'earnings' && <TrendingUp className="h-10 w-10 text-emerald-400" />}
                    {!['bookings','listings','profile','settings','earnings'].includes(activeTab) && <FileText className="h-10 w-10 text-emerald-400" />}
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2 capitalize">{activeTab.replace('-', ' ')}</h2>
                  <p className="text-slate-400 max-w-md">
                    This module is currently being optimized for the new premium dashboard experience. You can view basic details or return to the overview.
                  </p>
                  <button 
                    onClick={() => navigate('/dashboard')}
                    className="mt-8 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(16,185,129,0.4)] pointer-events-auto"
                  >
                    Back to Overview
                  </button>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* NOTIFICATIONS SIDE PANEL */}
      <AnimatePresence>
        {isNotificationsOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsNotificationsOpen(false)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full sm:w-[400px] bg-[#0a1018] border-l border-white/10 z-50 p-6 shadow-2xl flex flex-col pointer-events-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Bell className="h-5 w-5 text-emerald-400" /> Notifications
                </h2>
                <button onClick={() => setIsNotificationsOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                <AnimatePresence>
                  {notifications.map(notif => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                      key={notif.id}
                      onClick={() => markAsRead(notif.id)}
                      className={`relative p-4 rounded-xl border transition-all cursor-pointer group ${
                        notif.read ? 'bg-white/[0.02] border-white/5' : 'bg-white/[0.05] border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                      }`}
                    >
                      {!notif.read && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-emerald-500 rounded-r-full" />}
                      <div className="flex gap-3">
                        <div className={`mt-0.5 p-1.5 rounded-lg h-fit ${
                          notif.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
                          notif.type === 'warning' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'
                        }`}>
                          {notif.type === 'success' ? <CheckCircle className="h-4 w-4" /> :
                           notif.type === 'warning' ? <AlertCircle className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${notif.read ? 'text-slate-300' : 'text-emerald-50'}`}>{notif.title}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{notif.message}</p>
                          <p className="text-[10px] text-slate-500 mt-2">{notif.time}</p>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded-lg transition-all h-fit"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  {notifications.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-[200px] text-slate-500">
                      <Bell className="h-8 w-8 mb-3 opacity-20" />
                      <p className="text-sm">You're all caught up!</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
