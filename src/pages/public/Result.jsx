import { AlertTriangle, Ban, CheckCircle, Clock, Cpu, Download, FileText, Share2, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { premiumApi, publicApi } from '../../services/api';

const ScoreRing = ({ percentage, color, label, sublabel }) => {
  const radius = 58;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 0.5;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-40 h-40 flex items-center justify-center">
        <svg
          height={radius * 2 + 20}
          width={radius * 2 + 20}
          className="-rotate-90 transform"
          viewBox={`0 0 ${radius * 2 + 20} ${radius * 2 + 20}`}
        >
          {/* Track */}
          <circle
            stroke="#F1F5F9"
            strokeWidth={stroke}
            fill="transparent"
            r={normalizedRadius}
            cx="50%"
            cy="50%"
            strokeLinecap="round"
          />
          {/* Progress */}
          <circle
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ 
                strokeDashoffset, 
                transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            strokeLinecap="round"
            fill="transparent"
            r={normalizedRadius}
            cx="50%"
            cy="50%"
          />
        </svg>
        
        {/* Centered Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-800 pt-1">
             <span className="text-4xl font-black tracking-tight leading-none" style={{ color: color }}>
                {Math.round(percentage)}%
             </span>
             <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{sublabel}</span>
        </div>
      </div>
      <span className="mt-2 text-base font-bold text-gray-800">{label}</span>
      <p className="text-xs text-gray-400 mt-0.5 max-w-[12rem] text-center">Berdasarkan analisis AI</p>
    </div>
  );
};

function Result() {
  const { checkId } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDataReady, setIsDataReady] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [humanizing, setHumanizing] = useState(false);
  const [humanizedText, setHumanizedText] = useState(null);

  useEffect(() => {
    setProgress(0);
    setIsDataReady(false);
    let interval;
    
    // UUID validation
    const uuidRegex = /^([0-9a-f]{32}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
    if (!checkId || !uuidRegex.test(checkId)) {
      setError('Format ID pemeriksaan tidak valid.');
      setLoading(false);
      return;
    }
    
    const fetchResult = async () => {
      try {
        let data;
        const apiCall = user ? premiumApi.getCheckResult : publicApi.getCheckResult;
        
        try {
             data = await apiCall(checkId);
        } catch (err) {
             // Fallback if premium fails (e.g., trying to access public result as user)
             if (err?.response?.status === 404 && user) {
                 data = await publicApi.getCheckResult(checkId);
             } else {
                 throw err;
             }
        }

        setResult(data);
        // Only update progress from backend if NOT ready yet (to avoid visual jumps backwards)
        if (!isDataReady && typeof data.progress_percent === 'number' && data.progress_percent > progress) {
          setProgress(data.progress_percent);
        }
        
        if (data.status === 'done') {
          clearInterval(interval);
          setIsDataReady(true); // Trigger fast-forward
        } else if (data.status === 'failed') {
          clearInterval(interval);
          setLoading(false); // Show error immediately
        }
      } catch (err) {
        // Only show error if we strictly can't find it or server error
        if (loading) { 
             console.error(err);
             if (err.response?.status === 404) {
                 setError('Data pemeriksaan tidak ditemukan.');
                 clearInterval(interval);
                 setLoading(false);
             }
        }
      }
    };
    
    fetchResult();
    interval = setInterval(fetchResult, 3000); 
    return () => clearInterval(interval);
  }, [checkId, user]);

  useEffect(() => {
    // Animation Loop
    if (!loading) return;
    
    const timer = setInterval(() => {
      setProgress((prev) => {
         // If data is ready, fast-forward to 100
         if (isDataReady) {
             const next = prev + 5; // Fast forward
             if (next >= 100) {
                 clearInterval(timer);
                 // Small delay before showing result to let user see "100%"
                 setTimeout(() => setLoading(false), 500);
                 return 100;
             }
             return next;
         }

         // Normal simulation (faster than before)
         if (prev >= 95) return prev; // Hold at 95%
         
         // Stages: 0-30 (Fast), 30-70 (Medium), 70-90 (Slow)
         const increment = prev < 30 ? 2 : prev < 70 ? 0.8 : 0.2;
         return prev + Math.random() * increment;
      });
    }, 50); // Very fast updates (50ms) for smooth animation
    
    return () => clearInterval(timer);
  }, [loading, isDataReady]);

  const handleExport = () => {
    window.print();
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      alert('Link hasil analisis berhasil disalin!');
    } catch {
      // Fallback for older browsers
      prompt('Salin link berikut:', url);
    }
  };

  const handleHumanize = async () => {
    if (humanizing) return;
    setHumanizing(true);
    try {
      const api = user ? premiumApi : publicApi;
      const response = await api.humanizeText(checkId);
      setHumanizedText(response.humanized_text);
    } catch (err) {
      console.error('Humanize failed:', err);
      alert('Gagal melakukan humanize. Silakan coba lagi.');
    } finally {
      setHumanizing(false);
    }
  };

  const renderTextAnalysis = () => {
    const inputText = result?.text || '';
    const aiHighlights = Array.isArray(result?.ai_highlights) ? result.ai_highlights : [];

    if (!inputText) return <div className="text-gray-400 italic p-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">Teks dokumen tidak tersedia untuk ditampilkan.</div>;

    // Only AI highlights now
    const allHighlights = aiHighlights.map(h => ({ ...h, type: 'ai' })).sort((a, b) => a.start - b.start);

    if (!allHighlights.length) return <p className="font-serif text-lg leading-relaxed text-gray-800 whitespace-pre-wrap text-justify">{inputText}</p>;

    const output = [];
    let cursor = 0;

    allHighlights.forEach((h, index) => {
      const start = Math.max(0, h.start);
      const end = Math.min(inputText.length, h.end);
      
      // Skip if this overlaps with previous (already rendered)
      if (start < cursor) return;

      // Text before highlight
      if (start > cursor) {
        output.push(<span key={`t-${index}-${cursor}`}>{inputText.slice(cursor, start)}</span>);
      }

      // AI highlight style
      const isHighAi = h.score >= 80;
      const bgClass = isHighAi 
        ? 'bg-red-50/80 text-gray-900 border-b-2 border-red-200' 
        : 'bg-amber-50/80 text-gray-900 border-b-2 border-amber-200';
      const tooltipColor = isHighAi ? 'bg-red-500' : 'bg-amber-500';
      const tooltipText = `${Math.round(h.score)}% AI`;

      output.push(
        <span key={`m-${index}-${start}`} className="group relative inline cursor-default">
            <mark className={`${bgClass} rounded-sm px-0.5 pb-0.5 mx-0.5 transition-colors hover:bg-opacity-100`}>
              {inputText.slice(start, end)}
            </mark>
            {/* Tooltip */}
            <span className={`absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-0.5 text-[10px] font-bold text-white rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap ${tooltipColor}`}>
                {tooltipText}
            </span>
        </span>
      );
      cursor = end;
    });

    if (cursor < inputText.length) {
      output.push(<span key="t-last">{inputText.slice(cursor)}</span>);
    }

    return <div className="font-serif text-lg leading-relaxed text-gray-800 whitespace-pre-wrap text-justify selection:bg-blue-100 selection:text-blue-900">{output}</div>;
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pt-28">
        <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] max-w-md w-full text-center border border-gray-100">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500 shadow-sm">
             <AlertTriangle size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">Terjadi Kesalahan</h2>
          <p className="text-gray-500 mb-8">{error}</p>
          <Link to="/" className="inline-flex items-center justify-center px-8 py-3.5 text-base font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 w-full transition-all hover:shadow-lg transform hover:-translate-y-0.5">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  // LOADING STATE
  if (!result || !result.status || (result.status !== 'done' && result.status !== 'failed')) {
     const percent = Math.min(Math.round(progress), 99); // Never show 100% while loading
     
     const getStep = () => {
       if (percent < 40) return 1;
       return 2;
     };
     const currentStep = getStep();
     
     const steps = [
       { 
         id: 1, 
         title: 'Analisis Linguistik', 
         desc: 'Memeriksa struktur dan pola kata...',
         icon: <FileText size={20} />,
         activeIcon: <FileText size={20} className="animate-pulse text-blue-500" />
       },
       { 
         id: 2, 
         title: 'Deteksi Konten AI', 
         desc: 'Memindai jejak digital AI...',
         icon: <Cpu size={20} />,
         activeIcon: <Cpu size={20} className="animate-spin text-amber-500" />
       }
     ];

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 pt-28">
        <div className="w-full max-w-lg bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-20"></div>
              <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
              <div 
                className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent transition-all duration-300"
                style={{ 
                    transform: `rotate(${percent * 3.6}deg)`,
                    transition: 'transform 0.5s ease-out'
                }}
              ></div>
              <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-black text-gray-900">{percent}%</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 text-center mb-2 tracking-tight">Menganalisis Dokumen</h2>
            <p className="text-gray-500 text-center text-sm mb-10">Mohon tunggu, AI sedang memvalidasi konten...</p>

            <div className="space-y-4">
              {steps.map((step) => {
                const isActive = step.id === currentStep;
                const isCompleted = step.id < currentStep;
                
                return (
                  <div 
                    key={step.id} 
                    className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-500 border ${
                      isActive 
                        ? 'bg-blue-50/50 border-blue-200 shadow-sm scale-[1.02]' 
                        : 'bg-transparent border-transparent opacity-80'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                      isCompleted 
                        ? 'bg-green-100 text-green-600' 
                        : isActive 
                          ? 'bg-white' 
                          : 'bg-gray-100 text-gray-400'
                    }`}>
                      {isCompleted ? <CheckCircle size={24} className="text-green-500" /> : (isActive ? step.activeIcon : step.icon)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className={`font-bold ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                          {step.title}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full animate-pulse">
                            Sedang Proses
                          </span>
                        )}
                        {isCompleted && (
                          <CheckCircle size={16} className="text-green-500" />
                        )}
                      </div>
                      <p className={`text-xs ${isActive ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
        </div>
      </div>
    );
  }

  const isFailed = result?.status === 'failed';
  if (isFailed) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pt-28">
            <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-gray-100">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                <Ban size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Analisis Gagal</h2>
            <p className="text-gray-500 mb-6">Maaf, kami tidak dapat menyelesaikan pemeriksaan dokumen ini.</p>
            <Link to="/" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 w-full transition-colors">
                Coba Lagi
            </Link>
            </div>
        </div>
      );
  }

  // SCORING LOGIC - Use backend AI score directly
  const aiScore = Math.round(result.ai_score || 0);
  const humanScore = 100 - aiScore;

  return (
    <div className="bg-[#F8FAFC] min-h-screen font-sans text-gray-900 pb-20 pt-28 md:pt-32">
      
      {/* Page Header */}
      <div className="container mx-auto px-4 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-gray-500 hover:text-gray-900 shadow-sm border border-gray-200 hover:border-gray-300 transition-all">
                    <span className="sr-only">Back</span>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </Link>
                <div>
                   <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Hasil Analisis AI</h1>
                   <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                       <Clock size={14} className="text-gray-400" />
                       <span>{new Date(result.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</span>
                       <span className="text-gray-300">•</span>
                       <span>{result.word_count?.toLocaleString() || 0} Kata</span>
                   </div>
                </div>
            </div>
            
            <div className="flex items-center gap-3">
                 <button onClick={handleShare} className="flex items-center gap-2 px-4 py-2.5 text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all text-sm font-bold shadow-sm">
                    <Share2 size={18} />
                    <span>Bagikan</span>
                 </button>
                 <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl transition-all text-sm font-bold shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                     <Download size={18} />
                     <span>Unduh Laporan</span>
                 </button>
            </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
             
             {/* LEFT COLUMN: Sticky Sidebar Stats */}
             <div className="lg:col-span-4 space-y-6">
                 <div className="sticky top-40 space-y-6">
                     
                     {/* PRIMARY SCORE CARD */}
                     <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100">
                         <div className="text-center mb-8">
                             <h3 className="text-base font-bold text-gray-900 uppercase tracking-widest">Skor Keaslian</h3>
                             <p className="text-xs text-gray-400 mt-1">AI vs Manusia</p>
                         </div>
                         
                         <div className="mb-8">
                            <ScoreRing 
                                percentage={aiScore} 
                                color={aiScore >= 80 ? '#ef4444' : aiScore >= 50 ? '#eab308' : '#22c55e'} 
                                label={aiScore >= 80 ? 'Sangat Mencurigakan' : aiScore >= 50 ? 'Terindikasi AI' : 'Sangat Asli'}
                                sublabel="SKOR AI"
                            />
                         </div>

                         {/* Mini Stats Grid */}
                         <div className="grid grid-cols-2 gap-4">
                             <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Skor Manusia</div>
                                 <div className={`text-2xl font-black ${humanScore >= 80 ? 'text-emerald-500' : 'text-gray-700'}`}>{humanScore}%</div>
                             </div>
                             <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-center">
                                 <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Jumlah Kata</div>
                                 <div className="text-2xl font-black text-gray-700">{result.word_count?.toLocaleString() || 0}</div>
                             </div>
                         </div>
                     </div>

                     {/* AI HUMANIZER CARD */}
                     {aiScore >= 30 && (
                       <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-3xl p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-purple-100">
                           <div className="flex items-center gap-3 mb-4">
                               <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                   <Wand2 size={24} />
                               </div>
                               <div>
                                   <h3 className="text-base font-bold text-gray-900">AI Humanizer</h3>
                                   <p className="text-xs text-gray-500">Ubah teks AI menjadi natural</p>
                               </div>
                           </div>
                           
                           <p className="text-sm text-gray-600 mb-4">
                               Terdeteksi konten AI sebesar <strong>{aiScore}%</strong>. Klik tombol di bawah untuk mengubah bagian yang terdeteksi AI menjadi tulisan yang lebih natural dan manusiawi.
                           </p>
                           
                           <button 
                               onClick={handleHumanize} 
                               disabled={humanizing}
                               className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl transition-all text-sm font-bold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                               {humanizing ? (
                                   <>
                                       <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                       Memproses...
                                   </>
                               ) : (
                                   <>
                                       <Wand2 size={18} />
                                       Humanize Teks AI
                                   </>
                               )}
                           </button>
                       </div>
                     )}
                 </div>
             </div>

             {/* RIGHT COLUMN: Document Viewer */}
             <div className="lg:col-span-8">
                 {/* Humanized Result (if available) */}
                 {humanizedText && (
                   <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl shadow-[0_4px_24px_rgb(0,0,0,0.02)] border border-green-200 mb-8 overflow-hidden">
                       <div className="px-8 py-6 border-b border-green-100 flex items-center justify-between">
                           <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white">
                                   <CheckCircle size={20} />
                               </div>
                               <div>
                                   <h2 className="text-lg font-bold text-gray-900 tracking-tight">Hasil Humanize</h2>
                                   <p className="text-xs text-green-600">Teks telah diubah menjadi lebih natural</p>
                               </div>
                           </div>
                           <button 
                               onClick={() => navigator.clipboard.writeText(humanizedText)}
                               className="px-4 py-2 text-sm font-bold text-green-700 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
                           >
                               Salin Teks
                           </button>
                       </div>
                       <div className="p-8 md:p-12">
                            <div className="space-y-4">
                                {humanizedText.split(/\n\n|\n/).filter(p => p.trim()).map((paragraph, idx) => (
                                    <p key={idx} className="font-serif text-lg leading-relaxed text-gray-800 text-justify indent-8 first-letter:text-2xl first-letter:font-bold first-letter:text-green-600">
                                        {paragraph.trim()}
                                    </p>
                                ))}
                            </div>
                            <div className="mt-6 pt-4 border-t border-green-100 flex items-center justify-between text-sm text-gray-500">
                                <span className="flex items-center gap-1.5 font-medium">
                                    <FileText size={14} className="text-green-500" />
                                    {humanizedText.split(/\s+/).filter(w => w).length} Kata
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <Wand2 size={14} className="text-purple-500" />
                                    <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">AI Humanizer V2.0</span>
                                </div>
                            </div>
                       </div>
                   </div>
                 )}

                 <div className="bg-white rounded-3xl shadow-[0_4px_24px_rgb(0,0,0,0.02)] border border-gray-100 min-h-[600px] flex flex-col">
                     {/* Viewer Header */}
                     <div className="px-8 py-6 border-b border-gray-50 flex flex-wrap items-center justify-between gap-4">
                         <h2 className="text-lg font-bold text-gray-900 tracking-tight">
                             {humanizedText ? 'Teks Asli' : 'Isi Dokumen'}
                         </h2>
                         {/* Legend - Minimalist */}
                         <div className="flex items-center gap-6 text-xs font-medium text-gray-500 flex-wrap">
                             <div className="flex items-center gap-2">
                                 <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span> AI Tinggi
                             </div>
                             <div className="flex items-center gap-2">
                                 <span className="w-2.5 h-2.5 rounded-full bg-amber-300"></span> AI Sedang
                             </div>
                             <div className="flex items-center gap-2">
                                 <span className="w-2.5 h-2.5 rounded-full bg-gray-200 border border-gray-300"></span> Manusia
                             </div>
                         </div>
                     </div>
                     
                     {/* Text Content */}
                     <div className="p-8 md:p-12">
                         {renderTextAnalysis()}
                     </div>
                 </div>
                 
                 <div className="mt-8 text-center">
                     <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                         Powered by PlagCheck™ AI Detection Engine
                     </p>
                 </div>
             </div>
             
         </div>
      </main>

      <style>{`
        /* Smooth Scrollbar */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
        
        @import url('https://fonts.googleapis.com/css2?family=Merriweather:wght@300;400;700&display=swap');
        .font-serif { font-family: 'Merriweather', 'Times New Roman', serif; }
      `}</style>
    </div>
  );
}

export default Result;
