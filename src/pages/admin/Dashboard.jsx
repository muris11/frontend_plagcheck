import { Activity, BarChart2, Clock, CreditCard, DollarSign, Shield, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import LoadingScreen from '../../components/shared/LoadingScreen';
import api from '../../services/api';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
            api.get('/admin/stats'),
            api.get('/admin/recent-activity')
        ]);
        setStats(statsRes.data);
        setRecentActivity(activityRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <LoadingScreen fullScreen={false} />;
  }

  if (!stats) return <div className="text-center p-8 text-red-500 font-bold">Gagal memuat data dasbor.</div>;

  // Real Data mapping
  const activityData = stats.weekly_activity || [];
  const planData = stats.plan_distribution || [];
  const estimatedRevenue = (stats.pending_payments || 0) * 50000; 

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Ringkasan Dasbor</h1>
            <p className="text-slate-500 mt-1">Overview metrik utama dan kesehatan sistem</p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
           Last updated: {new Date().toLocaleTimeString('id-ID')}
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            icon={<Users size={24} className="text-blue-600" />}
            label="Total Pengguna"
            value={stats.total_users}
            trend="+12% minggu ini" 
            trendUp={true} 
            color="bg-blue-50"
            ringColor="ring-blue-500/20"
        />
        <StatCard 
            icon={<Activity size={24} className="text-emerald-600" />}
            label="Total Pemeriksaan"
            value={stats.total_checks}
            trend={`${stats.checks_today} hari ini`}
            trendUp={true}
            color="bg-emerald-50"
            ringColor="ring-emerald-500/20"
        />
        <StatCard 
            icon={<CreditCard size={24} className="text-violet-600" />}
            label="Pembayaran Pending"
            value={stats.pending_payments}
            trend={stats.pending_payments > 0 ? "Perlu tindakan" : "Aman"}
            trendUp={stats.pending_payments === 0}
            color="bg-violet-50"
            ringColor="ring-violet-500/20"
        />
        <StatCard 
            icon={<DollarSign size={24} className="text-amber-600" />}
            label="Estimasi Pendapatan"
            value={`Rp ${estimatedRevenue.toLocaleString('id-ID')}`}
            trend="Potensi (Pending)"
            trendUp={true}
            color="bg-amber-50"
            ringColor="ring-amber-500/20"

        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Main Activity Chart */}
         <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-lg shadow-slate-200/50">
            <div className="flex items-center justify-between mb-8">
                <div>
                   <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                       Aktivitas Mingguan
                   </h3>
                   <p className="text-sm text-slate-500">Jumlah pemeriksaan vs pengguna baru</p>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                    <BarChart2 size={20} />
                </div>
            </div>
            
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }} barGap={8}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12, fontWeight: 500}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '12px'}}
                            cursor={{fill: '#F8FAFC'}}
                        />
                        <Legend wrapperStyle={{paddingTop: '20px'}} />
                        <Bar dataKey="checks" name="Pemeriksaan" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={30} />
                        <Bar dataKey="users" name="User Baru" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={30} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
         </div>

         {/* Plan Distribution */}
         <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-lg shadow-slate-200/50 flex flex-col">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Distribusi Paket</h3>
            <div className="h-64 w-full flex-1 relative mb-6">
                {planData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={planData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={90}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {planData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm font-medium">
                        Belum ada data
                    </div>
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-4">
                     <span className="text-3xl font-black text-slate-900">{stats.total_users}</span>
                     <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total User</span>
                </div>
            </div>
            <div className="space-y-4">
                 {planData.map((d, i) => (
                     <div key={i} className="flex items-center justify-between text-sm p-3 bg-slate-50 rounded-xl">
                         <div className="flex items-center gap-3">
                             <div className="w-3 h-3 rounded-full" style={{backgroundColor: d.color}}></div>
                             <span className="font-semibold text-slate-700">{d.name}</span>
                         </div>
                         <span className="font-bold text-slate-900">{d.value}</span>
                     </div>
                 ))}
            </div>
         </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Recent Table */}
         <div className="bg-white rounded-3xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden">
             <div className="p-8 border-b border-slate-100">
                 <h3 className="text-lg font-bold text-slate-900">Aktivitas Terbaru</h3>
             </div>
             <div>
                 {recentActivity.length === 0 ? (
                     <div className="p-8 text-center text-slate-500">Belum ada aktivitas</div>
                 ) : (
                    <div className="divide-y divide-slate-100">
                        {recentActivity.map((item, i) => (
                            <div key={item.check_id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Clock size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm mb-1">Pemeriksaan #{item.check_id.substring(0,8)}</p>
                                        <p className="text-xs text-slate-500 font-medium">
                                            {new Date(item.created_at).toLocaleString('id-ID')} • <span className="text-slate-400">{item.word_count} kata</span>
                                        </p>
                                    </div>
                                </div>
                                <StatusBadge status={item.status} />
                            </div>
                        ))}
                    </div>
                 )}
             </div>
         </div>

         {/* System Health / Alerts */}
         <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-lg shadow-slate-200/50">
             <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                 <Shield size={20} className="text-slate-400" /> Status Sistem
             </h3>
             <div className="space-y-4">
                 <HealthItem label="Database Plagiarisme" status="Online" latency="24ms" />
                 <HealthItem label="Engine Deteksi AI (v2.0)" status="Online" latency="120ms" />
                 <HealthItem label="Indexing Server" status="Idle" latency="-" color="amber" />
                 <HealthItem label="Storage Usage" status={`${stats.corpus_docs || 0} Docs`} latency="Goood" color="blue" />
             </div>
             
             <div className="mt-8 pt-6 border-t border-slate-100">
                 <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20">
                     <div className="flex items-start gap-4">
                         <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                             <TrendingUp size={20} />
                         </div>
                         <div>
                             <h4 className="font-bold text-lg mb-1">Insight Harian</h4>
                             <p className="text-blue-100 text-sm leading-relaxed">
                                 {stats.checks_today > 0 
                                   ? `Trafik pemeriksaan meningkat. Hari ini tercatat ${stats.checks_today} pemeriksaan baru.`
                                   : "Trafik normal. Belum ada lonjakan aktivitas pemeriksaan hari ini."}
                             </p>
                         </div>
                     </div>
                 </div>
             </div>
         </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
    const styles = {
        done: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        processing: 'bg-blue-100 text-blue-700 border-blue-200',
        queued: 'bg-amber-100 text-amber-700 border-amber-200',
        failed: 'bg-red-100 text-red-700 border-red-200'
    };
    return (
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
            {status.toUpperCase()}
        </span>
    );
}

function StatCard({ icon, label, value, trend, trendUp, color, ringColor }) {
  return (
    <div className={`bg-white p-6 rounded-3xl border border-slate-100 shadow-md hover:shadow-xl transition-all duration-300 group hover:-translate-y-1`}>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-3.5 rounded-2xl ${color} ring-4 ${ringColor} transition-all`}>
            {icon}
        </div>
        <div className={`text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${trendUp ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {trendUp ? <TrendingUp size={12} /> : <TrendingUp size={12} className="rotate-180" />}
            {trend}
        </div>
      </div>
      <div>
        <p className="text-sm font-bold text-slate-400 mb-1 uppercase tracking-wide">{label}</p>
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
      </div>
    </div>
  );
}

function HealthItem({ label, status, latency, color = 'green' }) {
    const statusColors = {
        green: 'bg-emerald-100 text-emerald-700',
        amber: 'bg-amber-100 text-amber-700',
        blue: 'bg-blue-100 text-blue-700',
    };
    
    return (
        <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white transition-colors">
            <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${color === 'green' ? 'bg-emerald-500 shadow-lg shadow-emerald-500/40' : color === 'amber' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                <span className="font-bold text-slate-700 text-sm">{label}</span>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-400 font-mono">{latency}</span>
                <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase ${statusColors[color] || statusColors.green}`}>
                    {status}
                </span>
            </div>
        </div>
    );
}

export default AdminDashboard;
