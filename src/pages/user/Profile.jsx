import {
    Activity,
    AtSign,
    Calendar,
    Check,
    ChevronRight,
    Crown,
    Edit3,
    Key,
    LogOut,
    Mail,
    Shield,
    Sparkles,
    User,
    X,
    Zap
} from 'lucide-react';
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
  const [error, setError] = useState('');
  
  // Edit mode states
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);
  
  // Password change states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/premium/me');
      setProfile(res.data);
      setEditName(res.data.user?.name || '');
    } catch (err) {
      console.error('Failed to load profile', err);
      setError('Gagal memuat profil. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveName = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      await api.patch('/premium/profile', { name: editName.trim() });
      await fetchProfile();
      setEditMode(false);
    } catch (err) {
      console.error('Failed to update name', err);
      alert('Gagal menyimpan nama. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);
    
    if (passwords.new !== passwords.confirm) {
      setPasswordError('Konfirmasi password tidak cocok.');
      return;
    }
    if (passwords.new.length < 6) {
      setPasswordError('Password baru minimal 6 karakter.');
      return;
    }
    
    try {
      await api.post('/auth/change-password', {
        current_password: passwords.current,
        new_password: passwords.new
      });
      setPasswordSuccess(true);
      setPasswords({ current: '', new: '', confirm: '' });
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordSuccess(false);
      }, 2000);
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Gagal mengubah password.');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Apakah Anda yakin ingin keluar?')) {
      logout();
      navigate('/');
    }
  };

  if (loading) {
    return <LoadingScreen fullScreen={false} />;
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center pt-28">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
          <Shield size={32} />
        </div>
        <p className="text-gray-800 font-semibold text-lg mb-2">Terjadi Kesalahan</p>
        <p className="text-gray-500 mb-6">{error}</p>
        <button 
          onClick={fetchProfile} 
          className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!profile) return null;

  const subscription = profile.subscription;
  const planName = subscription?.plan?.name || 'Gratis';
  const isPro = subscription?.status === 'active';
  const memberSince = new Date(profile.user?.created_at || Date.now()).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-28 md:pt-32 relative overflow-hidden">
      {/* Background Elements matching Home Page */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-50 to-transparent pointer-events-none" />
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-sky-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-indigo-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 max-w-5xl relative z-10">
        
        {/* Profile Header Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 overflow-hidden mb-10 hover:shadow-[0_8px_40px_rgb(0,0,0,0.06)] transition-all duration-500">
          {/* Cover Gradient */}
          <div className="h-48 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 relative overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
             <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-white/10 rounded-full blur-2xl"></div>
             <div className="absolute -top-10 -left-10 w-64 h-64 bg-cyan-500/30 rounded-full blur-2xl"></div>
             
            {isPro && (
              <div className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white text-sm font-bold border border-white/20 shadow-lg">
                <Crown size={16} className="text-amber-300" />
                <span className="tracking-wide">PREMIUM MEMBERSHIP</span>
              </div>
            )}
          </div>
          
          {/* Profile Info */}
          <div className="px-8 md:px-12 pb-10 -mt-20">
            <div className="flex flex-col md:flex-row gap-8 items-start">
                
                {/* Avatar */}
                <div className="relative group">
                    <div className="w-40 h-40 rounded-[2rem] bg-gradient-to-br from-white to-gray-50 flex items-center justify-center shadow-2xl border-[6px] border-white transform rotate-[-2deg] group-hover:rotate-0 transition-all duration-300">
                        <span className="text-6xl font-black bg-gradient-to-br from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                            {profile.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                    </div>
                </div>
                
                {/* Info Text */}
                <div className="flex-1 pt-20 md:pt-24 w-full">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        
                        <div className="space-y-3">
                            {/* Name Edit */}
                            {editMode ? (
                                <div className="flex items-center gap-3">
                                    <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="text-3xl font-bold text-gray-900 bg-white border-2 border-blue-100 rounded-xl px-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all w-full md:w-auto"
                                    autoFocus
                                    />
                                    <div className="flex gap-2">
                                        <button 
                                        onClick={handleSaveName}
                                        disabled={saving}
                                        className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 shadow-md hover:shadow-lg transition-all"
                                        >
                                            <Check size={20} />
                                        </button>
                                        <button 
                                        onClick={() => { setEditMode(false); setEditName(profile.user?.name || ''); }}
                                        className="p-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-all"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-4 group">
                                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">
                                        {profile.user?.name?.split(' ')[0]} <span className="text-gray-400 font-medium">{profile.user?.name?.split(' ').slice(1).join(' ')}</span>
                                    </h1>
                                    <button 
                                        onClick={() => setEditMode(true)}
                                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
                                    >
                                        <Edit3 size={18} />
                                    </button>
                                </div>
                            )}
                            
                            {/* Meta Badges */}
                            <div className="flex flex-wrap gap-3">
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100 text-sm font-medium text-gray-600">
                                    <Mail size={14} className="text-gray-400" />
                                    {profile.user?.email}
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100 text-sm font-medium text-gray-600">
                                    <Calendar size={14} className="text-gray-400" />
                                    Member sejak {memberSince}
                                </div>
                            </div>
                        </div>

                         {/* Subscription Badge */}
                         <div className={`px-6 py-4 rounded-2xl flex items-center gap-4 border shadow-sm ${
                            isPro 
                            ? 'bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-100' 
                            : 'bg-white border-gray-100'
                        }`}>
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                isPro ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'
                            }`}>
                                {isPro ? <Crown size={24} /> : <User size={24} />}
                            </div>
                            <div>
                                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Paket Saat Ini</div>
                                <div className={`text-lg font-black ${isPro ? 'text-indigo-600' : 'text-gray-900'}`}>{planName}</div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 hover:border-blue-200 transition-colors group">
            <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                    <Activity size={24} />
                </div>
                {profile.usage_today >= profile.usage_limit && (
                     <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-lg">Limit</span>
                )}
            </div>
            <div className="text-4xl font-black text-gray-900 mb-1">{profile.usage_today || 0}</div>
            <div className="text-sm font-medium text-gray-500">Pemeriksaan Hari Ini</div>
            
            <div className="mt-4 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ width: `${Math.min(((profile.usage_today || 0) / (profile.usage_limit || 10)) * 100, 100)}%` }}
                ></div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 hover:border-indigo-200 transition-colors group">
            <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                    <Zap size={24} />
                </div>
            </div>
            <div className="text-4xl font-black text-gray-900 mb-1">{profile.usage_limit || 10}</div>
            <div className="text-sm font-medium text-gray-500">Limit Harian</div>
            <div className="mt-4 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg inline-block">
                Reset setiap 00:00 WIB
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 hover:border-cyan-200 transition-colors group">
            <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-cyan-50 rounded-2xl flex items-center justify-center text-cyan-600 group-hover:scale-110 transition-transform">
                    <Shield size={24} />
                </div>
            </div>
            <div className="text-4xl font-black text-gray-900 mb-1">{profile.total_checks || 0}</div>
            <div className="text-sm font-medium text-gray-500">Total Pemeriksaan</div>
            <div className="mt-4 text-xs font-medium text-cyan-600 bg-cyan-50 px-3 py-1 rounded-lg inline-block">
                Sejak bergabung
            </div>
          </div>
        </div>

        {/* Setting Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Setting Menu */}
            <div className="md:col-span-8 bg-white rounded-[2.5rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 p-8">
                 <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Sparkles size={20} className="text-blue-500" />
                    Pengaturan & Menu
                 </h2>
                 
                 <div className="space-y-4">
                     {/* Items */}
                     {[
                         { icon: Key, title: 'Ubah Password', desc: 'Perbarui kata sandi akun Anda demi keamanan', action: () => setShowPasswordModal(true), color: 'text-blue-600', bg: 'bg-blue-50' },
                         { icon: Crown, title: 'Langganan & Billing', desc: isPro ? 'Kelola langganan aktif Anda' : 'Upgrade ke Premium untuk fitur lebih', link: '/pricing', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                         { icon: AtSign, title: 'Riwayat Deteksi', desc: 'Lihat arsip dokumen yang pernah diperiksa', link: '/history', color: 'text-cyan-600', bg: 'bg-cyan-50' },
                     ].map((item, idx) => {
                         const Content = (
                            <>
                                <div className={`w-14 h-14 ${item.bg} rounded-2xl flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform duration-300`}>
                                    <item.icon size={26} />
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="font-bold text-gray-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">{item.title}</div>
                                    <div className="text-sm text-gray-500 font-medium">{item.desc}</div>
                                </div>
                                <div className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center text-gray-400 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all">
                                    <ChevronRight size={20} />
                                </div>
                            </>
                         );

                         if (item.link) {
                             return (
                                 <Link key={idx} to={item.link} className="flex items-center gap-6 p-4 rounded-3xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group">
                                     {Content}
                                 </Link>
                             );
                         }
                         
                         return (
                            <button key={idx} onClick={item.action} className="w-full flex items-center gap-6 p-4 rounded-3xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group">
                                {Content}
                            </button>
                         );
                     })}
                 </div>
            </div>

            {/* Logout Sidebar */}
            <div className="md:col-span-4">
                 <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-[2.5rem] p-8 text-center h-full flex flex-col justify-center items-center border border-red-100">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-red-500 shadow-xl shadow-red-100 mb-6">
                        <LogOut size={32} className="ml-1" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Ingin Keluar?</h3>
                    <p className="text-gray-500 text-sm mb-8 px-4">
                        Anda harus login kembali untuk mengakses fitur premium PlagCheck.
                    </p>
                    <button 
                        onClick={handleLogout}
                        className="w-full py-4 bg-white text-red-600 font-bold rounded-2xl shadow-lg shadow-red-100 hover:shadow-xl hover:-translate-y-1 transition-all border border-red-50"
                    >
                        Keluar Sekarang
                    </button>
                 </div>
            </div>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center border-t border-gray-100 pt-8 pb-8">
             <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-xs">P</div>
                <span className="font-bold text-gray-900">PlagCheck</span>
             </div>
             <p className="text-gray-400 text-xs font-medium">
                &copy; {new Date().getFullYear()} PlagCheck Intelligence. All rights reserved.
             </p>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-md">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Ubah Password</h3>
              <button 
                onClick={() => { setShowPasswordModal(false); setPasswordError(''); setPasswordSuccess(false); }}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleChangePassword} className="p-8 space-y-5">
              {passwordSuccess && (
                <div className="p-4 bg-green-50 text-green-700 rounded-xl text-sm font-bold flex items-center gap-2 border border-green-100">
                  <Check size={18} />
                  Password berhasil diubah!
                </div>
              )}
              {passwordError && (
                <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm font-bold border border-red-100">
                  {passwordError}
                </div>
              )}
              
              <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Password Saat Ini</label>
                    <input
                      type="password"
                      value={passwords.current}
                      onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Password Baru</label>
                    <input
                      type="password"
                      value={passwords.new}
                      onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Konfirmasi Password</label>
                    <input
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium"
                      required
                    />
                  </div>
              </div>
              
              <button
                type="submit"
                className="w-full py-4 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition-all shadow-lg shadow-gray-200 hover:shadow-xl hover:-translate-y-0.5"
              >
                Simpan Password Baru
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
