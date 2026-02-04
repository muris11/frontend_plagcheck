import { Ban, CheckCircle, ChevronLeft, Clock, Download, FileText, Share2, Sparkles, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { premiumApi, publicApi } from '../../services/api';

// --- COMPONENTS ---

const GaugeChart = ({ score, size = 180 }) => {
    // 0 = Human (Green), 100 = AI (Red)
    const isHighAi = score > 50;
    const color = isHighAi ? '#ef4444' : '#10b981'; // tailwind red-500 : emerald-500
    
    // SVG Geometry
    const strokeWidth = 15;
    const radius = size / 2 - strokeWidth;
    const circumference = Math.PI * radius; // Half circle
    const progress = (score / 100) * circumference;

    return (
        <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size / 1.6 }}>
            <svg width={size} height={size / 1.8} className="overflow-visible">
                {/* Defs for Gradient */}
                <defs>
                   <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                       <stop offset="0%" stopColor="#10b981" />
                       <stop offset="50%" stopColor="#f59e0b" />
                       <stop offset="100%" stopColor="#ef4444" />
                   </linearGradient>
                </defs>

                {/* Background Track */}
                <path
                    d={`M ${strokeWidth},${size/2} A ${radius},${radius} 0 0,1 ${size-strokeWidth},${size/2}`}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                />

                {/* Progress Arc */}
                <path
                    d={`M ${strokeWidth},${size/2} A ${radius},${radius} 0 0,1 ${size-strokeWidth},${size/2}`}
                    fill="none"
                    stroke="url(#scoreGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - progress}
                    className="transition-all duration-1000 ease-out"
                />
            </svg>
            
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[20%] text-center">
                <div className="text-5xl font-black text-gray-900 tracking-tighter" style={{ color: color }}>
                    {Math.round(score)}%
                </div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                    Probabilitas AI
                </div>
            </div>
        </div>
    );
};

// --- MAIN PAGE ---

function Result() {
  const { checkId } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState(0); // 0: Init, 1: Scanning, 2: AI Check, 3: Finalizing
  const [error, setError] = useState('');
  const [humanizing, setHumanizing] = useState(false);
  const [humanizedText, setHumanizedText] = useState(null);

  // Loading Animation Sequence
  useEffect(() => {
    if (!loading) return;
    const timeouts = [];
    timeouts.push(setTimeout(() => setLoadingStep(1), 500));
    timeouts.push(setTimeout(() => setLoadingStep(2), 2000));
    timeouts.push(setTimeout(() => setLoadingStep(3), 3500));
    return () => timeouts.forEach(clearTimeout);
  }, [loading]);

  useEffect(() => {
    const fetchResult = async () => {
      // UUID Validation
      const uuidRegex = /^([0-9a-f]{32}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
      if (!checkId || !uuidRegex.test(checkId)) {
        setError('ID Pemeriksaan tidak valid.');
        setLoading(false);
        return;
      }

      try {
        const apiCall = user ? premiumApi.getCheckResult : publicApi.getCheckResult;
        
        let data;
        try {
             data = await apiCall(checkId);
        } catch (e) {
             if (user && e.response?.status === 404) {
                 // Try public endpoint fallback for logged in users viewing old links
                 data = await publicApi.getCheckResult(checkId);
             } else {
                 throw e;
             }
        }

        // Poll if still in progress
        if (data.status === 'processing' || data.status === 'queued') {
            setTimeout(fetchResult, 3000);
            return;
        }

        setResult(data);
        setTimeout(() => setLoading(false), 800); // Slight delay to finish animation
      } catch (err) {
        if (err.response?.status === 404) setError('Dokumen tidak ditemukan.');
        else setError('Terjadi kesalahan saat mengambil data.');
        setLoading(false);
      }
    };
    fetchResult();
  }, [checkId, user]);

  const handleHumanize = async () => {
    if (humanizing) return;
    setHumanizing(true);
    try {
      const api = user ? premiumApi : publicApi;
      const response = await api.humanizeText(checkId);
      setHumanizedText(response.humanized_text);
    } catch (err) {
      alert('Gagal melakukan humanize.');
    } finally {
      setHumanizing(false);
    }
  };

  const renderContent = () => {
      const text = result?.text || '';
      const highlights = result?.ai_highlights || [];
      
      if (!text) return <p className="text-gray-400 italic">Konten teks tidak tersedia.</p>;
      if (!highlights.length) return <p className="font-serif text-lg leading-relaxed text-gray-800 whitespace-pre-wrap">{text}</p>;

      // Highlighting Logic
      const sortedHighlights = highlights.map(h => ({...h, type: 'ai'})).sort((a,b) => a.start - b.start);
      const elements = [];
      let cursor = 0;

      sortedHighlights.forEach((h, i) => {
          if (h.start < cursor) return; // Skip overlaps
          
          // Text before match
          if (h.start > cursor) {
              elements.push(<span key={`txt-${i}`}>{text.slice(cursor, h.start)}</span>);
          }

          // Match
          const isHigh = h.score >= 80;
          elements.push(
              <span key={`hl-${i}`} className="group relative">
                  <span className={`${isHigh ? 'bg-red-100 text-red-900 border-b-2 border-red-200' : 'bg-amber-100 text-amber-900 border-b-2 border-amber-200'} rounded-sm px-0.5 pb-0.5 mx-0.5 cursor-help transition-colors hover:bg-opacity-80`}>
                      {text.slice(h.start, Math.min(text.length, h.end))}
                  </span>
                  {/* Tooltip */}
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      {Math.round(h.score)}% AI Probability
                  </span>
              </span>
          );
          cursor = h.end;
      });

      if (cursor < text.length) elements.push(<span key="txt-end">{text.slice(cursor)}</span>);

      return <div className="font-serif text-lg text-gray-800 leading-relaxed whitespace-pre-wrap text-justify">{elements}</div>;
  };

  // --- LOADING SCREEN ---
  if (loading) {
     const steps = [
         { id: 1, text: 'Memindai Struktur Kalimat...' },
         { id: 2, text: 'Mendeteksi Pola Generative AI...' },
         { id: 3, text: 'Menyusun Laporan Akhir...' }
     ];

     return (
         <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4">
             <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 max-w-md w-full text-center relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gray-100">
                     <div 
                        className="h-full bg-primary-600 transition-all duration-1000 ease-linear"
                        style={{ width: `${(loadingStep / 3) * 100}%` }} 
                     />
                 </div>
                 
                 <div className="w-20 h-20 mx-auto mb-8 relative">
                     <div className="absolute inset-0 border-4 border-gray-100 rounded-full animate-ping opacity-20" />
                     <div className="w-full h-full border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
                     <div className="absolute inset-0 flex items-center justify-center text-primary-600">
                         <Sparkles size={24} fill="currentColor" />
                     </div>
                 </div>

                 <h2 className="text-2xl font-bold text-gray-900 mb-6">Menganalisis Dokumen</h2>
                 
                 <div className="space-y-4 text-left">
                     {steps.map((s, i) => (
                         <div key={s.id} className={`flex items-center gap-3 transition-opacity duration-500 ${loadingStep >= s.id ? 'opacity-100' : 'opacity-30'}`}>
                             <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${loadingStep > s.id ? 'bg-green-500 border-green-500 text-white' : loadingStep === s.id ? 'border-primary-600 text-primary-600' : 'border-gray-200'}`}>
                                 {loadingStep > s.id ? <CheckCircle size={14} /> : <span className="w-2 h-2 rounded-full bg-current" />}
                             </div>
                             <span className={`font-medium ${loadingStep === s.id ? 'text-primary-600' : 'text-gray-500'}`}>{s.text}</span>
                         </div>
                     ))}
                 </div>
             </div>
         </div>
     );
  }

  if (error || result?.status === 'failed') {
      return (
          <div className="min-h-screen bg-surface-50 flex flex-col items-center justify-center p-4 pt-20">
              <div className="bg-white p-8 rounded-3xl shadow-lg text-center max-w-md">
                  <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><Ban size={32} /></div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Gagal Memuat Hasil</h2>
                  <p className="text-gray-500 mb-6">{error || 'Analisis gagal diproses.'}</p>
                  <Link to="/" className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black">Kembali ke Beranda</Link>
              </div>
          </div>
      );
  }

  // Trust the backend AI score - do not recalculate from highlights
  const aiScore = Math.round(result.ai_score || 0);

  return (
    <div className="min-h-screen bg-surface-50 pb-20 pt-24 md:pt-32">
        <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm hidden">
           {/* Sticky Header for scrolling usually goes here, skipping for simplicity in this prompt */}
        </header>

        <div className="container mx-auto px-4 lg:px-6">
            {/* TOP BAR */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
               <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 font-bold text-sm transition-colors">
                   <ChevronLeft size={20} /> Kembali
               </Link>
               
               <div className="flex items-center gap-3">
                   <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm text-sm">
                       <Download size={16} /> <span className="hidden md:inline">Export PDF</span>
                   </button>
                   <button onClick={() => navigator.clipboard.writeText(window.location.href)} className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors shadow-md hover:-translate-y-0.5 text-sm">
                       <Share2 size={16} /> <span className="hidden md:inline">Bagikan</span>
                   </button>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* SIDEBAR (Sticky Desktop) */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="lg:sticky lg:top-32 space-y-6">
                        
                        {/* SCORE CARD */}
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 text-center relative overflow-hidden">
                            <h2 className="text-lg font-bold text-gray-900 mb-8">Hasil Analisis</h2>
                            <div className="flex justify-center mb-6">
                                <GaugeChart score={aiScore} />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-gray-50">
                                <div>
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Kata</div>
                                    <div className="text-xl font-black text-gray-900">{result.word_count || 0}</div>
                                </div>
                                <div>
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Waktu</div>
                                    <div className="text-xl font-black text-gray-900">
                                        <Clock size={16} className="inline mr-1 text-gray-300" />
                                        {result.processing_time?.toFixed(1) || '0.5'}s
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* AI HUMANIZER CTA */}
                        {aiScore > 20 && (
                            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2rem] p-6 text-white text-center shadow-xl shadow-indigo-200">
                                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                                    <Wand2 size={24} />
                                </div>
                                <h3 className="font-bold text-lg mb-2">Humanize Teks Ini?</h3>
                                <p className="text-indigo-100 text-xs mb-6 leading-relaxed">
                                    Ubah tulisan AI menjadi natural agar lolos deteksi Turnitin & GPTZero.
                                </p>
                                <button 
                                    onClick={handleHumanize}
                                    disabled={humanizing}
                                    className="w-full py-3 bg-white text-indigo-700 font-black rounded-xl hover:bg-gray-50 transition-all shadow-lg active:scale-95 disabled:opacity-70"
                                >
                                    {humanizing ? 'Sedang Memproses...' : 'Mulai Humanize (Beta)'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* MAIN CONTENT */}
                <div className="lg:col-span-8 space-y-8">
                    
                    {/* Humanized Result */}
                    {humanizedText && (
                        <div className="bg-emerald-50 rounded-[2.5rem] border border-emerald-100 overflow-hidden shadow-sm">
                            <div className="px-8 py-6 bg-emerald-100/50 border-b border-emerald-100 flex items-center justify-between">
                                <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                                    <CheckCircle size={20} /> Hasil Humanize
                                </h3>
                                <button onClick={() => navigator.clipboard.writeText(humanizedText)} className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg shadow-sm hover:shadow">
                                    Salin
                                </button>
                            </div>
                            <div className="p-8 font-serif text-lg text-gray-800 whitespace-pre-wrap leading-relaxed">
                                {humanizedText}
                            </div>
                        </div>
                    )}

                    {/* Original Analysis */}
                    <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 min-h-[500px] flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-100 flex flex-wrap gap-4 justify-between items-center bg-gray-50/50 rounded-t-[2.5rem]">
                             <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                 <FileText size={20} className="text-gray-400" />
                                 Detail Dokumen
                             </h3>
                             <div className="flex gap-4 text-xs font-bold text-gray-500">
                                 <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> AI Tinggi</span>
                                 <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> AI Sedang</span>
                             </div>
                        </div>
                        
                        <div className="p-8 md:p-10">
                            {renderContent()}
                        </div>
                    </div>
                    
                    <div className="text-center">
                        <p className="text-gray-400 text-xs font-bold tracking-widest uppercase">
                            PlagCheck Intelligence Engine v2.0
                        </p>
                    </div>

                </div>
            </div>
        </div>
    </div>
  );
}

export default Result;
