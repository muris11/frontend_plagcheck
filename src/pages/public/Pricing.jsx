import { CheckCircle, Shield, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { publicApi } from '../../services/api';

function Pricing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = await publicApi.getPlans();
        const sorted = (Array.isArray(data) ? data : []).sort((a, b) => a.sort_order - b.sort_order);
        setPlans(sorted);
      } catch (err) {
        console.error('Failed to load plans', err);
        setError('Gagal memuat paket. Pastikan backend berjalan.');
      } finally {
        setLoading(false);
      }
    };
    loadPlans();
  }, []);

  const formatPrice = (price) => {
    if (price === 0) return 'Gratis';
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
  };

  const handleSubscribe = (plan) => {
    if (!user) {
      navigate(`/register?plan=${plan.id}&redirect=/checkout/${plan.id}`);
      return;
    }
    navigate(`/checkout/${plan.id}`);
  };

  const buildFeatures = (plan) => {
    if (Array.isArray(plan.features)) return plan.features;
    try {
        return JSON.parse(plan.features || '[]');
    } catch {
        return (plan.features || '').split('\n').filter(Boolean);
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-24 pb-32">
      <div className="container mx-auto px-4">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 pt-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-widest mb-4">
             <Zap size={14} fill="currentColor" />
             Upgrade Plan
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-6">
             Investasi Cerdas untuk Integritas Akademik
          </h1>
          <p className="text-xl text-gray-500 leading-relaxed">
             Dapatkan akses ke fitur analisis mendalam, deteksi AI tingkat lanjut, dan laporan komprehensif tanpa batas.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400 font-medium">Memuat paket langganan...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-red-100 max-w-lg mx-auto">
            <p className="text-red-500 font-bold mb-4">{error}</p>
            <button onClick={() => window.location.reload()} className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
                Coba Lagi
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto items-start">
            {plans.map((plan, i) => {
              const features = buildFeatures(plan);
              
              // Subscription Status Checks
              const currentSub = user?.subscription;
              const isActivePlan = currentSub?.plan?.id === plan.id;
              const isFreePlan = plan.price === 0;
              const isDefaultUserPlan = user && !currentSub && isFreePlan;
              const isCurrent = isActivePlan || isDefaultUserPlan;
              
              // "Recommended" Logic (e.g., middle plan or specifically named)
              const isRecommended = (plan.name === 'Basic' || i === 1) && !isCurrent;
              
              return (
                <div 
                  key={plan.id} 
                  className={`
                    relative flex flex-col p-8 rounded-[2rem] transition-all duration-300
                    ${isRecommended 
                        ? 'bg-gray-900 text-white shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] scale-105 z-10 border border-gray-800' 
                        : 'bg-white text-gray-900 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl border border-gray-100 z-0'
                    }
                  `}
                >
                  {isRecommended && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold uppercase tracking-widest py-1.5 px-4 rounded-full shadow-lg">
                          Paling Populer
                      </div>
                  )}

                  {isCurrent && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white text-xs font-bold uppercase tracking-widest py-1.5 px-4 rounded-full shadow-lg flex items-center gap-1">
                          <CheckCircle size={12} /> Paket Anda
                      </div>
                  )}
                  
                  <div className="mb-8">
                      <h3 className={`text-xl font-bold mb-2 ${isRecommended ? 'text-white' : 'text-gray-900'}`}>{plan.name}</h3>
                      <div className="flex items-baseline gap-1">
                        <span className={`text-4xl font-black tracking-tight ${isRecommended ? 'text-white' : 'text-gray-900'}`}>
                            {formatPrice(plan.price)}
                        </span>
                        {plan.price > 0 && (
                            <span className={`text-lg font-medium ${isRecommended ? 'text-gray-400' : 'text-gray-500'}`}>/bulan</span>
                        )}
                      </div>
                      <p className={`mt-4 text-sm font-medium leading-relaxed ${isRecommended ? 'text-gray-400' : 'text-gray-500'}`}>
                          {plan.description}
                      </p>
                  </div>

                  <hr className={`border-t mb-8 ${isRecommended ? 'border-gray-800' : 'border-gray-100'}`} />
                  
                  <ul className="space-y-4 mb-8 flex-1">
                    {features.map((feature, f) => (
                      <li key={f} className="flex items-start gap-3">
                        <div className={`mt-0.5 p-0.5 rounded-full ${isRecommended ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
                            <CheckCircle size={16} />
                        </div>
                        <span className={`text-sm font-medium ${isRecommended ? 'text-gray-300' : 'text-gray-600'}`}>
                            {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  
                  {isCurrent && currentSub && currentSub.end_at && !isFreePlan && (
                      <div className="mb-6 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-center">
                          <p className={`text-xs font-bold ${isRecommended ? 'text-green-400' : 'text-green-700'}`}>
                              Berlaku sampai: {new Date(currentSub.end_at).toLocaleDateString('id-ID')}
                          </p>
                      </div>
                  )}

                  <div className="mt-auto">
                    {isCurrent ? (
                        <button disabled className={`w-full py-4 rounded-xl font-bold text-sm transition-all cursor-default opacity-50 ${
                            isRecommended ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-400'
                        }`}>
                             Sedang Aktif
                        </button>
                    ) : (
                        <button 
                          onClick={() => handleSubscribe(plan)}
                          className={`w-full py-4 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 ${
                              isRecommended 
                              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20' 
                              : 'bg-gray-900 hover:bg-black text-white'
                          }`}
                        >
                          {plan.price === 0 ? 'Mulai Gratis' : 'Pilih Paket Ini'}
                        </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {/* Trust Elements */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto border-t border-gray-200 pt-16">
            <div className="text-center px-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600">
                    <Shield size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Aman & Terenkripsi</h3>
                <p className="text-gray-500 text-sm">Dokumen Anda diproses dengan enkripsi tingkat tinggi dan tidak kami bagikan.</p>
            </div>
            <div className="text-center px-4">
               <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-500">
                    <Zap size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Analisis Cepat</h3>
                <p className="text-gray-500 text-sm">Hasil pengecekan dalam hitungan detik dengan teknologi AI terbaru.</p>
            </div>
            <div className="text-center px-4">
               <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-green-500">
                    <CheckCircle size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Akurasi Tinggi</h3>
                <p className="text-gray-500 text-sm">Algoritma kami mendeteksi parafrase dan konten AI yang sulit dikenali.</p>
            </div>
        </div>

      </div>
    </div>
  );
}

export default Pricing;
