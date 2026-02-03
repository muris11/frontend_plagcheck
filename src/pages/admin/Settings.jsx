import { Save } from 'lucide-react';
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
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pengaturan Sistem</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        {loading && (
          <div className="flex items-center gap-3 text-gray-500">
            <div className="w-4 h-4 border-2 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
            Memuat konfigurasi...
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Nama Situs</label>
          <input
            type="text"
            className="w-full max-w-md px-4 py-2.5 border border-gray-200 rounded-lg focus:border-blue-500 outline-none"
            value={settings.app_name}
            onChange={(e) => setSettings({...settings, app_name: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cek Gratis/Hari (Anonymous)</label>
            <input
              type="number"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:border-blue-500 outline-none"
              value={settings.free_daily_checks}
              onChange={(e) => setSettings({...settings, free_daily_checks: Number(e.target.value)})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Maks Kata Gratis</label>
            <input
              type="number"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:border-blue-500 outline-none"
              value={settings.free_max_words}
              onChange={(e) => setSettings({...settings, free_max_words: Number(e.target.value)})}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">LSH Threshold</label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="1"
            className="w-full max-w-md px-4 py-2.5 border border-gray-200 rounded-lg focus:border-blue-500 outline-none"
            value={settings.lsh_threshold}
            onChange={(e) => setSettings({...settings, lsh_threshold: Number(e.target.value)})}
          />
          <p className="text-sm text-gray-500 mt-1">Nilai lebih rendah = deteksi lebih sensitif</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Shingle Size</label>
            <input
              type="number"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:border-blue-500 outline-none"
              value={settings.shingle_size}
              onChange={(e) => setSettings({...settings, shingle_size: Number(e.target.value)})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Max Sources Display</label>
            <input
              type="number"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:border-blue-500 outline-none"
              value={settings.max_sources_display}
              onChange={(e) => setSettings({...settings, max_sources_display: Number(e.target.value)})}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
          <h3 className="text-sm font-bold text-blue-800 mb-2">🚀 Mode Deteksi AI: Ultra-Maksimal</h3>
          <p className="text-sm text-blue-700">
            Sistem menggunakan gabungan <strong>14 indikator statistik</strong> + <strong>LLM Multi-Model Ensemble</strong> untuk akurasi tertinggi. Mode ini permanen dan tidak dapat diubah untuk menjamin hasil terbaik.
          </p>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Menyimpan...
              </>
            ) : (
              <>
                <Save size={18} /> Simpan Pengaturan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;
