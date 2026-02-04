import { CheckCircle, FileText, Loader, Search, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../services/api';

function AdminCorpus() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const { data } = await api.get('/admin/corpus');
      const items = Array.isArray(data) ? data : (data?.items || []);
      setDocuments(items);
      setError('');
    } catch (err) {
      console.error('Failed to load corpus', err);
      setError('Gagal memuat dokumen korpus.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files.length) return;
    
    setUploading(true);

    try {
      const uploads = Array.from(files).map((file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', file.name);
        return api.post('/admin/corpus', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      });
      await Promise.all(uploads);
      fetchDocuments();
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal mengunggah dokumen');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus dokumen ini?')) return;
    try {
      await api.delete(`/admin/corpus/${id}`);
      fetchDocuments();
    } catch (err) {
      alert('Gagal menghapus dokumen');
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
        <div className="flex flex-col justify-center items-center py-20 h-96">
          <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <span className="text-gray-400 font-medium">Memuat data korpus...</span>
        </div>
      );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Manajemen Korpus</h1>
            <p className="text-slate-500 mt-1">Database dokumen pembanding untuk deteksi plagiarisme</p>
        </div>
        
        <label className={`
            group flex items-center gap-3 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 cursor-pointer transition-all shadow-lg shadow-indigo-600/20 hover:-translate-y-0.5
            ${uploading ? 'opacity-70 pointer-events-none' : ''}
        `}>
          {uploading ? (
            <>
              <Loader size={20} className="animate-spin" /> Mengunggah...
            </>
          ) : (
            <>
              <Upload size={20} /> Unggah Dokumen
            </>
          )}
          <input type="file" multiple accept=".txt,.pdf,.docx" onChange={handleUpload} className="hidden" disabled={uploading} />
        </label>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:max-w-md">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    placeholder="Cari dokumen..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900"
                />
            </div>
            <div className="text-sm font-bold text-slate-400">
                Total: {filteredDocs.length} Dokumen
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full">
            <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Judul Dokumen</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Tipe File</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status Indexing</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Diunggah Pada</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Aksi</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                             <FileText size={20} />
                        </div>
                        <div>
                             <div className="font-bold text-slate-900 max-w-xs truncate">{doc.title || 'Tanpa Judul'}</div>
                             <div className="text-xs text-slate-400 font-mono mt-0.5">ID: {doc.id}</div>
                        </div>
                    </div>
                    </td>
                    <td className="px-6 py-4">
                        <span className="font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded text-xs uppercase tracking-wide">
                            {doc.source_type}
                        </span>
                    </td>
                    <td className="px-6 py-4">
                    {doc.is_active ? (
                        <div className="flex items-center gap-2 text-emerald-600 text-sm font-bold">
                            <CheckCircle size={16} /> Indexed
                        </div>
                    ) : (
                         <div className="flex items-center gap-2 text-amber-600 text-sm font-bold">
                            <Loader size={16} className="animate-spin" /> Processing
                        </div>
                    )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-medium text-sm">
                        {new Date(doc.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                    <button 
                        onClick={() => handleDelete(doc.id)} 
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        title="Hapus Dokumen"
                    >
                        <Trash2 size={18} />
                    </button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>

        {filteredDocs.length === 0 && !loading && (
          <div className="p-16 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <FileText size={40} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Tidak ada dokumen</h3>
            <p className="text-slate-500 mt-1">Coba cari dengan kata kunci lain atau unggah dokumen baru.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminCorpus;
