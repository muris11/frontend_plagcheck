import { AnimatePresence, motion } from 'framer-motion';
import { Box, Check, Edit, Plus, Trash2, X } from 'lucide-react';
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
      
      const payload = {
        ...formData,
        price: Number(formData.price) || 0,
        max_words_per_check: Number(formData.max_words_per_check) || 0,
        monthly_checks: Number(formData.monthly_checks) || 0,
        duration_months: Number(formData.duration_months) || 1,
        sort_order: Number(formData.sort_order) || 0,
        description: (formData.description || '').trim() || null,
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
      <div className="flex justify-center items-center py-20 h-96">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Paket Langganan</h1>
            <p className="text-slate-500 mt-1">Atur harga dan fitur membership</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 hover:translate-y-px"
        >
          <Plus size={20} /> Tambah Paket
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div key={plan.id} className={`bg-white rounded-3xl border transition-all duration-300 overflow-hidden flex flex-col ${plan.is_active ? 'border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10' : 'border-slate-100 opacity-75'}`}>
            <div className={`h-2 w-full ${plan.is_active ? 'bg-indigo-500' : 'bg-slate-300'}`} />
            
            <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 mb-2 inline-block">
                        <Box size={24} />
                    </div>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wide border ${plan.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                        {plan.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                </div>

                <h3 className="text-xl font-black text-slate-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-slate-500 mb-4 h-10 line-clamp-2">{plan.description || 'Tidak ada deskripsi'}</p>
                
                <div className="mb-6">
                    <span className="text-3xl font-black text-indigo-600">
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(plan.price)}
                    </span>
                    <span className="text-slate-400 font-bold text-sm"> / {plan.duration_months} bln</span>
                </div>

                <div className="space-y-3 mb-6 flex-1">
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                        <Check size={16} className="text-indigo-500" />
                        <span>{plan.max_words_per_check?.toLocaleString()} kata/cek</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                        <Check size={16} className="text-indigo-500" />
                        <span>{plan.monthly_checks?.toLocaleString()} cek/bulan</span>
                    </div>
                    {plan.can_export_pdf && (
                        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                            <Check size={16} className="text-indigo-500" />
                            <span>Export Laporan PDF</span>
                        </div>
                    )}
                </div>

                <div className="pt-6 border-t border-slate-100 grid grid-cols-2 gap-3">
                     <button 
                        onClick={() => handleEdit(plan)} 
                        className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors"
                    >
                        <Edit size={16} /> Edit
                    </button>
                    <button
                        onClick={() => handleDelete(plan.id)}
                        className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-100 text-red-500 font-bold hover:bg-red-50 hover:border-red-200 transition-colors"
                    >
                        <Trash2 size={16} /> Hapus
                    </button>
                </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }} 
                    animate={{ scale: 1, opacity: 1 }} 
                    exit={{ scale: 0.95, opacity: 0 }}
                    onClick={e => e.stopPropagation()}
                    className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
                >
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                         <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            {editingPlan ? <Edit size={20} className="text-indigo-500" /> : <Plus size={20} className="text-indigo-500" />}
                            {editingPlan ? 'Edit Paket' : 'Tambah Paket Baru'}
                         </h2>
                         <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="overflow-y-auto p-6">
                        <form id="planForm" onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Nama Paket</label>
                                    <input 
                                        type="text" 
                                        required 
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium"
                                        placeholder="Contoh: Premium Pro"
                                        value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Harga (IDR)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rp</span>
                                        <input 
                                            type="number" 
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium"
                                            value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} 
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Durasi (Bulan)</label>
                                    <input type="number" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium" value={formData.duration_months} onChange={(e) => setFormData({...formData, duration_months: e.target.value})} />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Maks Kata / Cek</label>
                                    <input type="number" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium" value={formData.max_words_per_check} onChange={(e) => setFormData({...formData, max_words_per_check: e.target.value})} />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Cek / Bulan</label>
                                    <input type="number" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium" value={formData.monthly_checks} onChange={(e) => setFormData({...formData, monthly_checks: e.target.value})} />
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Deskripsi Singkat</label>
                                    <input type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Daftar Fitur (1 per baris)</label>
                                    <textarea rows="4" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium" value={formData.features} onChange={(e) => setFormData({...formData, features: e.target.value})} placeholder="Contoh:\nHingga 10.000 Kata\nPrioritas Server" />
                                </div>

                                <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
                                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${formData.can_export_pdf ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-500/20' : 'bg-white border-slate-200'}`}>
                                        <input type="checkbox" className="w-5 h-5 text-indigo-600 rounded" checked={formData.can_export_pdf} onChange={(e) => setFormData({...formData, can_export_pdf: e.target.checked})} />
                                        <span className="font-bold text-slate-700">Export PDF</span>
                                    </label>
                                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${formData.is_active ? 'bg-emerald-50 border-emerald-200 ring-2 ring-emerald-500/20' : 'bg-white border-slate-200'}`}>
                                        <input type="checkbox" className="w-5 h-5 text-emerald-600 rounded" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} />
                                        <span className="font-bold text-slate-700">Status Aktif</span>
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>

                    <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                         <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3.5 border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-white transition-colors">
                            Batal
                         </button>
                         <button type="submit" form="planForm" className="flex-1 py-3.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:shadow-indigo-600/30 transition-all">
                            Simpan Paket
                         </button>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminPlans;
