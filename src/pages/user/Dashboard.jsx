import { Activity, ArrowRight, Calendar, Clock, CreditCard, LayoutDashboard, Plus, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoadingScreen from '../../components/shared/LoadingScreen';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [profileRes, historyRes] = await Promise.all([
        api.get('/premium/me'),
        api.get('/premium/history?page=1&page_size=5')
      ]);
      setProfile(profileRes.data);
      setHistory(historyRes.data.items || []);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
      setError('Gagal memuat data. Pastikan backend berjalan.');
    } finally {
      setLoading(false);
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
          onClick={fetchData} 
          className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  // Debug: Ensure profile is valid
  if (!profile) return null; 

  const subscription = profile.subscription;
  const planName = subscription?.plan?.name || "Gratis Terdaftar";
  const limit = profile.usage_limit || 10;
  const used = profile.usage_today || 0;
  // Ensure we don't divide by zero if limit is 0
  const usagePercent = limit > 0 ? Math.min((used / limit) * 100, 100) : 100;
  
  const isPro = subscription?.status === 'active';

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-28 md:pt-32">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">
              Selamat Datang, <span className="text-blue-600">{user?.name}</span> 👋
            </h1>
            <p className="text-gray-500 max-w-lg">
              Kelola pemeriksaan AI dan history Anda dengan mudah.
            </p>
          </div>
          <Link 
            to="/" 
            className="group flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 hover:shadow-xl hover:-translate-y-0.5"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            <span>Pemeriksaan Baru</span>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          
          {/* Usage Card */}
          <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-blue-100/60 transition-colors"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                  <Activity size={24} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  Reset Tiap Malam
                </span>
              </div>
              
              <div className="mb-5">
                <h3 className="text-gray-500 text-sm font-semibold mb-1">Penggunaan Harian</h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-gray-900 tracking-tight">{used}</span>
                  <span className="text-gray-400 font-medium text-lg">/ {limit}</span>
                </div>
              </div>

              <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ease-out shadow-sm ${usagePercent > 90 ? 'bg-red-500' : 'bg-blue-600'}`}
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2 text-right font-medium">{Math.round(usagePercent)}% Terpakai</p>
            </div>
          </div>

          {/* Plan Card */}
          <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/50 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-emerald-100/60 transition-colors"></div>
             
             <div className="relative z-10">
               <div className="flex justify-between items-start mb-6">
                 <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/80 text-emerald-600 flex items-center justify-center shadow-sm">
                   <CreditCard size={24} />
                 </div>
                 <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${isPro ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                   {isPro ? 'Aktif' : 'Basic'}
                 </span>
               </div>
               
               <div className="mb-5">
                 <h3 className="text-gray-500 text-sm font-semibold mb-1">Paket Saat Ini</h3>
                 <div className="text-2xl font-extrabold text-gray-900 mb-1 line-clamp-1 tracking-tight" title={planName}>{planName}</div>
                 {subscription ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 inline-block px-2 py-0.5 rounded-md">
                      <Calendar size={12} strokeWidth={2.5} />
                      Exp: {new Date(subscription.end_at).toLocaleDateString('id-ID')}
                    </div>
                 ) : (
                    <div className="text-xs text-gray-400 font-medium">Upgrade untuk fitur lebih</div>
                 )}
               </div>

               <Link to="/pricing" className="block w-full py-2.5 text-center rounded-xl bg-gray-50 text-gray-700 font-bold text-sm hover:bg-gray-100 hover:text-gray-900 transition-colors">
                 {isPro ? 'Kelola Paket' : 'Upgrade ke Pro'}
               </Link>
             </div>
          </div>

          {/* Account Card */}
          <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-indigo-100/60 transition-colors"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600 flex items-center justify-center shadow-sm">
                   <Shield size={24} />
                </div>
              </div>
              
              <h3 className="text-gray-500 text-sm font-semibold mb-4">Detail Akun</h3>
              
              <div className="space-y-3">
                 <div className="flex justify-between items-center py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-400 font-medium">Peran</span>
                    <span className="text-sm font-bold text-gray-900 capitalize">{user?.role}</span>
                 </div>
                 <div className="flex justify-between items-center py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-400 font-medium">Bergabung</span>
                    <span className="text-sm font-bold text-gray-900">
                      {new Date(user?.created_at || Date.now()).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}
                    </span>
                 </div>
                 <div className="flex justify-between items-center pt-1">
                    <span className="text-sm text-gray-400 font-medium">Total Cek</span>
                    <span className="text-sm font-bold text-gray-900">{history.length} Dokumen</span>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_2px_15px_rgb(0,0,0,0.02)] p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
               <div className="p-2.5 bg-gray-50 rounded-xl text-gray-500 border border-gray-100">
                  <Clock size={20} />
               </div>
               <h2 className="text-xl font-bold text-gray-900 tracking-tight">Aktivitas Terbaru</h2>
            </div>
            <Link to="/history" className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
              Lihat Semua
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {history.length > 0 ? (
            <div className="space-y-4">
              {history.map((item) => (
                <Link 
                  to={`/result/${item.check_id}`} 
                  key={item.check_id} 
                  className="group block bg-gray-50 hover:bg-white border border-transparent hover:border-blue-200 hover:shadow-lg hover:shadow-blue-50/50 rounded-2xl p-4 transition-all duration-300"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-5">
                      
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-sm shadow-sm shrink-0 transition-transform group-hover:scale-105 ${
                        item.ai_score > 50 ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      }`}>
                        {Math.round(item.ai_score || 0)}%
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-gray-900 font-bold text-lg group-hover:text-blue-600 transition-colors">
                             {item.word_count} Kata
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
                           <span>
                             {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                           </span>
                           <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                           <span className="flex items-center gap-1">
                             AI: <strong className={item.ai_score > 50 ? 'text-amber-600' : 'text-emerald-600'}>{Math.round(item.ai_score)}%</strong>
                           </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between md:justify-end gap-6 pl-20 md:pl-0">
                       <span className="md:hidden text-xs text-gray-400 font-medium">Lihat Detail</span>
                       <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-gray-300 border border-gray-100 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white group-hover:scale-110 transition-all shadow-sm">
                          <ArrowRight size={18} />
                       </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
             <div className="text-center py-16 bg-gray-50/80 rounded-3xl border border-dashed border-gray-200">
               <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-500 shadow-sm border border-gray-100">
                 <LayoutDashboard size={32} strokeWidth={1.5} />
               </div>
               <h3 className="text-gray-900 font-bold mb-1">Belum ada aktivitas</h3>
               <p className="text-gray-500 font-medium text-sm mb-6">Mulai pemeriksaan pertama Anda sekarang.</p>
               <Link to="/" className="inline-flex items-center justify-center px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all hover:shadow-lg shadow-blue-200">
                 Mulai Sekarang
               </Link>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
