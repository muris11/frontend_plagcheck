import { History, Home, LayoutDashboard, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function BottomNav() {
  const { user } = useAuth();

  const navItems = [
    { to: '/', icon: Home, label: 'Beranda' },
    { to: '/history', icon: History, label: 'Riwayat', authRequired: true },
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dasbor', authRequired: true },
    { to: '/profile', icon: User, label: 'Profil', authRequired: true },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 safe-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          if (item.authRequired && !user) return null; // Skip if not logged in

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `
                flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-200
                ${isActive ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'}
              `}
            >
              {({ isActive }) => (
                <>
                  <item.icon 
                    size={24} 
                    strokeWidth={isActive ? 2.5 : 2}
                    className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'scale-100'}`}
                  />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
        
        {/* If user not logged in, show Login link instead of Profile */}
        {!user && (
           <NavLink
              to="/login"
              className={({ isActive }) => `
                flex flex-col items-center justify-center w-full h-full space-y-1 text-gray-400 hover:text-gray-600
              `}
            >
              <User size={24} />
              <span className="text-[10px] font-medium">Masuk</span>
           </NavLink>
        )}
      </div>
    </div>
  );
}
