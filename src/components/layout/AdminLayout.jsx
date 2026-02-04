import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, CreditCard, Database, LayoutDashboard, LogOut, Menu, Settings, User, Wallet, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function AdminLayout() {
  const { user, logout, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dasbor' },
    { path: '/admin/users', icon: User, label: 'Pengguna' },
    { path: '/admin/plans', icon: CreditCard, label: 'Paket Langganan' },
    { path: '/admin/payments', icon: Wallet, label: 'Pembayaran' },
    { path: '/admin/corpus', icon: Database, label: 'Manajemen Corpus' },
    { path: '/admin/settings', icon: Settings, label: 'Pengaturan Sistem' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center px-4 z-40">
        <button 
          onClick={() => setSidebarOpen(true)} 
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Menu size={24} />
        </button>
        <div className="ml-3 font-bold text-gray-900 text-lg flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <LayoutDashboard size={18} />
            </div>
            PlagCheck Admin
        </div>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      <AnimatePresence>
        {sidebarOpen && (
            <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)} 
            />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-900 text-white
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col shadow-2xl
      `}>
        {/* Background Visuals */}
        <div className="absolute top-0 right-0 p-20 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 p-20 bg-blue-500/10 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none" />

        {/* Sidebar Header */}
        <div className="h-20 flex items-center px-6 border-b border-indigo-500/10 relative z-10">
          <Link to="/" className="flex items-center gap-3 font-black text-xl tracking-tight">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                <Settings size={22} />
            </div>
            <span>PlagCheck <span className="text-indigo-400">Admin</span></span>
          </Link>
          <button 
            onClick={() => setSidebarOpen(false)} 
            className="lg:hidden ml-auto p-1 text-gray-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto relative z-10 py-6">
          <div className="px-4 text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Main Menu</div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  group flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium text-sm transition-all relative overflow-hidden
                  ${active 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'}
                `}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={20} className={`transition-colors ${active ? 'text-white' : 'text-slate-500 group-hover:text-indigo-400'}`} />
                <span>{item.label}</span>
                {active && <ChevronRight size={16} className="ml-auto opacity-50" />}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-indigo-500/10 relative z-10 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold ring-2 ring-indigo-400/30">
                {user?.name?.charAt(0).toUpperCase() || <User size={18} />}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm font-bold text-white truncate">{user?.name || 'Admin'}</div>
                <div className="text-xs text-indigo-300">Super Administrator</div>
              </div>
            </div>
            <button 
              onClick={handleLogout} 
              className="w-full flex items-center justify-center gap-2 p-2 text-xs font-bold text-red-300 hover:text-red-200 hover:bg-red-500/20 rounded-lg transition-colors"
            >
              <LogOut size={14} /> Keluar Aplikasi
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-0 mt-16 lg:mt-0 relative overflow-x-hidden">
        {/* Top Gradient Accent */}
        <div className="absolute top-0 left-0 w-full h-64 bg-slate-100 -z-10" />
        
        <div className="p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
            <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
