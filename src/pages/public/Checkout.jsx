import { ArrowLeft, CheckCircle, CreditCard, Upload } from 'lucide-react';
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
      alert('Bukti pembayaran berhasil dikirim! Admin kami akan memverifikasi secepatnya.');
      navigate('/dashboard'); // Redirect to dashboard after success
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal mengirim bukti pembayaran');
    } finally {
      setUploading(false);
    }
  };

  const formatPrice = (price) => `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;

  if (loading) return <div className="checkout-page loading"><div className="spinner"></div></div>;
  if (error) return <div className="checkout-page error"><h3>{error}</h3><Link to="/pricing" className="btn btn-secondary">Kembali</Link></div>;

  return (
    <div className="checkout-page">
      <div className="container checkout-container">
        <Link to="/pricing" className="back-link">
          <ArrowLeft size={16} /> Kembali ke Pilihan Paket
        </Link>
        
        <h1 className="page-title">Checkout & Pembayaran</h1>

        <div className="checkout-grid">
          {/* Left: Payment Form */}
          <div className="checkout-form-section">
            <div className="card">
              <h2 className="section-title">Metode Pembayaran</h2>
              
              <div className="payment-methods">
                 <button 
                    className={`method-card ${payment.method === 'gopay' ? 'active' : ''}`}
                    onClick={() => setPayment({...payment, method: 'gopay'})}
                 >
                    <div className="radio-circle"></div>
                    <span className="method-name">GoPay</span>
                    <span className="method-number">085773818846</span>
                 </button>
                 
                 <button 
                    className={`method-card ${payment.method === 'dana' ? 'active' : ''}`}
                    onClick={() => setPayment({...payment, method: 'dana'})}
                 >
                    <div className="radio-circle"></div>
                    <span className="method-name">Dana</span>
                    <span className="method-number">085773818846</span>
                 </button>

                 <button 
                    className={`method-card ${payment.method === 'qris' ? 'active' : ''}`}
                    onClick={() => setPayment({...payment, method: 'qris'})}
                 >
                    <div className="radio-circle"></div>
                    <span className="method-name">QRIS</span>
                 </button>
              </div>

              {/* QRIS Image Display */}
              {payment.method === 'qris' && (
                <div className="qris-section mt-4 p-4 bg-gray-50 rounded-xl text-center">
                  <p className="text-sm text-gray-600 mb-3">Scan QRIS berikut untuk pembayaran:</p>
                  <img 
                    src="/images/image.png" 
                    alt="QRIS Payment" 
                    className="mx-auto max-w-[280px] rounded-lg shadow-md"
                  />
                  <p className="text-xs text-gray-500 mt-2">Berlaku untuk semua aplikasi e-wallet</p>
                </div>
              )}

              <h2 className="section-title mt-6">Konfirmasi Pembayaran</h2>
              <form onSubmit={handleSubmit} className="confirm-form">
                <div className="form-group">
                    <label>Nominal Transfer</label>
                    <div className="input-group">
                        <span className="prefix">Rp</span>
                        <input 
                            type="number" 
                            className="input" 
                            value={payment.amount}
                            onChange={(e) => setPayment({...payment, amount: e.target.value})}
                            placeholder="Contoh: 50000"
                            required
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label>Upload Bukti Transfer</label>
                    <div className="file-upload-box">
                        <input 
                            type="file" 
                            id="proof-upload"
                            accept="image/*"
                            onChange={(e) => setPayment({...payment, file: e.target.files?.[0]})}
                            hidden
                        />
                        <label htmlFor="proof-upload" className="upload-label">
                            <Upload size={24} className="upload-icon" />
                            <span>{payment.file ? payment.file.name : 'Klik untuk upload gambar bukti transfer'}</span>
                        </label>
                    </div>
                </div>

                <button type="submit" className="btn btn-primary w-full" disabled={uploading}>
                    {uploading ? (
                        <div className="spinner-sm"></div>
                    ) : (
                        <>
                            <CheckCircle size={18} /> Konfirmasi Pembayaran
                        </>
                    )}
                </button>
              </form>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="checkout-summary-section">
            <div className="card summary-card">
              <h3>Ringkasan Pesanan</h3>
              <div className="plan-summary">
                <div className="plan-header">
                    <span className="plan-label">Paket Dipilih</span>
                    <h4 className="plan-title">{plan.name}</h4>
                </div>
                <div className="plan-price">
                    {formatPrice(plan.price)}
                    <span className="period">/bulan</span>
                </div>
              </div>
              
              <div className="summary-details">
                <div className="detail-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(plan.price)}</span>
                </div>
                <div className="detail-row">
                    <span>Biaya Admin</span>
                    <span>Rp 0</span>
                </div>
                <div className="divider"></div>
                <div className="detail-row total">
                    <span>Total Tagihan</span>
                    <span>{formatPrice(plan.price)}</span>
                </div>
              </div>

              <div className="secure-badge">
                <CreditCard size={14} /> Transaksi Aman & Terenkripsi
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .checkout-page {
          min-height: 100vh;
          background-color: #F9FAFB;
          padding: 2rem 0 5rem;
        }
        
        .loading, .error {
           display: flex;
           flex-direction: column;
           align-items: center;
           justify-content: center;
           height: 50vh;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          text-decoration: none;
          margin-bottom: 2rem;
          font-weight: 500;
        }
        
        .back-link:hover { color: var(--color-primary); }

        .page-title {
          font-size: 2rem;
          margin-bottom: 2rem;
          color: var(--text-primary);
        }

        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 2rem;
        }

        @media (max-width: 900px) {
          .checkout-grid { grid-template-columns: 1fr; }
          .checkout-summary-section { order: -1; }
        }

        .section-title {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: var(--text-primary);
        }
        .mt-6 { margin-top: 1.5rem; }

        /* Payment Methods */
        .payment-methods {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .method-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
          width: 100%;
          text-align: left;
        }

        .method-card:hover { border-color: var(--color-primary); }
        .method-card.active {
          border-color: var(--color-primary);
          background-color: #EFF6FF;
        }
        .method-card.disabled {
          opacity: 0.6;
          cursor: not-allowed;
          background-color: #F3F4F6;
        }

        .radio-circle {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid #D1D5DB;
          position: relative;
        }

        .method-card.active .radio-circle {
          border-color: var(--color-primary);
        }
        .method-card.active .radio-circle::after {
          content: '';
          position: absolute;
          width: 10px;
          height: 10px;
          background: var(--color-primary);
          border-radius: 50%;
          top: 3px;
          left: 3px;
        }

        .method-name { font-weight: 600; }
        .method-number { margin-left: auto; color: var(--text-secondary); font-size: 0.9rem; }

        /* Form */
        .form-group { margin-bottom: 1.25rem; }
        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          font-size: 0.95rem;
        }

        .input-group {
          position: relative;
          display: flex;
          align-items: center;
        }

        .prefix {
          position: absolute;
          left: 1rem;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .input-group .input { padding-left: 2.5rem; }

        .file-upload-box {
          border: 2px dashed var(--border-color);
          border-radius: 8px;
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .file-upload-box:hover { border-color: var(--color-primary); background: #F9FAFB; }

        .upload-label {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-size: 0.9rem;
          cursor: pointer;
        }

        .upload-icon { color: var(--color-primary); }

        .w-full { width: 100%; }
        .spinner-sm {
           width: 20px;
           height: 20px;
           border: 2px solid rgba(255,255,255,0.3);
           border-top-color: white;
           border-radius: 50%;
           animation: spin 1s linear infinite;
        }

        /* Summary */
        .summary-card { background: #F8FAFC; border: 1px solid #E2E8F0; }
        
        .plan-summary {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid #E2E8F0;
        }
        
        .plan-label { font-size: 0.85rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; display: block; }
        .plan-title { font-size: 1.5rem; font-weight: 700; margin: 0; }
        
        .plan-price { text-align: right; font-size: 1.25rem; font-weight: 700; color: var(--color-primary); }
        .plan-price .period { font-size: 0.9rem; font-weight: 500; color: var(--text-muted); }

        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.75rem;
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
        
        .total {
          color: var(--text-primary);
          font-weight: 700;
          font-size: 1.1rem;
          margin-top: 1rem;
        }

        .secure-badge {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 1.5rem;
          font-size: 0.8rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}

export default Checkout;
