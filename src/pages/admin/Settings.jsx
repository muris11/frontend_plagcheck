import { Globe, Save, Server, Shield, Sliders } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../services/api';

function AdminSettings() {
  const [settings, setSettings] = useState({
    app_name: 'PlagCheck',
    free_daily_checks: 5,
    free_max_words: 1000,
    lsh_threshold: 0.5,
    shingle_size: 5,
    max_sources_display: 10,
    ai_detection_mode: 'hybrid'
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const { data } = await api.get('/admin/config');
        setSettings({
          app_name: data.app_name,
          free_daily_checks: data.free_daily_checks,
          free_max_words: data.free_max_words,
          lsh_threshold: data.lsh_threshold,
          shingle_size: data.shingle_size,
          max_sources_display: data.max_sources_display,
          ai_detection_mode: data.ai_detection_mode
        });
      } catch (err) {
        alert(err.response?.data?.detail || 'Gagal memuat konfigurasi');
      } finally {
        setLoading(false);
      }
    };
    loadConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        app_name: settings.app_name,
        free_daily_checks: Number(settings.free_daily_checks),
        free_max_words: Number(settings.free_max_words),
        lsh_threshold: Number(settings.lsh_threshold),
        shingle_size: Number(settings.shingle_size),
        max_sources_display: Number(settings.max_sources_display),
        ai_detection_mode: settings.ai_detection_mode
      };
      await api.put('/admin/config', payload);
      alert('Pengaturan berhasil disimpan!');
    } catch (err) {
      alert(err.response?.data?.detail || 'Gagal menyimpan konfigurasi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Pengaturan Sistem</h1>
        <p className="text-slate-500 mt-1">Konfigurasi global parameter sistem dan limitasi</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        {loading && (
          <div className="p-8 flex items-center justify-center gap-3 text-slate-500 bg-slate-50/50">
            <div className="w-5 h-5 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <span className="font-medium">Memuat konfigurasi...</span>
          </div>
        )}
        
        <div className="p-8 space-y-8">
            {/* Section 1: General Info */}
            <div>
                 <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                     <Globe size={20} className="text-indigo-500" /> Identitas Aplikasi
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Nama Situs</label>
                        <input
                            type="text"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900"
                            value={settings.app_name}
                            onChange={(e) => setSettings({...settings, app_name: e.target.value})}
                        />
                    </div>
                 </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* Section 2: Limits */}
            <div>
                 <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                     <Shield size={20} className="text-emerald-500" /> Limitasi Gratis
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Cek Gratis/Hari (Anonim)</label>
                        <input
                        type="number"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900"
                        value={settings.free_daily_checks}
                        onChange={(e) => setSettings({...settings, free_daily_checks: Number(e.target.value)})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Maks Kata Gratis</label>
                        <input
                        type="number"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900"
                        value={settings.free_max_words}
                        onChange={(e) => setSettings({...settings, free_max_words: Number(e.target.value)})}
                        />
                    </div>
                </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* Section 3: Engine Parameters */}
            <div>
                 <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                     <Server size={20} className="text-amber-500" /> Engine Parameter
                 </h3>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">LSH Sensitivity Threshold</label>
                        <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="1"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900"
                            value={settings.lsh_threshold}
                            onChange={(e) => setSettings({...settings, lsh_threshold: Number(e.target.value)})}
                        />
                        <p className="text-xs text-slate-400 mt-2 font-medium">Nilai lebih rendah (0.1 - 0.4) = deteksi lebih sensitif/ketat.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Shingle Size (N-Grams)</label>
                        <input
                            type="number"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900"
                            value={settings.shingle_size}
                            onChange={(e) => setSettings({...settings, shingle_size: Number(e.target.value)})}
                        />
                        <p className="text-xs text-slate-400 mt-2 font-medium">Ukuran potongan kata untuk analisis.</p>
                    </div>
                 </div>

                 <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 flex items-start gap-4">
                    <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                        <Sliders size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-indigo-900 mb-1">Mode Deteksi AI: Ultra-Maksimal</h4>
                        <p className="text-sm text-indigo-700 leading-relaxed">
                            Sistem menggunakan gabungan <strong>14 indikator statistik</strong> + <strong>LLM Multi-Model Ensemble (GPT-4 + Claude 3 + Gemini)</strong> untuk akurasi tertinggi. Mode ini dikunci oleh sistem untuk menjamin kualitas hasil.
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 hover:-translate-y-1 transition-all"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Menyimpan...
              </>
            ) : (
              <>
                <Save size={20} /> Simpan Pengaturan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;
