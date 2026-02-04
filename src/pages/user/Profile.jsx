import { ChevronRight, Crown, LogOut, Settings, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoadingScreen from '../../components/shared/LoadingScreen';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    
    // Quick fetch
    api.get('/premium/me').then(res => {
        setProfile(res.data);
        setLoading(false);
    }).catch(() => setLoading(false));

  }, [user, navigate]);

  if (loading) return <LoadingScreen fullScreen={false} />;
  if (!profile) return null;

  const isPro = profile.subscription?.status === 'active';
  const avatarLetter = profile.user?.name?.charAt(0).toUpperCase() || 'U';

  const MenuItem = ({ icon: Icon, label, desc, to, onClick, danger, badge }) => {
      const Wrapper = to ? Link : 'button';
      return (
          <Wrapper 
            to={to} onClick={onClick}
            className={`w-full flex items-center justify-between p-4 bg-white border border-gray-100 first:rounded-t-3xl last:rounded-b-3xl border-b-0 last:border-b hover:bg-gray-50 active:scale-[0.99] transition-all group relative overflow-hidden`}
          >
              <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${danger ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-600 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors'}`}>
                      <Icon size={20} />
                  </div>
                  <div className="text-left">
                      <div className={`font-bold ${danger ? 'text-red-500' : 'text-gray-900'}`}>{label}</div>
                      {desc && <div className="text-xs text-gray-500 font-medium">{desc}</div>}
                  </div>
              </div>
              <div className="flex items-center gap-3">
                  {badge && <span className="bg-primary-600 text-white text-[10px] font-bold px-2 py-1 rounded-md uppercase">{badge}</span>}
                  <ChevronRight size={18} className="text-gray-300" />
              </div>
          </Wrapper>
      );
  };

  return (
    <div className="min-h-screen bg-surface-50 pb-12 pt-32 relative overflow-hidden">
       {/* Background Decoration */}
       <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-100/50 rounded-full blur-[100px] -mr-32 -mt-32 pointer-events-none" />
       <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-100/50 rounded-full blur-[100px] -ml-32 -mb-32 pointer-events-none" />
       
       <div className="container mx-auto px-4 relative z-10 max-w-2xl">
           
           {/* HEADER CARD */}
           <div className="bg-white rounded-[3rem] p-8 shadow-xl mb-8 text-center pt-16 relative mt-4">
               {/* Floating Avatar */}
               <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                   <div className="w-28 h-28 rounded-[2rem] bg-gradient-to-br from-primary-500 to-indigo-600 p-1 shadow-2xl">
                       <div className="w-full h-full bg-white rounded-[1.8rem] flex items-center justify-center text-4xl font-black text-gray-900">
                           {avatarLetter}
                       </div>
                   </div>
                   {isPro && (
                       <div className="absolute -bottom-2 -right-2 bg-amber-400 text-white p-2 rounded-full shadow-lg border-4 border-white">
                           <Crown size={16} fill="currentColor" />
                       </div>
                   )}
               </div>

               <h1 className="text-2xl font-black text-gray-900 mb-1">{profile.user?.name}</h1>
               <div className="text-gray-500 font-medium text-sm mb-6">{profile.user?.email}</div>

               <div className="flex justify-center gap-2">
                   <div className="px-4 py-2 rounded-2xl bg-gray-50 border border-gray-100 text-xs font-bold text-gray-500">
                       Member sejak {new Date(profile.user?.created_at).getFullYear()}
                   </div>
                   <div className={`px-4 py-2 rounded-2xl border text-xs font-bold ${isPro ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
                       {isPro ? 'Premium Plan' : 'Free Plan'}
                   </div>
               </div>
           </div>

           {/* MENU GROUP 1 */}
           <div className="rounded-[2rem] shadow-sm border border-gray-200/50 mb-6 bg-white overflow-hidden">
                <div className="p-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest pl-6">Akun Saya</div>
                <MenuItem icon={User} label="Profil & Data Diri" desc="Ubah nama dan info dasar" />
                <MenuItem icon={Crown} label="Langganan" desc="Atur paket premium Anda" to="/pricing" badge={!isPro && "Upgrade"} />
           </div>

           {/* MENU GROUP 2 */}
           <div className="rounded-[2rem] shadow-sm border border-gray-200/50 mb-6 bg-white overflow-hidden">
                <div className="p-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest pl-6">Keamanan</div>
                <MenuItem icon={Settings} label="Ubah Password" desc="Update kata sandi keamanan" />
                <MenuItem 
                    icon={LogOut} 
                    label="Keluar Aplikasi" 
                    danger 
                    onClick={() => {
                        if(window.confirm('Yakin ingin keluar?')) { logout(); navigate('/'); }
                    }} 
                />
           </div>

           <div className="text-center text-gray-300 text-xs font-bold tracking-widest uppercase mt-8">
               v2.0.1 (Stable)
           </div>

       </div>
    </div>
  );
}

export default Profile;
