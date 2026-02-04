import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, Filter, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../services/api';

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProof, setSelectedProof] = useState(null); 

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const { data } = await api.get('/admin/payments');
      setPayments(data);
      setError('');
    } catch (err) {
      console.error('Failed to load payments', err);
      setError('Gagal memuat pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id, status) => {
    try {
      if (!window.confirm(`Yakin ingin ${status === 'approved' ? 'menyetujui' : 'menolak'} pembayaran ini?`)) return;
      await api.put(`/admin/payments/${id}`, { status });
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal memproses pembayaran');
    }
  };

  const getProofUrl = (url) => {
    if (!url) return null;
    return `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${url}`;
  };

  if (loading) {
     return (
        <div className="flex flex-col justify-center items-center py-20 h-96">
          <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <span className="text-gray-400 font-medium">Memuat data transaksi...</span>
        </div>
      );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Verifikasi Pembayaran</h1>
        <p className="text-slate-500 mt-1">Konfirmasi bukti transfer manual dari user</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl flex items-center justify-between">
            <span className="font-medium">{error}</span>
            <button onClick={fetchPayments} className="underline font-bold hover:text-red-800">Coba lagi</button>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-500 font-bold text-sm bg-slate-50 px-4 py-2 rounded-lg">
                <Filter size={16} /> 
                Filter Status: Semua
            </div>
            <div className="text-sm font-bold text-slate-400">
                Total: {payments.length} Transaksi
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full">
            <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">User Info</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Detail Paket</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Jumlah & Metode</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Bukti Bayar</th>
                    <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Aksi</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                <tr key={p.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">{p.user_email}</div>
                        <div className="text-xs font-mono text-slate-400 mt-0.5">ID: {p.user_id}</div>
                    </td>
                    <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700">
                            {p.plan_name}
                        </span>
                    </td>
                    <td className="px-6 py-4">
                        <div className="font-black text-slate-900">Rp {p.amount.toLocaleString('id-ID')}</div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-0.5">{p.method}</div>
                    </td>
                    <td className="px-6 py-4">
                        {p.proof_url ? (
                            <button 
                                onClick={() => setSelectedProof(getProofUrl(p.proof_url))}
                                className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                                <Eye size={16} /> Lihat
                            </button>
                        ) : (
                            <span className="text-xs font-bold text-slate-300 italic">Kosong</span>
                        )}
                    </td>
                    <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center justify-center px-3 py-1 text-xs font-black rounded-lg uppercase tracking-wide border
                        ${p.status === 'pending' ? 'bg-amber-100 text-amber-700 border-amber-200' : 
                          p.status === 'approved' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 
                          'bg-red-100 text-red-700 border-red-200'}`}>
                        {p.status}
                    </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                    {p.status === 'pending' && (
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => handleReview(p.id, 'approved')}
                                className="flex items-center justify-center p-2 text-emerald-600 hover:bg-emerald-100 rounded-xl transition-colors"
                                title="Terima Pembayaran"
                            >
                                <Check size={20} strokeWidth={3} />
                            </button>
                            <button
                                onClick={() => handleReview(p.id, 'rejected')}
                                className="flex items-center justify-center p-2 text-red-500 hover:bg-red-100 rounded-xl transition-colors"
                                title="Tolak Pembayaran"
                            >
                                <X size={20} strokeWidth={3} />
                            </button>
                        </div>
                    )}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>

        {payments.length === 0 && !loading && (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                <Upload size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Belum ada transaksi</h3>
            <p className="text-slate-500 mt-1">Data pembayaran akan muncul di sini</p>
          </div>
        )}
      </div>

      {/* Modal Proof Viewer */}
      <AnimatePresence>
      {selectedProof && (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4"
            onClick={() => setSelectedProof(null)}
        >
            <motion.div 
                initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                className="relative max-w-4xl max-h-[90vh] w-full bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
                    <h3 className="font-bold text-slate-900 text-lg">Bukti Pembayaran</h3>
                    <button 
                        onClick={() => setSelectedProof(null)}
                        className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>
                <div className="flex-1 overflow-auto bg-slate-100 p-8 flex items-center justify-center">
                    {selectedProof.toLowerCase().endsWith('.pdf') ? (
                         <iframe 
                            src={selectedProof} 
                            className="w-full h-[70vh] rounded-xl bg-white shadow-lg" 
                            title="Bukti PDF"
                        />
                    ) : (
                        <img 
                            src={selectedProof} 
                            alt="Bukti Transfer" 
                            className="max-w-full max-h-[70vh] rounded-lg shadow-lg object-contain bg-white" 
                        />
                    )}
                </div>
                <div className="p-4 bg-white border-t border-slate-100 flex justify-between items-center">
                     <span className="text-xs font-bold text-slate-400 uppercase">Lampiran File</span>
                     <a 
                        href={selectedProof} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        Buka Original
                     </a>
                </div>
            </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

export default AdminPayments;
