import { ArrowRight, Award, Clock, FileText, Globe, Shield, Sparkles, Star, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../../components/shared/FileUpload';
import PaywallModal from '../../components/shared/PaywallModal';
import { useAuth } from '../../context/AuthContext';
import { premiumApi, publicApi } from '../../services/api';

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('text');
  const [paywallData, setPaywallData] = useState(null);

  const handleCheck = async () => {
    if (!text && !file) return;
    
    setLoading(true);
    try {
      const result = user
        ? await premiumApi.submitCheck(text, file)
        : await publicApi.submitCheck(text, file);
      
      if (result.paywall_required) {
        setPaywallData({
          ...result,
          limit: result.word_count > 1000 ? 1000 : 5, // Approximate logic, backend gives reason
          registered: !!user
        });
      } else {
        const checkId = result.check_id || result.id;
        navigate(`/result/${checkId}`);
      }
    } catch (error) {
      console.error('Check failed:', error);
      
      // Handle Premium/Auth Limits (402, 413)
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 402 || status === 413) {
          setPaywallData({
            paywall_required: true,
            reason: status === 413 ? 'WORD_LIMIT' : 'DAILY_LIMIT', // or MONTHLY_LIMIT
            message: data.detail || 'Limit reached. Please upgrade.',
            limit: status === 413 ? 1000 : 0, // Mock limit, message contains real info
            registered: !!user
          });
          return;
        }
      }

      alert(error.response?.data?.detail || 'Gagal memulai pemeriksaan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;

  const stats = [
    { value: '50K+', label: 'Dokumen Dianalisis' },
    { value: '99.2%', label: 'Akurasi Deteksi' },
    { value: '15K+', label: 'Pengguna Aktif' },
    { value: '<3 detik', label: 'Waktu Analisis' },
  ];

  const features = [
    {
      icon: Zap,
      title: 'Cepat & Akurat',
      desc: 'Hasil analisis instan dengan akurasi tinggi menggunakan algoritma pencocokan terbaru.',
      color: 'blue'
    },
    {
      icon: Shield,
      title: 'AI Humanizer',
      desc: 'Ubah teks AI menjadi tulisan natural dan manusiawi dengan sekali klik.',
      color: 'green'
    },
    {
      icon: Sparkles,
      title: 'Deteksi AI',
      desc: 'Mengidentifikasi konten yang dihasilkan oleh ChatGPT, Claude, Gemini, dan AI lainnya.',
      color: 'indigo'
    },
    {
      icon: FileText,
      title: 'Laporan Detail',
      desc: 'Lihat persentase kemiripan dengan highlight sumber asli untuk setiap bagian teks.',
      color: 'amber'
    },
    {
      icon: Globe,
      title: 'Multi-Bahasa',
      desc: 'Mendukung berbagai bahasa termasuk Bahasa Indonesia dan Inggris.',
      color: 'cyan'
    },
    {
      icon: Award,
      title: 'Terpercaya',
      desc: 'Dipercaya oleh ribuan akademisi, peneliti, dan profesional di Indonesia.',
      color: 'rose'
    }
  ];

  const steps = [
    { num: '01', title: 'Tempel atau Unggah', desc: 'Masukkan teks atau unggah dokumen PDF/DOCX Anda.' },
    { num: '02', title: 'Analisis Cerdas', desc: 'Sistem kami mendeteksi konten AI dengan teknologi terbaru.' },
    { num: '03', title: 'Dapatkan Laporan', desc: 'Lihat hasil detail dengan skor dan humanize jika perlu.' },
  ];

  const testimonials = [
    { name: 'Dr. Rina Wijaya', role: 'Dosen Universitas Indonesia', text: 'PlagCheck membantu saya mendeteksi konten AI mahasiswa dengan cepat dan akurat. Sangat direkomendasikan!', avatar: 'R' },
    { name: 'Ahmad Fauzi', role: 'Content Writer', text: 'Sebagai penulis konten, saya perlu memastikan tulisan saya original. PlagCheck adalah solusi terbaik.', avatar: 'A' },
    { name: 'Putri Maharani', role: 'Mahasiswa S2 ITB', text: 'Fitur deteksi AI dan humanizer sangat membantu untuk memastikan thesis saya tidak terdeteksi sebagai tulisan AI.', avatar: 'P' },
  ];

  const colorMap = {
    blue: { bg: '#DBEAFE', icon: '#3B82F6' },
    green: { bg: '#D1FAE5', icon: '#10B981' },
    indigo: { bg: '#E0E7FF', icon: '#6366F1' },
    amber: { bg: '#FEF3C7', icon: '#F59E0B' },
    cyan: { bg: '#CFFAFE', icon: '#06B6D4' },
    rose: { bg: '#FFE4E6', icon: '#F43F5E' },
  };

  return (
    <div className="home-page">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-bg-1"></div>
        <div className="hero-bg-2"></div>
        <div className="hero-bg-3"></div>
        
        <div className="container hero-container">
          <div className="hero-badge">
            <Sparkles size={14} /> Teknologi AI Terdepan
          </div>
          <h1 className="hero-title">
            Deteksi <span className="text-gradient">Konten AI</span> & <br/>
            <span className="text-accent">Humanize</span> dalam Hitungan Detik
          </h1>
          <p className="hero-subtitle">
            Analisis akurat dan komprehensif untuk menjaga integritas akademik dan konten profesional Anda. 
            Didukung oleh teknologi hybrid detection terbaru.
          </p>
        </div>
      </section>

      {/* INPUT SECTION */}
      <section className="input-section">
        <div className="container">
          <div className="input-card">
            <div className="input-tabs">
              <button 
                className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
                onClick={() => setActiveTab('text')}
              >
                <FileText size={18} /> Tempel Teks
              </button>
              <button 
                className={`tab-btn ${activeTab === 'file' ? 'active' : ''}`}
                onClick={() => setActiveTab('file')}
              >
                <FileText size={18} /> Unggah File
              </button>
            </div>

            <div className="input-content">
              {activeTab === 'text' ? (
                <div className="text-area-wrapper">
                  <textarea
                    className="text-area"
                    placeholder="Tempel teks Anda di sini (min. 50 kata)..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    disabled={loading}
                  />
                  <div className="word-count">
                    <Clock size={14} /> {wordCount} kata
                  </div>
                </div>
              ) : (
                <div className="file-upload-wrapper">
                  <FileUpload 
                    onFileSelect={setFile}
                    selectedFile={file}
                    onClear={() => setFile(null)}
                  />
                </div>
              )}

              <button 
                onClick={handleCheck}
                disabled={loading || (!text && !file)}
                className="check-btn"
              >
                {loading ? (
                  <>
                    <div className="btn-spinner" />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    Periksa Sekarang <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, i) => (
              <div key={i} className="stat-item">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Fitur Lengkap</span>
            <h2 className="section-title">Semua yang Anda Butuhkan</h2>
            <p className="section-desc">Platform analisis teks terlengkap untuk kebutuhan akademik dan profesional</p>
          </div>
          
          <div className="features-grid">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              const colors = colorMap[feature.color];
              return (
                <div key={i} className="feature-card">
                  <div className="feature-icon" style={{ background: colors.bg, color: colors.icon }}>
                    <Icon size={26} />
                  </div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-desc">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="how-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Cara Kerja</span>
            <h2 className="section-title">3 Langkah Mudah</h2>
            <p className="section-desc">Proses analisis yang cepat dan sederhana</p>
          </div>
          
          <div className="steps-grid">
            {steps.map((step, i) => (
              <div key={i} className="step-card">
                <div className="step-num">{step.num}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
                {i < steps.length - 1 && <div className="step-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Testimoni</span>
            <h2 className="section-title">Dipercaya Ribuan Pengguna</h2>
          </div>
          
          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <div key={i} className="testimonial-card">
                <div className="testimonial-stars">
                  {[...Array(5)].map((_, j) => <Star key={j} size={16} fill="#F59E0B" color="#F59E0B" />)}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="author-avatar">{t.avatar}</div>
                  <div>
                    <div className="author-name">{t.name}</div>
                    <div className="author-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>Siap Memulai?</h2>
              <p>Daftar gratis dan mulai analisis dokumen Anda sekarang</p>
            </div>
            <div className="cta-actions">
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="cta-btn-primary">
                Mulai Gratis <ArrowRight size={18} />
              </button>
              <button onClick={() => navigate('/pricing')} className="cta-btn-secondary">
                Lihat Harga
              </button>
            </div>
          </div>
        </div>
      </section>

      <PaywallModal data={paywallData} onClose={() => setPaywallData(null)} />

      <style>{`
        /* General */
        .home-page {
          background: #FAFAFA;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }

        /* Hero Section */
        .hero-section {
          background: linear-gradient(135deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%);
          padding: 6rem 0 10rem;
          text-align: center;
          position: relative;
          overflow: hidden;
        }

        .hero-bg-1, .hero-bg-2, .hero-bg-3 {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
        }

        .hero-bg-1 { width: 500px; height: 500px; top: -200px; right: -100px; }
        .hero-bg-2 { width: 300px; height: 300px; bottom: -100px; left: -50px; }
        .hero-bg-3 { width: 150px; height: 150px; top: 50%; left: 10%; }

        .hero-container { position: relative; z-index: 2; }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 999px;
          color: white;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
        }

        .hero-title {
          font-size: clamp(2.5rem, 5vw, 3.75rem);
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 1.5rem;
          color: white;
        }

        .text-gradient {
          background: linear-gradient(90deg, #FEF3C7, #FCD34D);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .text-accent { color: #FCD34D; }

        .hero-subtitle {
          font-size: 1.15rem;
          color: rgba(255, 255, 255, 0.9);
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.7;
        }

        /* Input Section */
        .input-section {
          margin-top: -6rem;
          padding-bottom: 4rem;
          position: relative;
          z-index: 10;
        }

        .input-card {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
          max-width: 850px;
          margin: 0 auto;
        }

        .input-tabs {
          display: flex;
          gap: 0;
          margin-bottom: 1.5rem;
          background: #F3F4F6;
          border-radius: 12px;
          padding: 4px;
        }

        .tab-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 0.875rem 1.5rem;
          border: none;
          background: none;
          font-weight: 600;
          font-size: 0.95rem;
          color: #6B7280;
          cursor: pointer;
          border-radius: 10px;
          transition: all 0.2s;
        }

        .tab-btn.active {
          background: white;
          color: #3B82F6;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .text-area-wrapper { position: relative; }

        .text-area {
          width: 100%;
          min-height: 200px;
          padding: 1.25rem;
          border: 2px solid #E5E7EB;
          border-radius: 14px;
          font-size: 1rem;
          font-family: inherit;
          resize: vertical;
          transition: all 0.2s;
          background: #FAFAFA;
        }

        .text-area:focus {
          outline: none;
          border-color: #3B82F6;
          background: white;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }

        .word-count {
          position: absolute;
          bottom: 16px;
          left: 20px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.85rem;
          color: #9CA3AF;
          background: white;
          padding: 4px 10px;
          border-radius: 6px;
        }

        .file-upload-wrapper {
          min-height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .check-btn {
          width: 100%;
          padding: 1.125rem 2rem;
          margin-top: 1rem;
          background: linear-gradient(135deg, #3B82F6, #2563EB);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 1.1rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.2s;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }

        .check-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        .check-btn:disabled {
          background: #9CA3AF;
          cursor: not-allowed;
          box-shadow: none;
        }

        .btn-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* Stats Section */
        .stats-section {
          padding: 4rem 0;
          background: white;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }

        .stat-item { text-align: center; }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #3B82F6, #8B5CF6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .stat-label {
          color: #6B7280;
          font-weight: 500;
          margin-top: 0.25rem;
        }

        /* Section Headers */
        .section-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .section-badge {
          display: inline-block;
          padding: 6px 14px;
          background: #EEF2FF;
          color: #4F46E5;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .section-title {
          font-size: 2.25rem;
          font-weight: 800;
          color: #111827;
          margin-bottom: 0.75rem;
        }

        .section-desc {
          color: #6B7280;
          font-size: 1.1rem;
          max-width: 500px;
          margin: 0 auto;
        }

        /* Features Section */
        .features-section {
          padding: 5rem 0;
          background: #FAFAFA;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }

        @media (max-width: 900px) { .features-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 600px) { .features-grid { grid-template-columns: 1fr; } }

        .feature-card {
          background: white;
          padding: 2rem;
          border-radius: 16px;
          border: 1px solid #E5E7EB;
          transition: all 0.2s;
        }

        .feature-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.08);
        }

        .feature-icon {
          width: 56px;
          height: 56px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.25rem;
        }

        .feature-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #111827;
          margin-bottom: 0.75rem;
        }

        .feature-desc {
          font-size: 0.95rem;
          color: #6B7280;
          line-height: 1.6;
          margin: 0;
        }

        /* How It Works Section */
        .how-section {
          padding: 5rem 0;
          background: white;
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        @media (max-width: 768px) { .steps-grid { grid-template-columns: 1fr; } }

        .step-card {
          text-align: center;
          position: relative;
        }

        .step-num {
          font-size: 3rem;
          font-weight: 800;
          background: linear-gradient(135deg, #3B82F6, #8B5CF6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 1rem;
        }

        .step-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #111827;
          margin-bottom: 0.5rem;
        }

        .step-desc {
          color: #6B7280;
          max-width: 250px;
          margin: 0 auto;
        }

        .step-arrow {
          display: none;
        }

        /* Testimonials Section */
        .testimonials-section {
          padding: 5rem 0;
          background: #FAFAFA;
        }

        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }

        @media (max-width: 900px) { .testimonials-grid { grid-template-columns: 1fr; } }

        .testimonial-card {
          background: white;
          padding: 2rem;
          border-radius: 16px;
          border: 1px solid #E5E7EB;
        }

        .testimonial-stars {
          display: flex;
          gap: 4px;
          margin-bottom: 1rem;
        }

        .testimonial-text {
          font-size: 1rem;
          color: #374151;
          line-height: 1.7;
          margin-bottom: 1.5rem;
        }

        .testimonial-author {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .author-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3B82F6, #8B5CF6);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .author-name {
          font-weight: 600;
          color: #111827;
        }

        .author-role {
          font-size: 0.85rem;
          color: #9CA3AF;
        }

        /* CTA Section */
        .cta-section {
          padding: 5rem 0;
        }

        .cta-card {
          background: linear-gradient(135deg, #1E40AF, #3B82F6);
          border-radius: 24px;
          padding: 4rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .cta-card {
            flex-direction: column;
            text-align: center;
            padding: 3rem 2rem;
          }
        }

        .cta-content h2 {
          color: white;
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 0.5rem;
        }

        .cta-content p {
          color: rgba(255, 255, 255, 0.9);
          font-size: 1.1rem;
        }

        .cta-actions {
          display: flex;
          gap: 1rem;
        }

        .cta-btn-primary, .cta-btn-secondary {
          padding: 1rem 1.75rem;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }

        .cta-btn-primary {
          background: white;
          color: #3B82F6;
          border: none;
        }

        .cta-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .cta-btn-secondary {
          background: transparent;
          color: white;
          border: 2px solid white;
        }

        .cta-btn-secondary:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        @media (max-width: 768px) {
          .hero-title { font-size: 2rem; }
          .hero-subtitle { font-size: 1rem; }
          .input-card { padding: 1.5rem; }
          .section-title { font-size: 1.75rem; }
        }
      `}</style>
    </div>
  );
}

export default Home;
