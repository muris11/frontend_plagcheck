import { ChevronRight, CreditCard, History, Home, LogOut, Menu, Shield, User, X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const HamburgerMenu = ({ isTransparent }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Prevent scrolling when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const isActive = (path) => {
      if (path === '/') return location.pathname === '/';
      return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    // Small delay to allow ripple/animation
    setTimeout(() => {
        logout();
        setIsOpen(false);
        navigate('/');
    }, 200);
  };

  const closeMenu = () => setIsOpen(false);

  const navItems = [
    { path: '/', icon: Home, label: 'Beranda', show: true },
    { path: '/pricing', icon: CreditCard, label: 'Harga & Paket', show: !user },
    { path: '/dashboard', icon: User, label: 'Dashboard', show: !!user },
    { path: '/history', icon: History, label: 'Riwayat Deteksi', show: !!user },
    { path: '/profile', icon: Zap, label: 'Pengaturan Akun', show: !!user }, // Added profile link
    { path: '/admin', icon: Shield, label: 'Admin Panel', show: user?.role === 'admin' },
  ];

  // Portal content to render outside the header context
  const menuContent = (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[9998] transition-all duration-500 ease-in-out ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-[85%] max-w-[340px] bg-white/95 backdrop-blur-xl border-l border-white/50 z-[9999] shadow-2xl flex flex-col transition-transform duration-500 cubic-bezier(0.32, 0.72, 0, 1) ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-100/50 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>

        {/* Content Container (z-10) */}
        <div className="relative z-10 flex flex-col h-full">
            
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-2">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-200">
                    P
                </div>
                <button 
                    className="w-10 h-10 flex items-center justify-center bg-gray-50 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all border border-gray-100"
                    onClick={closeMenu}
                >
                    <X size={20} strokeWidth={2.5} />
                </button>
            </div>

            {/* Profile Card */}
            <div className="px-6 pt-4 pb-2">
                {user ? (
                    <div className="p-4 rounded-3xl bg-white border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex items-center gap-4 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-600 font-black text-lg shadow-sm border border-white">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="relative min-w-0 flex-1">
                            <div className="font-bold text-gray-900 truncate text-base">{user.name}</div>
                            <div className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md inline-block mt-0.5">
                                {user.role === 'admin' ? 'Administrator' : 'Premium Member'}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                        <h3 className="text-xl font-bold mb-2 relative z-10">Mulai Sekarang</h3>
                        <p className="text-blue-100 text-sm mb-4 relative z-10 leading-relaxed">
                            Bergabung untuk akses fitur deteksi AI dan humanizer premium.
                        </p>
                        <div className="grid grid-cols-2 gap-3 relative z-10">
                            <Link to="/login" onClick={closeMenu} className="py-2.5 px-4 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm text-center font-bold text-sm transition-colors border border-white/20">
                                Masuk
                            </Link>
                            <Link to="/register" onClick={closeMenu} className="py-2.5 px-4 rounded-xl bg-white text-blue-600 text-center font-bold text-sm hover:bg-blue-50 transition-colors shadow-sm">
                                Daftar
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* Nav Links */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2">Menu Navigasi</div>
                {navItems.filter(item => item.show).map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    return (
                    <Link
                        key={item.path}
                        to={item.path}
                        onClick={closeMenu}
                        className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 group relative overflow-hidden ${
                        active 
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                            : 'bg-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                    >
                        <div className={`relative z-10 p-2 rounded-xl transition-colors ${active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-white group-hover:text-blue-600'}`}>
                            <Icon size={20} className={active ? '' : ''} strokeWidth={active ? 2.5 : 2} />
                        </div>
                        <span className={`relative z-10 font-bold text-base flex-1 ${active ? 'text-white' : ''}`}>
                            {item.label}
                        </span>
                        {active && <ChevronRight size={18} className="relative z-10 text-white/70" />}
                    </Link>
                    );
                })}
            </div>

            {/* Logout Footer */}
            {user && (
                <div className="p-6 border-t border-gray-100/50 bg-gray-50/50">
                    <button 
                        onClick={handleLogout}
                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-white text-red-600 border border-gray-100 hover:border-red-100 hover:bg-red-50 hover:shadow-lg hover:shadow-red-50 transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 group-hover:bg-white group-hover:scale-110 transition-transform">
                                <LogOut size={20} />
                            </div>
                            <span className="font-bold">Keluar Aplikasi</span>
                        </div>
                        <ChevronRight size={18} className="text-gray-300 group-hover:text-red-400 transition-colors" />
                    </button>
                    <div className="text-center mt-6 mb-2">
                        <p className="text-[10px] text-gray-300 font-bold tracking-widest uppercase">PlagCheck Intelligence v2.0</p>
                    </div>
                </div>
            )}
        </div>
      </div>
    </>
  );

  return (
    <>
      <button 
        className="md:hidden flex items-center justify-center w-10 h-10 rounded-xl bg-white/50 hover:bg-white border border-gray-100 backdrop-blur-sm text-gray-700 hover:text-blue-600 transition-all active:scale-95 shadow-sm"
        onClick={() => setIsOpen(true)}
        aria-label="Menu"
      >
        <Menu size={22} strokeWidth={2.5} />
      </button>

      {/* Render Menu outside the current DOM hierarchy */}
      {createPortal(menuContent, document.body)}
    </>
  );
}

export default HamburgerMenu;
