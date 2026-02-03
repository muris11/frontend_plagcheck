import { CreditCard, Home, LayoutDashboard, LogIn, Shield } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function MobileNav() {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="mobile-nav">
        <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
          <div className="icon-container">
            <Home size={20} strokeWidth={2.5} />
          </div>
          <span>Beranda</span>
        </Link>
        
        {!user && (
          <Link to="/pricing" className={`nav-item ${isActive('/pricing') ? 'active' : ''}`}>
            <div className="icon-container">
              <CreditCard size={20} strokeWidth={2.5} />
            </div>
            <span>Harga</span>
          </Link>
        )}

        {user ? (
          <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
            <div className="icon-container">
              <LayoutDashboard size={20} strokeWidth={2.5} />
            </div>
            <span>Dasbor</span>
          </Link>
        ) : (
          <Link to="/login" className={`nav-item ${isActive('/login') ? 'active' : ''}`}>
            <div className="icon-container">
              <LogIn size={20} strokeWidth={2.5} />
            </div>
            <span>Masuk</span>
          </Link>
        )}

        {user?.role === 'admin' && (
          <Link to="/admin" className={`nav-item ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>
            <div className="icon-container">
              <Shield size={20} strokeWidth={2.5} />
            </div>
            <span>Admin</span>
          </Link>
        )}
      </nav>

      <style>{`
        .mobile-nav {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: var(--bg-secondary); /* Gray 100 */
          border-top: 1px solid var(--border-color);
          padding: 8px 16px;
          padding-bottom: max(8px, env(safe-area-inset-bottom));
          z-index: 100;
          justify-content: space-around;
          align-items: center;
        }

        .nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          color: var(--text-secondary);
          font-size: 0.75rem;
          font-weight: 500;
          text-decoration: none;
          padding: 6px;
          transition: all 0.2s;
        }
        
        .icon-container {
          width: 40px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px; /* Pill shape for icon container */
          transition: all 0.2s;
        }

        .nav-item.active {
          color: var(--color-primary);
        }
        
        .nav-item.active .icon-container {
          background-color: white; /* Active indicator */
          color: var(--color-primary);
        }

        @media (max-width: 768px) {
          .mobile-nav {
            display: flex;
          }
           /* Add padding to body or main to prevent content being hidden behind nav */
           body {
             padding-bottom: 80px; 
           }
        }
      `}</style>
    </>
  );
}

export default MobileNav;
