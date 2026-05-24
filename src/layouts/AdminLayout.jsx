import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Package, CalendarDays, CreditCard,
  BarChart3, AlertTriangle, Settings, LogOut, Menu, Bell, Search, Shield, Moon, Sun, FolderOpen
} from 'lucide-react';

const sidebarLinks = [
  { path: '/admin/overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { path: '/admin/users', label: 'User Management', icon: Users },
  { path: '/admin/listings', label: 'Listings Management', icon: Package },
  { path: '/admin/bookings', label: 'Booking Management', icon: CalendarDays },
  { path: '/admin/payments', label: 'Payments', icon: CreditCard },
  { path: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/admin/reports', label: 'Reports & Complaints', icon: AlertTriangle },
  { path: '/admin/categories', label: 'Categories', icon: FolderOpen },
  { path: '/admin/notifications', label: 'Notifications', icon: Bell },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // We toggle a class on the body to handle light mode, but the app is inherently dark-themed. 
  // We'll simulate light mode by changing the local container's background class.
  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-6 py-8">
        <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <Shield className="h-6 w-6 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Rent<span className="text-emerald-400">Admin</span></h1>
          <p className="text-[10px] text-emerald-400/80 uppercase tracking-widest font-semibold">Control Center</p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        {sidebarLinks.map((link) => {
          const isActive = location.pathname.includes(link.path);
          return (
            <button
              key={link.path}
              onClick={() => {
                navigate(link.path);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group ${
                isActive 
                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
              }`}
            >
              <link.icon className={`h-5 w-5 ${isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'} transition-colors`} />
              <span className="text-sm font-medium">{link.label}</span>
              {isActive && (
                <motion.div layoutId="sidebar-indicator" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-emerald-500 rounded-r-full shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-white/10">
            <span className="text-emerald-400 font-bold">{user?.name?.charAt(0) || 'A'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || 'Administrator'}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email || 'admin@rentinstead.com'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors border border-transparent hover:border-red-500/20 group"
        >
          <LogOut className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#060b10] text-slate-200' : 'bg-slate-50 text-slate-900'} flex font-sans selection:bg-emerald-500/30 overflow-hidden transition-colors duration-500`}>
      
      {/* Background Effects */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className={`absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full ${isDarkMode ? 'bg-emerald-600/5' : 'bg-emerald-500/10'} blur-[120px] mix-blend-screen`} />
        <div className={`absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full ${isDarkMode ? 'bg-emerald-900/10' : 'bg-blue-500/10'} blur-[100px] mix-blend-screen`} />
      </div>

      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block w-[280px] h-screen shrink-0 border-r ${isDarkMode ? 'border-white/10 bg-slate-950/50' : 'border-slate-200 bg-white/80'} backdrop-blur-xl relative z-20 shadow-[4px_0_24px_rgba(0,0,0,0.05)] transition-colors`}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 w-[280px] h-full bg-[#0a1018] border-r border-white/10 z-50 shadow-2xl lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-10">
        
        {/* Top Header */}
        <header className={`h-20 shrink-0 border-b ${isDarkMode ? 'border-white/10 bg-slate-950/30' : 'border-slate-200 bg-white/50'} backdrop-blur-md px-6 lg:px-10 flex items-center justify-between transition-colors`}>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className={`p-2 -ml-2 rounded-xl ${isDarkMode ? 'text-slate-400 hover:bg-white/10' : 'text-slate-500 hover:bg-slate-100'} lg:hidden transition-colors`}>
              <Menu className="h-6 w-6" />
            </button>
            <div className={`hidden sm:flex items-center gap-2 px-4 py-2 ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-slate-100 border-transparent'} border rounded-xl focus-within:border-emerald-500/50 focus-within:ring-1 focus-within:ring-emerald-500/50 transition-all`}>
              <Search className={`h-4 w-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} />
              <input type="text" placeholder="Search anything..." className={`bg-transparent border-none focus:outline-none text-sm w-64 ${isDarkMode ? 'text-white placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'}`} />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Dark/Light Mode Toggle */}
            <button onClick={toggleTheme} className={`relative p-2.5 rounded-xl ${isDarkMode ? 'bg-white/5 hover:bg-white/10 border-white/10 text-amber-300' : 'bg-slate-100 hover:bg-slate-200 border-transparent text-slate-600'} border transition-colors`}>
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button className={`relative p-2.5 rounded-xl ${isDarkMode ? 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 border-transparent text-slate-600'} border transition-colors`}>
              <Bell className="h-5 w-5" />
              <span className={`absolute top-2 right-2 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 ${isDarkMode ? 'border-[#0a1018]' : 'border-white'}`} />
            </button>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center sm:hidden">
              <Shield className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
