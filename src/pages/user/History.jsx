import { AlertCircle, ArrowRight, FileText, Search, Trash2 } from 'lucide-react';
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
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      loadHistory();
    }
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

  const handleDeleteAll = async () => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus SEMUA riwayat?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await premiumApi.deleteHistory();
      setChecks([]);
      setTotal(0);
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus riwayat.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteOne = async (e, checkId) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (!window.confirm('Hapus item ini?')) {
        return;
    }

    try {
        setChecks(prev => prev.filter(c => c.check_id !== checkId));
        setTotal(prev => prev - 1);
        await premiumApi.deleteCheck(checkId);
    } catch (err) {
        console.error("Gagal menghapus:", err);
        loadHistory();
    }
  };

  if (!authLoading && !user) return <Navigate to="/login" />;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'done': 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700">Selesai</span>;
      case 'failed': 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-700">Gagal</span>;
      case 'processing': 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-700 animate-pulse">Proses</span>;
      default: 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  const getScoreColor = (score) => {
    if (score < 20) return 'text-emerald-600';
    if (score < 50) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-28 md:pt-32">
      <div className="container mx-auto px-4 max-w-5xl">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Riwayat Pemeriksaan</h1>
            <p className="text-gray-500 text-sm mt-1">
               Total {total} dokumen tersimpan
            </p>
          </div>
          
          {checks.length > 0 && (
            <button 
              onClick={handleDeleteAll}
              disabled={isDeleting}
              className="text-red-500 hover:text-red-700 text-sm font-semibold hover:bg-red-50 px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
               {isDeleting ? 'Menghapus...' : 'Hapus Semua History'}
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 border border-red-100">
            <AlertCircle size={20} />
            <span className="font-medium text-sm">{error}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 animate-pulse h-24"></div>
            ))}
          </div>
        ) : checks.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-500">
              <Search size={24} />
            </div>
            <h3 className="text-gray-900 font-bold mb-2">Belum ada riwayat</h3>
            <p className="text-gray-500 text-sm mb-6">Mulai periksa dokumen pertama Anda.</p>
            <Link to="/" className="px-6 py-2 bg-gray-900 text-white font-bold rounded-lg text-sm hover:bg-gray-800 transition-colors">
              Buat Pemeriksaan
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {checks.map((check) => (
              <Link 
                key={check.check_id}
                to={`/result/${check.check_id}`}
                className="group block bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-100 hover:border-gray-200 transition-all p-4 relative"
              >
                <div className="flex items-center justify-between gap-4">
                    
                    {/* INFO */}
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                            <FileText size={20} />
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors text-sm md:text-base">
                                {check.filename || 'Dokumen Tanpa Judul'}
                            </h3>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                {getStatusBadge(check.status)}
                                <span>•</span>
                                <span>{new Date(check.created_at).toLocaleDateString('id-ID')}</span>
                                <span>•</span>
                                <span>{check.word_count || 0} Kata</span>
                            </div>
                        </div>
                    </div>

                    {/* SCORES - Desktop Only or condensed */}
                    {check.status === 'done' && (
                        <div className="hidden md:flex items-center gap-6 px-4 border-l border-gray-100 mx-4">
                            <div className="text-center">
                                <div className="text-[10px] font-bold text-gray-400 uppercase">AI Score</div>
                                <div className={`text-lg font-bold ${getScoreColor(check.ai_score)}`}>{check.ai_score?.toFixed(0)}%</div>
                            </div>
                            <div className="text-center">
                                <div className="text-[10px] font-bold text-gray-400 uppercase">Human</div>
                                <div className={`text-lg font-bold ${100 - (check.ai_score || 0) >= 80 ? 'text-emerald-600' : 'text-gray-500'}`}>{Math.round(100 - (check.ai_score || 0))}%</div>
                            </div>
                        </div>
                    )}

                    {/* ACTIONS */}
                    <div className="flex items-center gap-2">
                         <button
                            onClick={(e) => handleDeleteOne(e, check.check_id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Hapus"
                         >
                             <Trash2 size={16} />
                         </button>
                         <div className="p-2 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all">
                             <ArrowRight size={18} />
                         </div>
                    </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Simple Pagination */}
        {total > 20 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <button 
              className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-50 disabled:opacity-50"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Prev
            </button>
            <span className="text-sm font-medium text-gray-500 px-2">
              {page} / {Math.ceil(total / 20)}
            </span>
            <button 
              className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-50 disabled:opacity-50"
              onClick={() => setPage(p => p + 1)}
              disabled={page >= Math.ceil(total / 20)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
