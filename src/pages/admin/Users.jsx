import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Check, Edit, Mail, Search, Shield, Trash2, User, UserPlus, X } from 'lucide-react';

import { useEffect, useState } from 'react';
import api from '../../services/api';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [plans, setPlans] = useState([]);
  const [assigningUser, setAssigningUser] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });

  useEffect(() => {
    fetchUsers();
    fetchPlans();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
      setError('');
    } catch (err) {
      console.error('Failed to load users', err);
      setError('Gagal memuat pengguna.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const { data } = await api.get('/admin/plans');
      setPlans(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load plans', err);
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'user' });
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      password: '',
      role: user.role || 'user'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/admin/users/${editingUser.id}`, {
          name: formData.name,
          role: formData.role,
          password: formData.password || null
        });
      } else {
        await api.post('/admin/users', {
          name: formData.name || null,
          email: formData.email,
          password: formData.password,
          role: formData.role
        });
      }
      setShowModal(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal menyimpan pengguna');
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Hapus pengguna ini?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal menghapus pengguna');
    }
  };

  const handleAssignPlan = async (userId, planId) => {
    try {
      await api.put(`/admin/users/${userId}/plan`, { plan_id: Number(planId) });
      setAssigningUser(null);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal mengubah paket');
    }
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(search.toLowerCase()) ||
    user.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-20 h-96">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <span className="text-gray-400 font-medium">Memuat data pengguna...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-8 text-center shadow-lg shadow-red-500/5">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <X size={32} />
        </div>
        <p className="text-gray-900 font-bold text-lg mb-2">Terjadi Kesalahan</p>
        <p className="text-gray-500 mb-6">{error}</p>
        <button onClick={() => { setLoading(true); fetchUsers(); }} className="px-6 py-2.5 bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-600/20 hover:bg-red-700 transition-all">
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Kelola Pengguna</h1>
            <p className="text-slate-500 mt-1">Manajemen akses dan hak user aplikasi</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transform hover:-translate-y-0.5"
        >
          <UserPlus size={20} /> Tambah Pengguna
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        {/* Search Header */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari user berdasarkan nama atau email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 placeholder-slate-400"
            />
          </div>
          <div className="hidden md:flex ml-auto text-sm font-bold text-slate-400 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
             Total: {filteredUsers.length} Pengguna
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">User Info</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status Paket</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Tanggal Daftar</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="group hover:bg-indigo-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold border border-slate-200 group-hover:border-indigo-200 group-hover:bg-white transition-colors">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="font-bold text-slate-900">{user.name}</div>
                            <div className="text-sm text-slate-500 flex items-center gap-1.5">
                                <Mail size={12} /> {user.email}
                            </div>
                        </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                        user.role === 'admin' 
                        ? 'bg-purple-50 text-purple-700 border-purple-100' 
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                        {user.role === 'admin' && <Shield size={12} />}
                        {user.role === 'admin' ? 'Administrator' : 'User Regular'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${user.active_plan ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                         <span className="font-medium text-slate-700">{user.active_plan || 'Free'}</span>
                         {user.active_plan === 'Pro' && <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold">PRO</span>}
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                        <Calendar size={14} className="text-slate-400" />
                        {new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right relative">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-1">
                        <button onClick={() => setAssigningUser(user)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Ubah Paket">
                            <UserPlus size={18} />
                        </button>
                        <button onClick={() => handleEdit(user)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Edit">
                            <Edit size={18} />
                        </button>
                        <button onClick={() => handleDelete(user.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                            <Trash2 size={18} />
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center">
              <Search size={48} className="mb-4 opacity-20" />
              <p className="font-medium">Tidak ada pengguna yang ditemukan.</p>
          </div>
        )}
      </div>

      {/* MODAL EDIT/ADD */}
      <AnimatePresence>
        {showModal && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                onClick={() => setShowModal(false)}
            >
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-900">
                        {editingUser ? 'Edit Pengguna' : 'Tambah User Baru'}
                    </h2>
                    <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Nama Lengkap</label>
                    <input
                    type="text"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium"
                    placeholder="Contoh: Budi Santoso"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                </div>
                {!editingUser && (
                    <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Alamat Email</label>
                    <input
                        type="email"
                        required
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium"
                        placeholder="email@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    </div>
                )}
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        {editingUser ? 'Password Baru (Opsional)' : 'Password'}
                    </label>
                    <input
                    type="password"
                    required={!editingUser}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                    {editingUser && <p className="text-xs text-slate-500 mt-1 font-medium">Kosongkan jika tidak ingin mengubah password.</p>}
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Role Akses</label>
                    <div className="grid grid-cols-2 gap-3">
                        {['user', 'admin'].map(role => (
                            <button
                                key={role}
                                type="button"
                                onClick={() => setFormData({ ...formData, role })}
                                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                                    formData.role === role 
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600 ring-2 ring-indigo-500/20' 
                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                }`}
                            >
                                {role === 'admin' ? <Shield size={16} /> : <User size={16} />} 
                                {role === 'admin' ? 'Administrator' : 'User Regular'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                    <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3.5 border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-colors"
                    >
                    Batal
                    </button>
                    <button
                    type="submit"
                    className="flex-1 py-3.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:shadow-indigo-600/30 transition-all transform active:scale-95"
                    >
                    Simpan Perubahan
                    </button>
                </div>
                </form>
            </motion.div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL PLAN */}
      <AnimatePresence>
        {assigningUser && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                onClick={() => setAssigningUser(null)}
            >
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Ubah Paket User</h2>
                <button onClick={() => setAssigningUser(null)} className="p-2 text-slate-400 hover:text-slate-600">
                    <X size={18} />
                </button>
                </div>
                <div className="p-6 space-y-6">
                 <div className="bg-indigo-50 p-4 rounded-xl flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                         <User size={20} />
                     </div>
                     <div>
                         <div className="text-xs text-indigo-500 font-bold uppercase">Target User</div>
                         <div className="font-bold text-slate-900">{assigningUser.name}</div>
                     </div>
                 </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Pilih Paket Langganan</label>
                    <div className="space-y-2">
                        {plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => handleAssignPlan(assigningUser.id, plan.id)}
                                className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:ring-1 hover:ring-indigo-500 transition-all group text-left"
                            >
                                <div>
                                    <div className="font-bold text-slate-900 group-hover:text-indigo-700">{plan.name}</div>
                                    <div className="text-xs text-slate-500">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(plan.price)}</div>
                                </div>
                                {assigningUser.active_plan === plan.name && <Check size={18} className="text-emerald-500" />}
                            </button>
                        ))}
                    </div>
                </div>
                </div>
            </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminUsers;
