import { ArrowRight, Clock, FileText, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { premiumApi } from '../../services/api';

function History() {
  const { user, loading: authLoading } = useAuth();
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (user) loadHistory();
  }, [user, page]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await premiumApi.getHistory(page, 20);
      setChecks(data.items);
      setTotal(data.total);
    } catch (err) {
      setError('Gagal memuat riwayat');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOne = async (e, checkId) => {
    e.preventDefault(); e.stopPropagation();
    if (!window.confirm('Hapus item ini?')) return;
    try {
        setChecks(prev => prev.filter(c => c.check_id !== checkId));
        await premiumApi.deleteCheck(checkId);
    } catch (err) {
        loadHistory();
    }
  };

  if (!authLoading && !user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-surface-50 pb-20 pt-28 md:pt-36">
      <div className="container mx-auto px-4 max-w-4xl">
        
        <div className="flex items-end justify-between mb-8">
            <div>
                 <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-1">Arsip Dokumen</h1>
                 <p className="text-gray-500 font-medium">Semua dokumen yang pernah Anda periksa tersimpan di sini.</p>
            </div>
            {checks.length > 0 && (
                <div className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-gray-500 shadow-sm border border-gray-100">
                    Total {total} File
                </div>
            )}
        </div>

        {loading ? (
           <div className="space-y-4">
               {[1,2,3].map(i => <div key={i} className="h-24 bg-white rounded-2xl animate-pulse" />)}
           </div>
        ) : checks.length === 0 ? (
           <div className="text-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100">
               <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mx-auto mb-4">
                   <Clock size={32} />
               </div>
               <h3 className="text-lg font-bold text-gray-900">Arsip Kosong</h3>
               <p className="text-gray-500 mb-6">Anda belum melakukan pemeriksaan apapun.</p>
               <Link to="/" className="px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black">Buat Baru</Link>
           </div>
        ) : (
           <div className="space-y-4">
               {checks.map((item) => {
                   const score = Math.round(item.ai_score || 0);
                   const isAi = score > 50;
                   return (
                       <Link 
                         key={item.check_id} 
                         to={`/result/${item.check_id}`}
                         className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-3xl border border-gray-100 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/5 transition-all duration-300"
                       >
                           <div className="flex items-center gap-5">
                               <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black text-sm shrink-0 ${isAi ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                   <span>{score}%</span>
                                   <span className="text-[9px] uppercase font-bold opacity-60">AI</span>
                               </div>
                               <div>
                                   <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1 text-lg">
                                       {item.filename || 'Tanpa Judul'}
                                   </h3>
                                   <div className="flex items-center gap-3 text-xs font-bold text-gray-400 mt-1">
                                       <span className="flex items-center gap-1"><Clock size={12} /> {new Date(item.created_at).toLocaleDateString()}</span>
                                       <span className="w-1 h-1 rounded-full bg-gray-300" />
                                       <span className="flex items-center gap-1"><FileText size={12} /> {item.word_count || 0} Kata</span>
                                   </div>
                               </div>
                           </div>

                           <div className="flex items-center justify-between md:justify-end gap-4 pl-20 md:pl-0">
                                <button 
                                    onClick={(e) => handleDeleteOne(e, item.check_id)}
                                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                                <div className="p-2 bg-gray-50 rounded-xl text-gray-400 group-hover:bg-primary-600 group-hover:text-white transition-all">
                                    <ArrowRight size={18} />
                                </div>
                           </div>
                       </Link>
                   );
               })}
           </div>
        )}
        
        {/* Pagination Trigger (Hidden for simplicity in this implementation) */}
        {total > 20 && (
             <div className="text-center mt-8">
                 <button onClick={() => setPage(p => p+1)} className="text-primary-600 font-bold hover:underline">Muat Lebih Banyak</button>
             </div>
        )}

      </div>
    </div>
  );
}

export default History;
