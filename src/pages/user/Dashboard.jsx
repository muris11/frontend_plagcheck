import { Activity, ArrowRight, Clock, CreditCard, LayoutDashboard, Plus, Shield, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoadingScreen from '../../components/shared/LoadingScreen';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// Simple Donut Chart Component
const DonutChart = ({ value, max, color, size = 120, strokeWidth = 10 }) => {
    const radius = size / 2 - strokeWidth;
    const circumference = 2 * Math.PI * radius;
    const percentage = max > 0 ? value / max : 0;
    const strokeDashoffset = circumference - percentage * circumference;

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    className="text-gray-100"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-gray-900">{value}</span>
                <span className="text-xs font-bold text-gray-400 uppercase">of {max}</span>
            </div>
        </div>
    );
};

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
      setError('Gagal memuat data. Periksa koneksi internet Anda.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingScreen fullScreen={false} />;

  // Data processing
  const subscription = profile?.subscription;
  const planName = subscription?.plan?.name || "Gratis";
  const limit = profile?.usage_limit || 10;
  const used = profile?.usage_today || 0;
  const isPro = subscription?.status === 'active';

  return (
    <div className="min-h-screen bg-surface-50 pb-24 pt-28 md:pt-36">
      
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-primary-50/50 to-transparent pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight mb-2">
              Halo, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">{user?.name}</span> 👋
            </h1>
            <p className="text-gray-500 font-medium text-lg">
              Berikut ringkasan aktivitas plagiarisme Anda hari ini.
            </p>
          </div>
          <Link 
            to="/" 
            className="group flex items-center justify-center gap-3 px-6 py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl shadow-gray-200 hover:shadow-2xl hover:-translate-y-1"
          >
            <div className="bg-white/20 p-1 rounded-lg">
                <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
            </div>
            <span>Pemeriksaan Baru</span>
          </Link>
        </div>

        {error && (
            <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl font-bold flex items-center gap-3 border border-red-100">
                <Shield size={20} /> {error}
            </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-12">
          
          {/* USAGE CARD (Large) */}
          <div className="md:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden flex flex-col justify-between group hover:border-primary-100 transition-colors">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Activity size={120} />
            </div>
            
            <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-1">Limit Harian</h3>
                   <div className="text-2xl font-black text-gray-900">Penggunaan</div>
                </div>
                <div className="bg-primary-50 text-primary-600 px-3 py-1 rounded-full text-xs font-bold">
                    Reset 00:00
                </div>
            </div>

            <div className="flex items-center gap-8">
                <DonutChart value={used} max={limit} color="#3b82f6" />
                <div className="flex-1">
                    <div className="mb-4">
                        <div className="text-sm text-gray-500 font-medium mb-1">Sisa Kuota</div>
                        <div className="text-3xl font-black text-gray-900">{Math.max(0, limit - used)} <span className="text-sm text-gray-400 font-bold">Dokumen</span></div>
                    </div>
                    {used >= limit && (
                        <div className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded inline-block">
                            Limit Tercapai
                        </div>
                    )}
                </div>
            </div>
          </div>

          {/* PLAN CARD */}
          <div className="md:col-span-4 bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200 relative overflow-hidden flex flex-col justify-between group">
             <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors" />
             
             <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm">
                        <CreditCard size={20} className="text-blue-300" />
                    </div>
                    <span className="font-bold text-gray-300 text-sm uppercase tracking-wide">Status Paket</span>
                </div>

                <div className="mb-6">
                    <h2 className="text-3xl font-black text-white mb-1 tracking-tight">{planName}</h2>
                    {isPro ? (
                         <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                             <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                             Aktif sampai {new Date(subscription.end_at).toLocaleDateString('id-ID')}
                         </div>
                    ) : (
                        <p className="text-gray-400 text-sm">Upgrade untuk fitur premium</p>
                    )}
                </div>

                <Link to="/pricing" className="block w-full py-3.5 bg-white text-gray-900 text-center font-bold rounded-xl hover:bg-gray-100 transition-colors">
                    {isPro ? 'Kelola Langganan' : 'Upgrade Sekarang'}
                </Link>
             </div>
          </div>

          {/* QUICK STATS (Stacked) */}
          <div className="md:col-span-3 flex flex-col gap-6">
             <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex-1 flex flex-col justify-center items-center text-center hover:border-indigo-100 transition-colors">
                 <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-3">
                     <Shield size={24} />
                 </div>
                 <div className="text-3xl font-black text-gray-900">{profile?.total_checks || 0}</div>
                 <div className="text-xs font-bold text-gray-400 uppercase tracking-wide">Total Cek</div>
             </div>
             <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex-1 flex flex-col justify-center items-center text-center hover:border-amber-100 transition-colors">
                 <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-3">
                     <Zap size={24} />
                 </div>
                 <div className="text-3xl font-black text-gray-900">{history.length}</div>
                 <div className="text-xs font-bold text-gray-400 uppercase tracking-wide">Minggu Ini</div>
             </div>
          </div>
        </div>

        {/* Activity Section */}
        <div>
           <div className="flex items-center justify-between mb-6 px-1">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Clock size={20} className="text-gray-400" />
                  Riwayat Terbaru
              </h2>
              <Link to="/history" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 group">
                 Lihat Semua <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
           </div>

           {history.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {history.map((item) => {
                      const score = Math.round(item.ai_score || 0);
                      const isHighAi = score > 50;
                      return (
                        <Link 
                            to={`/result/${item.check_id}`} 
                            key={item.check_id}
                            className="bg-white p-5 rounded-3xl border border-gray-100 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/5 transition-all duration-300 group flex flex-col"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`px-3 py-1 rounded-full text-xs font-bold border ${isHighAi ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                    {isHighAi ? 'AI Detected' : 'Human Written'}
                                </div>
                                <div className="text-xs text-gray-400 font-semibold bg-gray-50 px-2 py-1 rounded-lg">
                                    {new Date(item.created_at).toLocaleDateString()}
                                </div>
                            </div>

                            <h3 className="font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors">
                                {item.filename || 'Dokumen Tanpa Judul'}
                            </h3>
                            <p className="text-sm text-gray-500 mb-6 font-medium">
                                {item.word_count} Kata
                            </p>

                            <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-gray-400 font-bold uppercase">AI Score</span>
                                    <span className={`text-2xl font-black ${isHighAi ? 'text-amber-500' : 'text-emerald-500'}`}>{score}%</span>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-primary-600 group-hover:text-white transition-all">
                                    <ArrowRight size={18} />
                                </div>
                            </div>
                        </Link>
                      );
                  })}
               </div>
           ) : (
                <div className="bg-white rounded-3xl border-2 border-dashed border-gray-100 p-12 text-center">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mx-auto mb-4">
                        <LayoutDashboard size={32} />
                    </div>
                    <h3 className="text-gray-900 font-bold mb-1">Belum ada pemeriksaan</h3>
                    <p className="text-gray-500 text-sm">Mulai periksa dokumen pertama Anda sekarang.</p>
                </div>
           )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
