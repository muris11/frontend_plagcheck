import { Edit, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../services/api';

function AdminPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    max_words_per_check: 5000,
    monthly_checks: 100,
    duration_months: 1,
    description: '',
    features: '',
    can_export_pdf: true,
    is_active: true,
    sort_order: 0
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const { data } = await api.get('/admin/plans');
      setPlans(data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch plans', err);
      setError('Gagal memuat paket.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const featuresValue = (formData.features || '').trim();
      const featuresList = featuresValue
        ? featuresValue.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
        : [];
      const featuresJson = featuresList.length > 0 ? JSON.stringify(featuresList) : null;
      if (featuresJson && featuresJson.length > 1000) {
        alert('Fitur terlalu panjang. Maks 1000 karakter.');
        return;
      }
      const descriptionValue = (formData.description || '').trim();
      if (descriptionValue.length > 255) {
        alert('Deskripsi terlalu panjang. Maks 255 karakter.');
        return;
      }
      const payload = {
        ...formData,
        price: Number(formData.price) || 0,
        max_words_per_check: Number(formData.max_words_per_check) || 0,
        monthly_checks: Number(formData.monthly_checks) || 0,
        duration_months: Number(formData.duration_months) || 1,
        sort_order: Number(formData.sort_order) || 0,
        description: descriptionValue || null,
        features: featuresJson
      };

      if (editingPlan) {
        await api.put(`/admin/plans/${editingPlan.id}`, payload);
      } else {
        await api.post('/admin/plans', payload);
      }
      setShowModal(false);
      setEditingPlan(null);
      fetchPlans();
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal menyimpan paket');
    }
  };

  const handleEdit = (plan) => {
    let parsedFeatures = '';
    if (plan.features) {
      try {
        const parsed = JSON.parse(plan.features);
        if (Array.isArray(parsed)) parsedFeatures = parsed.join('\n');
        else parsedFeatures = String(plan.features);
      } catch {
        parsedFeatures = String(plan.features);
      }
    }
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      price: plan.price,
      max_words_per_check: plan.max_words_per_check,
      monthly_checks: plan.monthly_checks,
      duration_months: plan.duration_months,
      description: plan.description || '',
      features: parsedFeatures,
      can_export_pdf: plan.can_export_pdf,
      is_active: plan.is_active,
      sort_order: plan.sort_order
    });
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingPlan(null);
    setFormData({
      name: '',
      price: 0,
      max_words_per_check: 5000,
      monthly_checks: 100,
      duration_months: 1,
      description: '',
      features: '',
      can_export_pdf: true,
      is_active: true,
      sort_order: 0
    });
    setShowModal(true);
  };

  const handleDelete = async (planId) => {
    if (!confirm('Hapus paket ini?')) return;
    try {
      await api.delete(`/admin/plans/${planId}`);
      fetchPlans();
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal menghapus paket');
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
        <button onClick={() => { setLoading(true); fetchPlans(); }} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg">
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Paket Langganan</h1>
        <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600">
          <Plus size={18} /> Tambah Paket
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                <p className="text-2xl font-bold text-blue-600">Rp {plan.price?.toLocaleString('id-ID')}</p>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${plan.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {plan.is_active ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            <div className="text-sm text-gray-600 space-y-1 mb-4">
              <p>{plan.max_words_per_check?.toLocaleString()} kata/cek</p>
              <p>{plan.monthly_checks?.toLocaleString()} cek/bulan</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(plan)} className="flex-1 flex items-center justify-center gap-2 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
                <Edit size={16} /> Edit
              </button>
              <button
                onClick={() => handleDelete(plan.id)}
                className="p-2 border border-gray-200 rounded-lg text-gray-400 hover:text-red-500 hover:border-red-200"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold">{editingPlan ? 'Edit Paket' : 'Tambah Paket Baru'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Paket</label>
                <input type="text" required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
                  <input type="number" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Durasi (bulan)</label>
                  <input type="number" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={formData.duration_months} onChange={(e) => setFormData({...formData, duration_months: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Maks Kata/Cek</label>
                  <input type="number" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={formData.max_words_per_check} onChange={(e) => setFormData({...formData, max_words_per_check: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cek/Bulan</label>
                  <input type="number" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={formData.monthly_checks} onChange={(e) => setFormData({...formData, monthly_checks: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <input type="text" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fitur (satu per baris)</label>
                <textarea rows="3" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" value={formData.features} onChange={(e) => setFormData({...formData, features: e.target.value})} placeholder="Contoh:\nHingga 10,000 kata\n100 cek/bulan" />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2"><input type="checkbox" checked={formData.can_export_pdf} onChange={(e) => setFormData({...formData, can_export_pdf: e.target.checked})} /> Export PDF</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} /> Aktif</label>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Batal</button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPlans;
