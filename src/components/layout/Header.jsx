import { LogOut, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import HamburgerMenu from './HamburgerMenu';

function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  // Add shadow on scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHome = location.pathname === '/';
  // Header is transparent only if on Home AND not scrolled
  const isTransparent = isHome && !scrolled;

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navClasses = (path) => {
    const active = isActive(path);
    // Base classes
    let classes = 'relative px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ';
    
    if (isTransparent) {
        // Transparent State (Home Top)
        if (active) return classes + 'text-blue-600 bg-white shadow-lg shadow-white/20';
        return classes + 'text-blue-100 hover:text-white hover:bg-white/10';
    } else {
        // Solid/Scrolled State
        if (active) return classes + 'text-blue-600 bg-blue-50';
        return classes + 'text-gray-500 hover:text-gray-900 hover:bg-gray-50';
    }
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isTransparent
          ? 'py-6 bg-transparent' 
          : 'py-3 bg-white/90 backdrop-blur-xl border-b border-gray-200/50 shadow-sm'
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl shadow-lg transition-all duration-300 group-hover:scale-105 ${
                 isTransparent 
                 ? 'bg-white text-blue-600 shadow-blue-900/20' 
                 : 'bg-blue-600 text-white shadow-blue-200'
             }`}>
               P
             </div>
             <div className="flex flex-col">
                <span className={`text-xl font-black tracking-tight leading-none transition-colors duration-300 ${
                    isTransparent ? 'text-white' : 'text-gray-900'
                }`}>
                  PlagCheck
                </span>
                <span className={`text-[10px] font-bold tracking-widest uppercase leading-none mt-0.5 transition-colors duration-300 ${
                    isTransparent ? 'text-blue-200' : 'text-blue-600'
                }`}>
                  Intelligence
                </span>
             </div>
          </Link>
          
          {/* Desktop Nav */}
          <nav className={`hidden md:flex items-center gap-1 p-1 rounded-2xl border transition-all duration-300 ${
              isTransparent 
              ? 'bg-white/10 border-white/10 backdrop-blur-sm' 
              : 'bg-transparent border-transparent'
          }`}>
            <Link to="/" className={navClasses('/')}>Beranda</Link>
            {!user && <Link to="/pricing" className={navClasses('/pricing')}>Harga</Link>}
            {user && <Link to="/dashboard" className={navClasses('/dashboard')}>Dasbor</Link>}
            {user && <Link to="/history" className={navClasses('/history')}>Riwayat</Link>}
            {user?.role === 'admin' && <Link to="/admin" className={navClasses('/admin')}>Admin</Link>}
          </nav>
          
          {/* Right Area (Auth) */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className={`flex items-center gap-3 pl-4 border-l transition-colors duration-300 ${
                  isTransparent ? 'border-white/20' : 'border-gray-200'
              }`}>
                <Link to="/profile" className={`flex items-center gap-3 group p-1 pr-4 rounded-full transition-all border ${
                    isTransparent 
                    ? 'hover:bg-white/10 border-transparent hover:border-white/20' 
                    : 'hover:bg-gray-50 border-transparent hover:border-gray-100'
                }`}>
                   <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-sm border-2 transition-all ${
                       isTransparent
                       ? 'bg-white text-blue-600 border-white/50'
                       : 'bg-blue-50 text-blue-600 border-white'
                   }`}>
                      {user.name?.charAt(0).toUpperCase() || <User size={16} />}
                   </div>
                   <div className="hidden lg:block text-left">
                      <div className={`text-sm font-bold transition-colors ${
                          isTransparent ? 'text-white group-hover:text-blue-100' : 'text-gray-700 group-hover:text-blue-700'
                      }`}>
                          {user.name?.split(' ')[0]}
                      </div>
                   </div>
                </Link>
                
                <button 
                  onClick={logout} 
                  className={`p-2.5 rounded-full transition-all duration-200 ${
                      isTransparent
                      ? 'text-white/70 hover:bg-white/20 hover:text-white'
                      : 'text-gray-400 hover:bg-red-50 hover:text-red-600'
                  }`}
                  title="Keluar"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className={`px-5 py-2.5 rounded-full text-sm font-bold transition-colors ${
                    isTransparent
                    ? 'text-white hover:bg-white/10'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}>
                  Masuk
                </Link>
                <Link to="/register" className={`px-6 py-2.5 rounded-full text-sm font-bold shadow-lg transition-all duration-300 hover:-translate-y-0.5 ${
                    isTransparent
                    ? 'bg-white text-blue-600 hover:bg-blue-50 shadow-black/10'
                    : 'bg-gray-900 text-white hover:bg-gray-800 shadow-gray-200'
                }`}>
                  Daftar
                </Link>
              </div>
            )}
          </div>
          
          {/* Mobile Menu Trigger */}
          <div className="md:hidden">
            <HamburgerMenu isTransparent={isTransparent} />
          </div>

        </div>
      </div>
    </header>
  );
}

export default Header;
