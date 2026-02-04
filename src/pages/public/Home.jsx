import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowRight,
    BarChart3,
    CheckCircle, ChevronDown,
    FileCheck,
    FileText,
    Fingerprint,
    ScanSearch,
    Shield, Sparkles, Zap
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../../components/shared/FileUpload';
import PaywallModal from '../../components/shared/PaywallModal';
import { useAuth } from '../../context/AuthContext';
import { premiumApi, publicApi } from '../../services/api';

// --- VISUAL COMPONENTS (CSS Art) ---

const VisualAnalysis = () => (
    <div className="relative w-full max-w-sm mx-auto aspect-square md:aspect-[4/3] bg-white rounded-3xl shadow-xl shadow-blue-900/5 border border-blue-50 p-6 flex flex-col items-center justify-center overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl -mr-10 -mt-10 opacity-50" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-100 rounded-full blur-3xl -ml-10 -mb-10 opacity-50" />
        
        {/* Main Content */}
        <div className="relative z-10 w-full space-y-4">
             {/* Progress Bar Item 1 */}
             <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
                 <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                     <ScanSearch size={20} />
                 </div>
                 <div className="flex-1 space-y-2">
                     <div className="flex justify-between text-xs font-bold text-gray-500 uppercase">
                         <span>Scanning Database</span>
                         <span className="text-blue-600">100%</span>
                     </div>
                     <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                         <div className="h-full bg-blue-600 w-full rounded-full" />
                     </div>
                 </div>
             </div>

             {/* Progress Bar Item 2 */}
             <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4 opacity-80 scale-95">
                 <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                     <Fingerprint size={20} />
                 </div>
                 <div className="flex-1 space-y-2">
                     <div className="flex justify-between text-xs font-bold text-gray-500 uppercase">
                         <span>Pattern Matching</span>
                         <span className="text-indigo-600 animate-pulse">Processing...</span>
                     </div>
                     <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                         <div className="h-full bg-indigo-600 w-2/3 rounded-full animate-[shimmer_1.5s_infinite]" />
                     </div>
                 </div>
             </div>
        </div>
    </div>
);

const VisualAiDetect = () => (
    <div className="relative w-full max-w-sm mx-auto aspect-square md:aspect-[4/3] bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl shadow-xl shadow-gray-900/20 p-6 flex items-center justify-center overflow-hidden text-white">
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
         
         <div className="relative z-10 w-full">
             <div className="flex justify-between items-end mb-6 px-2">
                 <div className="text-left">
                     <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">AI Probability</div>
                     <div className="text-4xl font-black text-red-400">92%</div>
                 </div>
                 <div className="text-right">
                    <div className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30">
                        High Risk
                    </div>
                 </div>
             </div>

             {/* Graph Visualization */}
             <div className="flex items-end gap-2 h-32 mb-4">
                 {[40, 60, 30, 80, 50, 90, 70, 40].map((h, i) => (
                     <div key={i} className="flex-1 bg-gray-700/50 rounded-t-lg relative overflow-hidden group">
                         <div 
                            className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-red-600 to-amber-500 transition-all duration-1000"
                            style={{ height: `${h}%` }}
                         />
                     </div>
                 ))}
             </div>
             
             <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                 <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                 <span>Detected: GPT-5.2 Pattern</span>
             </div>
         </div>
    </div>
);

const VisualReport = () => (
    <div className="relative w-full max-w-sm mx-auto aspect-square md:aspect-[4/3] bg-emerald-50 rounded-3xl shadow-xl shadow-emerald-900/5 border border-emerald-100 p-6 flex items-center justify-center overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-200 rounded-full blur-3xl -mr-10 -mt-10 opacity-40" />
        
        <div className="relative z-10 bg-white rounded-2xl shadow-sm border border-emerald-100 p-6 w-full max-w-[280px] rotate-3 hover:rotate-0 transition-transform duration-500">
             <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
                 <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                     <FileCheck size={20} />
                 </div>
                 <div>
                     <div className="font-bold text-gray-900 text-sm">Validasi Dokumen</div>
                     <div className="text-xs text-gray-400">ID: #882190</div>
                 </div>
             </div>
             
             <div className="space-y-3">
                 <div className="flex justify-between items-center">
                     <span className="text-xs font-medium text-gray-500">Status</span>
                     <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Passed</span>
                 </div>
                 <div className="flex justify-between items-center">
                     <span className="text-xs font-medium text-gray-500">Originalitas</span>
                     <span className="text-xs font-bold text-gray-900">100%</span>
                 </div>
                 <div className="flex justify-between items-center">
                     <span className="text-xs font-medium text-gray-500">Plagiarisme</span>
                     <span className="text-xs font-bold text-gray-900">0%</span>
                 </div>
             </div>

             <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Certified by PlagCheck</div>
             </div>
        </div>
    </div>
);

// --- SUB-COMPONENTS ---

const FAQItem = ({ question, answer, isOpen, onClick }) => (
  <div className="border-b border-gray-100 last:border-0">
    <button 
      onClick={onClick}
      className="w-full py-4 md:py-5 flex items-center justify-between text-left focus:outline-none group"
    >
      <span className={`text-base md:text-lg font-bold transition-colors ${isOpen ? 'text-primary-600' : 'text-gray-900 group-hover:text-primary-600'}`}>
        {question}
      </span>
      <ChevronDown 
        className={`text-gray-400 transition-transform duration-300 flex-shrink-0 ml-4 ${isOpen ? 'rotate-180 text-primary-600' : ''}`} 
      />
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <p className="pb-5 text-gray-500 leading-relaxed text-sm md:text-base">
            {answer}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const FeatureSection = ({ icon: Icon, title, desc, points, reversed, color, VisualComponent }) => (
  <div className="py-12 md:py-24">
    <div className="container px-4 md:px-6">
      <div className={`flex flex-col md:flex-row items-center gap-10 md:gap-20 ${reversed ? 'md:flex-row-reverse' : ''}`}>
        {/* Text Content */}
        <div className="flex-1 space-y-8">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-${color}-50 text-${color}-600`}>
            <Icon size={32} />
          </div>
          <div>
            <h3 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight mb-4">
                {title}
            </h3>
            <p className="text-lg text-gray-500 leading-relaxed mb-8">
                {desc}
            </p>
          </div>
          <ul className="space-y-4">
            {points.map((point, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle className={`mt-1 text-${color}-600 flex-shrink-0`} size={20} />
                <span className="text-gray-700 font-bold text-base md:text-lg">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Visual Decoration */}
        <div className="flex-1 w-full flex justify-center perspective-1000">
            <VisualComponent />
        </div>
      </div>
    </div>
  </div>
);

// --- MAIN PAGE ---

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('text');
  const [paywallData, setPaywallData] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const handleCheck = async () => {
    if (!text && !file) return;
    setLoading(true);
    try {
      const result = user ? await premiumApi.submitCheck(text, file) : await publicApi.submitCheck(text, file);
      if (result.paywall_required) {
        setPaywallData({ ...result, limit: result.word_count > 1000 ? 1000 : 5, registered: !!user });
      } else {
        navigate(`/result/${result.check_id || result.id}`);
      }
    } catch (error) {
      if (error.response?.status === 402 || error.response?.status === 413) {
         setPaywallData({ paywall_required: true, reason: 'LIMIT', message: 'Limit reached.', registered: !!user });
      } else {
        alert('Terjadi kesalahan. Coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
  const checkDisabled = loading || (!text && !file);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 pb-20 md:pb-0">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-32 pb-16 md:pt-48 md:pb-32 overflow-hidden">
         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-white pointer-events-none" />
         
         <div className="container relative z-10 px-4 md:px-6 text-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white shadow-sm border border-blue-100 text-blue-700 text-sm font-bold mb-8"
            >
              <Sparkles size={14} className="text-blue-500 fill-blue-500" />
              <span>Teknologi AI Hybrid Terbaru 2.0</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-8 text-gray-900"
            >
              Deteksi <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">AI Rewriter</span> <br className="hidden md:block" />
              & Plagiarisme Akurat
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="text-xl text-gray-500 max-w-2xl mx-auto mb-12 leading-relaxed font-medium"
            >
              Pastikan dokumen Anda 100% orisinal. Algoritma kami mengenali tulisan ChatGPT, Gemini, dan Claude dengan presisi tinggi.
            </motion.p>

            {/* MAIN INPUT CARD */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="max-w-4xl mx-auto bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/10 border border-gray-100 p-3"
            >
               <div className="bg-gray-50/50 rounded-[2rem] p-4 md:p-8">
                  {/* Tabs */}
                  <div className="flex gap-1 bg-gray-200/50 p-1.5 rounded-2xl mb-6 max-w-sm mx-auto md:mx-0">
                     <button onClick={() => setActiveTab('text')} className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === 'text' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Input Teks</button>
                     <button onClick={() => setActiveTab('file')} className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${activeTab === 'file' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>Upload File</button>
                  </div>

                  {/* Input Area */}
                  <div className="relative mb-6">
                     {activeTab === 'text' ? (
                       <textarea
                         className="w-full min-h-[200px] bg-transparent text-lg md:text-xl resize-none outline-none placeholder-gray-300 font-medium"
                         placeholder="Paste tulisan Anda di sini..."
                         value={text}
                         onChange={(e) => setText(e.target.value)}
                         disabled={loading}
                       />
                     ) : (
                       <div className="h-[220px] flex items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl hover:border-blue-400 hover:bg-blue-50/10 transition-colors bg-white">
                         <FileUpload onFileSelect={setFile} selectedFile={file} onClear={() => setFile(null)} />
                       </div>
                     )}
                     
                     {activeTab === 'text' && (
                       <div className="absolute bottom-0 right-0 text-xs font-bold text-gray-400 bg-white border border-gray-100 px-3 py-1.5 rounded-lg shadow-sm">
                         {wordCount} Kata
                       </div>
                     )}
                  </div>

                  {/* Action Button */}
                  <button 
                    onClick={handleCheck} disabled={checkDisabled}
                    className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-1 ${
                      checkDisabled 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
                      : 'bg-blue-600 text-white active:scale-[0.99]'
                    }`}
                  >
                    {loading ? <span className="animate-pulse">Sedang Menganalisis...</span> : <>Mulai Pemeriksaan Gratis <ArrowRight size={22} /></>}
                  </button>
               </div>
            </motion.div>
         </div>
      </section>

      {/* 2. STATS */}
      <section className="py-12 bg-white border-y border-gray-100">
         <div className="container px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-gray-100/50">
               {[ 
                 { val: '2 Juta+', lbl: 'Dokumen Diperiksa', icon: FileText }, { val: '99.8%', lbl: 'Akurasi Deteksi', icon: BarChart3 }, 
                 { val: '< 10dtk', lbl: 'Kecepatan Rata-rata', icon: Zap }, { val: '24/7', lbl: 'Sistem Aktif', icon: CheckCircle } 
               ].map((s, i) => (
                 <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-1">
                        <s.icon size={20} />
                    </div>
                    <div className="text-3xl font-black text-gray-900 tracking-tight">{s.val}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">{s.lbl}</div>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* 3. FEATURES WITH CSS ART */}
      <section className="bg-gradient-to-b from-white to-gray-50">
         <FeatureSection 
           icon={Zap} color="blue"
           title="Analisis Super Cepat"
           desc="Mesin kami memindai database global secara realtime dalam hitungan detik. Tidak perlu menunggu lama untuk hasil yang presisi."
           points={["Penyandingan database realtime", "Algoritma asinkronus", "Hasil instan tanpa antri"]}
           VisualComponent={VisualAnalysis}
         />
         <FeatureSection 
           icon={Shield} color="indigo" reversed
           title="Deteksi AI Generatif"
           desc="Identifikasi pola penulisan yang dibuat oleh AI. Kami dapat membedakan mana tulisan manusia dan mana buatan GPT-5.2 atau Claude 4."
           points={["Analisis Burstiness & Perplexity", "Highlight kalimat AI spesifik", "Skor probabilitas detail"]}
           VisualComponent={VisualAiDetect}
         />
         <FeatureSection 
           icon={FileText} color="emerald"
           title="Laporan Terpercaya"
           desc="Dapatkan bukti otentik yang dapat diunduh. Laporan kami diakui untuk kebutuhan akademik dan profesional."
           points={["Sertifikat lolos uji PDF", "Detail sumber plagiarisme", "Share link hasil pemeriksaan"]}
           VisualComponent={VisualReport}
         />
      </section>

      {/* 4. FAQ */}
      <section className="py-20 md:py-32 bg-white">
        <div className="container px-4 max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 mb-4">Pertanyaan Umum</h2>
            <p className="text-gray-500 text-lg">Jawaban untuk rasa penasaran Anda.</p>
          </div>
          <div className="space-y-4">
             {[
                { q: "Apakah dokumen saya aman?", a: "Sangat aman. Kami menggunakan enkripsi SSL 256-bit dan tidak menyimpan teks Anda di database publik untuk diperjualbelikan." },
                { q: "Apa bedanya Free vs Premium?", a: "Versi Gratis memiliki limit harian 1000 kata. Premium memberikan akses unlimited, cek file PDF besar, dan laporan download." },
                { q: "Bisa deteksi AI apa saja?", a: "Model kami dilatih untuk mendeteksi output dari GPT-5.2, Gemini 2.0, Claude 4, dan Llama 4. Akurasi terus ditingkatkan setiap minggu." }
             ].map((item, i) => (
                <FAQItem 
                  key={i} question={item.q} answer={item.a} 
                  isOpen={openFaqIndex === i} onClick={() => setOpenFaqIndex(openFaqIndex === i ? -1 : i)} 
                />
             ))}
          </div>
        </div>
      </section>

      {/* 5. CTA BOTTOM */}
      <section className="py-24 container px-4 text-center">
         <div className="max-w-5xl mx-auto bg-gray-900 rounded-[3rem] p-12 md:p-20 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] -translate-x-1/3 translate-y-1/3" />
            
            <div className="relative z-10">
                <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">Siap Menulis Karya Original?</h2>
                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                    <button onClick={() => navigate('/register')} className="px-10 py-5 bg-white text-gray-900 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-transform hover:scale-105 shadow-xl">
                    Buat Akun Gratis Sekarang
                    </button>
                    <button onClick={() => navigate('/pricing')} className="px-10 py-5 bg-transparent border border-white/20 text-white rounded-2xl font-bold text-lg hover:bg-white/10 transition-colors">
                    Lihat Paket Premium
                    </button>
                </div>
            </div>
         </div>
      </section>

      <PaywallModal data={paywallData} onClose={() => setPaywallData(null)} />
    </div>
  );
}

export default Home;
