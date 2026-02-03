import { CreditCard, X } from 'lucide-react';
import { Link } from 'react-router-dom';

function PaywallModal({ data, onClose }) {
  if (!data) return null;

  return (
    <>
      <div className="modal-overlay">
        <div className="modal-card">
          <button onClick={onClose} className="close-btn">
            <X size={24} />
          </button>

          <div className="modal-icon">
            <CreditCard size={32} color="white" />
          </div>

          <h2 className="text-2xl mb-sm" style={{ fontWeight: 800 }}>Batas Terlampaui</h2>
          
          <p className="text-muted mb-lg">
            Dokumen Anda memiliki <strong>{data.word_count} kata</strong>, melebihi batas paket Anda saat ini ({data.limit || '1000'} kata).
            <br />
            {data.registered ? 
              "Tingkatkan ke paket Pro untuk batas yang lebih tinggi." : 
              "Daftar akun gratis untuk mendapatkan batas 2,000 kata."}
          </p>

          <div className="flex gap-md justify-center">
            {data.registered ? (
              <Link to="/pricing" className="btn btn-primary" onClick={onClose}>
                Lihat Paket Harga
              </Link>
            ) : (
              <Link to="/register" className="btn btn-primary" onClick={onClose}>
                Buat Akun Gratis
              </Link>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(4px);
        }

        .modal-card {
          background: white;
          padding: 2.5rem;
          border-radius: 1rem;
          max-width: 480px;
          width: 90%;
          text-align: center;
          position: relative;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }

        .close-btn {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: none;
          border: none;
          color: #9CA3AF;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 0.375rem;
          transition: color 0.15s ease;
        }

        .close-btn:hover {
          color: #374151;
          background: #F3F4F6;
        }

        .modal-icon {
          width: 64px;
          height: 64px;
          background: linear-gradient(135deg, #EF4444, #F87171);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          box-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.3);
        }

        .text-2xl { font-size: 1.5rem; line-height: 2rem; color: #111827; }
        .text-muted { color: #6B7280; font-size: 1rem; line-height: 1.5; }
        .mb-sm { margin-bottom: 0.5rem; }
        .mb-lg { margin-bottom: 2rem; }
        .flex { display: flex; }
        .justify-center { justify-content: center; }
        .gap-md { gap: 1rem; }
      `}</style>
    </>
  );
}

export default PaywallModal;
