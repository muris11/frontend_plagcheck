import { FileText, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../services/api';

function AdminCorpus() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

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

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => { setLoading(true); fetchDocuments(); }} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg">Coba Lagi</button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Korpus</h1>
        <label className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 cursor-pointer">
          {uploading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Mengunggah...
            </>
          ) : (
            <>
              <Upload size={18} /> Unggah Dokumen
            </>
          )}
          <input type="file" multiple accept=".txt,.pdf,.docx" onChange={handleUpload} className="hidden" disabled={uploading} />
        </label>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Judul</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Tipe</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Ditambahkan</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {documents.map((doc) => (
              <tr key={doc.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <FileText size={20} className="text-gray-400" />
                    <span className="font-medium text-gray-900">{doc.title || 'Tanpa Judul'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{doc.source_type}</td>
                <td className="px-6 py-4">
                  {doc.is_active ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700">
                      Aktif
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-amber-100 text-amber-700">
                      Nonaktif
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-gray-500">{new Date(doc.created_at).toLocaleDateString('id-ID')}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(doc.id)} className="p-2 text-gray-400 hover:text-red-500">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {documents.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <FileText size={48} className="mx-auto mb-4 opacity-30" />
            <p>Belum ada dokumen dalam korpus.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminCorpus;
