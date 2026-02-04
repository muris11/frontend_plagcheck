import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, QrCode, ShieldCheck, Smartphone, Upload, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { publicApi } from '../../services/api';

function Checkout() {
  const { planId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [payment, setPayment] = useState({
    method: 'gopay',
    amount: '',
    file: null
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // If not logged in, redirect to login with return url
    if (!user) {
      navigate(`/login?redirect=/checkout/${planId}`);
      return;
    }

    const loadPlan = async () => {
      try {
        const plans = await publicApi.getPlans();
        const found = plans.find(p => String(p.id) === String(planId));
        if (found) {
          setPlan(found);
          setPayment(prev => ({ ...prev, amount: found.price }));
        } else {
          setError('Paket tidak ditemukan');
        }
      } catch (err) {
        setError('Gagal memuat informasi paket');
      } finally {
        setLoading(false);
      }
    };
    loadPlan();
  }, [planId, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!payment.method || !payment.amount || !payment.file) {
        alert('Mohon lengkapi formulir pembayaran');
        return;
    }

    setUploading(true);
    try {
      await publicApi.uploadPaymentProof(planId, payment.method, payment.amount, payment.file);
      // alert('Bukti pembayaran berhasil dikirim! Admin kami akan memverifikasi secepatnya.');
      navigate('/dashboard'); 
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal mengirim bukti pembayaran');
    } finally {
      setUploading(false);
    }
  };

  const formatPrice = (price) => `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;

  if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
           <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
      );
  }

  if (error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
             <div className="bg-white p-8 rounded-3xl border border-red-100 shadow-xl shadow-red-500/5 text-center max-w-md w-full">
                 <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                     <ShieldCheck size={32} />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 mb-2">{error}</h3>
                 <p className="text-slate-500 mb-6">Silakan coba lagi atau pilih paket yang lain.</p>
                 <Link to="/pricing" className="block w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors">
                    Kembali ke Harga
                 </Link>
             </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <Link to="/pricing" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold mb-8 transition-colors">
          <ArrowLeft size={20} /> Kembali ke Pilihan Paket
        </Link>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column: Form */}
          <div className="lg:col-span-2 space-y-8">
             <div>
                 <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-2">Checkout & Pembayaran</h1>
                 <p className="text-slate-500">Selesaikan pembayaran untuk mengaktifkan paket Premium Anda.</p>
             </div>

             <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                 <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                         <Wallet size={18} />
                     </div>
                     Metode Pembayaran
                 </h2>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {[
                        { id: 'gopay', name: 'GoPay', icon: Smartphone, number: '085773818846', color: 'bg-blue-50 border-blue-200 text-blue-600' },
                        { id: 'dana', name: 'DANA', icon: Smartphone, number: '085773818846', color: 'bg-sky-50 border-sky-200 text-sky-600' },
                        { id: 'qris', name: 'QRIS', icon: QrCode, number: 'Scan Code', color: 'bg-slate-50 border-slate-200 text-slate-600' }
                    ].map((method) => (
                        <button
                            key={method.id}
                            onClick={() => setPayment({...payment, method: method.id})}
                            className={`p-4 rounded-xl border-2 transition-all flex items-center gap-4 text-left relative overflow-hidden ${
                                payment.method === method.id 
                                ? 'border-indigo-600 bg-indigo-50/50 ring-4 ring-indigo-500/10' 
                                : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                            }`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${method.color}`}>
                                <method.icon size={20} />
                            </div>
                            <div>
                                <div className="font-bold text-slate-900">{method.name}</div>
                                <div className="text-xs font-mono text-slate-500">{method.number}</div>
                            </div>
                            {payment.method === method.id && (
                                <div className="absolute top-4 right-4 text-indigo-600">
                                    <CheckCircle size={20} strokeWidth={3} />
                                </div>
                            )}
                        </button>
                    ))}
                 </div>

                 {payment.method === 'qris' && (
                     <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mb-8 p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center"
                     >
                        <p className="text-sm font-bold text-slate-500 mb-4 uppercase tracking-widest">Scan QRIS untuk membayar</p>
                        <div className="bg-white p-4 rounded-xl inline-block shadow-sm mb-2">
                             <img 
                                src="/images/image.png" 
                                alt="QRIS Code" 
                                className="w-48 h-auto mx-auto rounded-lg shadow-sm" 
                             />
                        </div>
                        <p className="text-xs text-slate-400 font-medium">Mendukung GoPay, OVO, DANA, LinkAja, BCA Mobile, dll.</p>
                     </motion.div>
                 )}

                 <div className="w-full h-px bg-slate-100 my-8"></div>

                 <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                         <Upload size={18} />
                     </div>
                     Konfirmasi Pembayaran
                 </h2>

                 <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Nominal Transfer</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rp</span>
                            <input 
                                type="number" 
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900"
                                value={payment.amount}
                                onChange={(e) => setPayment({...payment, amount: e.target.value})}
                                placeholder="50000"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Bukti Transfer</label>
                        <div className="relative group">
                            <input 
                                type="file" 
                                id="proof-upload"
                                accept="image/*"
                                onChange={(e) => setPayment({...payment, file: e.target.files?.[0]})}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                                payment.file 
                                ? 'border-emerald-500 bg-emerald-50/50' 
                                : 'border-slate-200 bg-slate-50 group-hover:bg-white group-hover:border-indigo-400'
                            }`}>
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 transition-colors ${
                                    payment.file ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-50 text-indigo-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
                                }`}>
                                    {payment.file ? <CheckCircle size={24} /> : <Upload size={24} />}
                                </div>
                                <div className="font-bold text-slate-900 text-lg mb-1">
                                    {payment.file ? payment.file.name : 'Klik untuk upload bukti'}
                                </div>
                                <p className="text-slate-400 text-sm">{payment.file ? 'Siap dikirim' : 'Format: JPG, PNG, PDF (Max 5MB)'}</p>
                            </div>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={uploading}
                        className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 hover:shadow-indigo-600/40 hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {uploading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Memproses...
                            </>
                        ) : (
                            <>
                                <ShieldCheck size={20} /> Konfirmasi Pembayaran
                            </>
                        )}
                    </button>
                 </form>
             </div>
          </div>

          {/* Right Column: Summary */}
          <div className="lg:col-span-1">
             <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-8">
                 <h3 className="text-lg font-black text-slate-900 mb-6">Ringkasan Pesanan</h3>
                 
                 <div className="bg-slate-50 p-4 rounded-2xl mb-6 flex items-start justify-between">
                     <div>
                         <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Paket</div>
                         <div className="text-xl font-black text-slate-900">{plan?.name}</div>
                     </div>
                     <div className="text-right">
                         <div className="text-lg font-bold text-indigo-600">{formatPrice(plan?.price)}</div>
                         <div className="text-xs font-medium text-slate-500">/bulan</div>
                     </div>
                 </div>

                 <div className="space-y-4 mb-2">
                     <div className="flex justify-between text-sm text-slate-500 font-medium">
                         <span>Subtotal</span>
                         <span className="text-slate-900">{formatPrice(plan?.price)}</span>
                     </div>
                     <div className="flex justify-between text-sm text-slate-500 font-medium">
                         <span>Biaya Admin</span>
                         <span className="text-emerald-600 font-bold">Gratis</span>
                     </div>
                     <div className="w-full h-px bg-slate-100 dashed"></div>
                     <div className="flex justify-between items-center pt-2">
                         <span className="font-bold text-slate-900">Total Tagihan</span>
                         <span className="text-2xl font-black text-slate-900">{formatPrice(plan?.price)}</span>
                     </div>
                 </div>
                 
                 <div className="mt-8 pt-6 border-t border-slate-100">
                     <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wide">
                         <ShieldCheck size={14} className="text-emerald-500" />
                         Transaksi Aman & Terenkripsi
                     </div>
                 </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
