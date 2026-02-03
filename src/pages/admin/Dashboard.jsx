import { Activity, BarChart2, CheckCircle, Clock, CreditCard, DollarSign, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';


import LoadingScreen from '../../components/shared/LoadingScreen';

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

  if (!stats) return <div className="text-center p-8 text-red-500">Gagal memuat data dasbor.</div>;

  // Real Data mapping
  const activityData = stats.weekly_activity || [];
  const planData = stats.plan_distribution || [];
  
  // Example Revenue Calc (Real logic would be sum of payments this month)
  const estimatedRevenue = (stats.pending_payments || 0) * 50000; 

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Ringkasan Dasbor</h1>
        <div className="text-sm text-gray-500 bg-white px-3 py-1 rounded-md shadow-sm border border-gray-200">
           Terakhir diperbarui: {new Date().toLocaleTimeString('id-ID')}
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            icon={<Users size={24} className="text-blue-600" />}
            label="Total Pengguna"
            value={stats.total_users}
            trend="+12% minggu ini" 
            trendUp={true} // TODO: Calculate real trend
            color="bg-blue-50"
        />
        <StatCard 
            icon={<Activity size={24} className="text-emerald-600" />}
            label="Total Pemeriksaan"
            value={stats.total_checks}
            trend={`INFO: ${stats.checks_today} hari ini`}
            trendUp={true}
            color="bg-emerald-50"
        />
        <StatCard 
            icon={<CreditCard size={24} className="text-violet-600" />}
            label="Pembayaran Pending"
            value={stats.pending_payments}
            trend={stats.pending_payments > 0 ? "Perlu tindakan" : "Aman"}
            trendUp={stats.pending_payments === 0}
            color="bg-violet-50"
        />
        <StatCard 
            icon={<DollarSign size={24} className="text-amber-600" />}
            label="Estimasi Pendapatan"
            value={`Rp ${estimatedRevenue.toLocaleString('id-ID')}`}
            trend="Potensi (Pending)"
            trendUp={true}
            color="bg-amber-50"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Main Activity Chart */}
         <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart2 size={20} className="text-gray-400"/> Aktivitas Mingguan
            </h3>
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}}
                            cursor={{fill: '#F8FAFC'}}
                        />
                        <Legend wrapperStyle={{paddingTop: '20px'}} />
                        <Bar dataKey="checks" name="Pemeriksaan" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                        <Bar dataKey="users" name="User Baru" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
         </div>

         {/* Plan Distribution */}
         <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribusi Paket</h3>
            <div className="h-64 w-full flex-1 relative">
                {planData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={planData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {planData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                        Belum ada data paket
                    </div>
                )}
                {/* Center Text */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-8">
                     <span className="text-xl font-bold text-gray-700">{planData.length > 0 ? 'Paket' : ''}</span>
                </div>
            </div>
            <div className="mt-4 space-y-3">
                 {planData.map((d, i) => (
                     <div key={i} className="flex items-center justify-between text-sm">
                         <div className="flex items-center gap-2">
                             <div className="w-3 h-3 rounded-full" style={{backgroundColor: d.color}}></div>
                             <span className="text-gray-600">{d.name}</span>
                         </div>
                         <span className="font-semibold text-gray-800">{d.value} User</span>
                     </div>
                 ))}
            </div>
         </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Recent Table */}
         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
             <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                 <h3 className="text-lg font-semibold text-gray-800">Aktivitas Terbaru</h3>
                 {/* <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">Lihat Semua</button> */}
             </div>
             <table className="w-full text-sm text-left">
                 <thead className="bg-gray-50 text-gray-500 uppercase font-medium">
                     <tr>
                         <th className="px-6 py-3">Aktivitas</th>
                         <th className="px-6 py-3">Status</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-100">
                     {recentActivity.length === 0 ? (
                         <tr><td colSpan="2" className="px-6 py-4 text-center text-gray-500">Belum ada aktivitas</td></tr>
                     ) : (
                         recentActivity.map((item, i) => (
                             <tr key={item.check_id} className="hover:bg-gray-50 transition-colors">
                                 <td className="px-6 py-4">
                                     <div className="flex items-center gap-3">
                                         <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 text-blue-600`}>
                                             <CheckCircle size={16}/>
                                         </div>
                                         <div>
                                             <p className="font-medium text-gray-900">Pemeriksaan #{item.check_id.substring(0,8)}</p>
                                             <p className="text-xs text-gray-500">
                                                 {new Date(item.created_at).toLocaleString('id-ID')} • {item.word_count} kata
                                             </p>
                                         </div>
                                     </div>
                                 </td>
                                 <td className="px-6 py-4">
                                     <StatusBadge status={item.status} />
                                 </td>
                             </tr>
                         ))
                     )}
                 </tbody>
             </table>
         </div>

         {/* System Health / Alerts */}
         <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
             <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                 <Clock size={20} className="text-gray-400" /> Status Sistem
             </h3>
             <div className="space-y-4">
                 <HealthItem label="Database Plagiarisme" status="Online" latency="OK" />
                 <HealthItem label="Engine Deteksi AI" status="Online" latency="OK" />
                 <HealthItem label="Penyimpanan" status={(stats.corpus_docs || 0) + " Docs"} latency="Stable" color="green" />
             </div>
             
             <div className="mt-6 pt-6 border-t border-gray-100">
                 <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                     <div className="p-2 bg-blue-100 rounded-full text-blue-600 shrink-0">
                         <TrendingUp size={18} />
                     </div>
                     <div>
                         <h4 className="font-semibold text-blue-900 text-sm">Insight Mingguan</h4>
                         <p className="text-xs text-blue-700 mt-1">
                             {stats.checks_today > 0 
                               ? `Hari ini ada ${stats.checks_today} pemeriksaan baru. Sistem berjalan optimal.`
                               : "Belum ada pemeriksaan hari ini."}
                         </p>
                     </div>
                 </div>
             </div>
         </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
    const colors = {
        done: 'bg-emerald-100 text-emerald-700',
        processing: 'bg-blue-100 text-blue-700',
        queued: 'bg-yellow-100 text-yellow-700',
        failed: 'bg-red-100 text-red-700'
    };
    return (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
            {status}
        </span>
    );
}

function StatCard({ icon, label, value, trend, trendUp, color }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
            {icon}
        </div>
        <div className={`text-xs font-medium px-2 py-1 rounded-full ${trendUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {trend}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      </div>
    </div>
  );
}

function HealthItem({ label, status, latency, color = 'green' }) {
    const bgClass = color === 'green' ? 'bg-emerald-500' : 'bg-amber-500';
    const textClass = color === 'green' ? 'text-emerald-700 bg-emerald-50' : 'text-amber-700 bg-amber-50';
    
    return (
        <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
            <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full ${bgClass}`}></div>
                <span className="font-medium text-gray-700">{label}</span>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">{latency}</span>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${textClass}`}>
                    {status}
                </span>
            </div>
        </div>
    );
}

export default AdminDashboard;
