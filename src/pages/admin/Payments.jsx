import { Check, Eye, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../services/api';

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProof, setSelectedProof] = useState(null); // URL for modal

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
      <div className="flex justify-center items-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Verifikasi Pembayaran</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error} <button onClick={fetchPayments} className="underline font-semibold ml-2">Coba lagi</button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
            <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Paket</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Info Bayar</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Bukti</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{p.user_email}</div>
                    <div className="text-xs text-gray-500">ID: {p.user_id}</div>
                    </td>
                    <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-800">
                            {p.plan_name}
                        </span>
                    </td>
                    <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">Rp {p.amount.toLocaleString('id-ID')}</div>
                        <div className="text-xs text-gray-500 uppercase tracking-wide">{p.method}</div>
                    </td>
                    <td className="px-6 py-4">
                        {p.proof_url ? (
                            <button 
                                onClick={() => setSelectedProof(getProofUrl(p.proof_url))}
                                className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium"
                            >
                                <Eye size={16} /> Lihat
                            </button>
                        ) : (
                            <span className="text-xs text-gray-400 italic">Tidak ada</span>
                        )}
                    </td>
                    <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center justify-center px-2.5 py-1 text-xs font-bold rounded-full uppercase tracking-wide
                        ${p.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                          p.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                          'bg-red-100 text-red-700'}`}>
                        {p.status}
                    </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                    {p.status === 'pending' && (
                        <div className="flex items-center justify-end gap-2">
                            <button
                            onClick={() => handleReview(p.id, 'approved')}
                            className="flex items-center justify-center w-8 h-8 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Approve"
                            >
                            <Check size={18} />
                            </button>
                            <button
                            onClick={() => handleReview(p.id, 'rejected')}
                            className="flex items-center justify-center w-8 h-8 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Reject"
                            >
                            <X size={18} />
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
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-3 text-gray-400">
                <Upload size={24} />
            </div>
            <p className="text-gray-500 font-medium">Belum ada data pembayaran.</p>
          </div>
        )}
      </div>

      {/* Modal Proof Viewer */}
      {selectedProof && (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 transition-opacity"
            onClick={() => setSelectedProof(null)}
        >
            <div className="relative max-w-4xl max-h-[90vh] w-full bg-white rounded-lg overflow-hidden shadow-2xl flex flex-col">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white">
                    <h3 className="font-semibold text-gray-900">Bukti Pembayaran</h3>
                    <button 
                        onClick={() => setSelectedProof(null)}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                    >
                        <X size={24} />
                    </button>
                </div>
                <div className="flex-1 overflow-auto bg-gray-100 p-4 flex items-center justify-center">
                    {selectedProof.toLowerCase().endsWith('.pdf') ? (
                         <iframe 
                            src={selectedProof} 
                            className="w-full h-[70vh] rounded bg-white shadow-sm" 
                            title="Bukti PDF"
                        />
                    ) : (
                        <img 
                            src={selectedProof} 
                            alt="Bukti Transfer" 
                            className="max-w-full max-h-[70vh] rounded shadow-sm object-contain" 
                        />
                    )}
                </div>
                <div className="p-4 bg-white border-t border-gray-100 flex justify-end">
                     <a 
                        href={selectedProof} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-blue-600 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                    >
                        Buka di tab baru
                     </a>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default AdminPayments;
