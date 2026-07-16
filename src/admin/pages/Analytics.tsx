import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { BarChart2, Users, TrendingUp, Map, Clock } from 'lucide-react';
import { getAnalyticsData } from '../services/financeApi';

type ChartTab = 'revenue' | 'rides' | 'drivers' | 'users' | 'peakhours' | 'heatmap';

const TIMEFRAMES = ['weekly', 'monthly', 'quarterly', 'yearly'];

const PEAK_HOURS_DATA = [
  { hour: '12am', rides: 12 }, { hour: '2am', rides: 5 }, { hour: '4am', rides: 3 },
  { hour: '6am', rides: 28 }, { hour: '8am', rides: 95 }, { hour: '10am', rides: 72 },
  { hour: '12pm', rides: 68 }, { hour: '2pm', rides: 55 }, { hour: '4pm', rides: 80 },
  { hour: '6pm', rides: 120 }, { hour: '8pm', rides: 105 }, { hour: '10pm', rides: 65 },
];

const DRIVER_PERF_DATA = [
  { name: 'Amara Silva', rides: 120, rating: 4.8, earnings: 85000 },
  { name: 'Kanishka Silva', rides: 98, rating: 4.9, earnings: 71000 },
  { name: 'Sunil Cooray', rides: 80, rating: 4.5, earnings: 58000 },
  { name: 'Ruwan Perera', rides: 55, rating: 4.2, earnings: 40000 },
];

const PIE_COLORS = ['#38bdf8', '#818cf8', '#34d399', '#fb923c'];

export default function AnalyticsPage({ adminRole: _adminRole }: { adminRole: string }) {
  const [activeTab, setActiveTab] = useState<ChartTab>('revenue');
  const [timeframe, setTimeframe] = useState('monthly');
  const [chartData, setChartData] = useState<any>(null);

  useEffect(() => {
    getAnalyticsData(timeframe)
      .then(d => setChartData(d))
      .catch(() => setChartData({
        revenue: [
          { name: 'Jan', value: 420000 }, { name: 'Feb', value: 310000 },
          { name: 'Mar', value: 230000 }, { name: 'Apr', value: 290000 },
          { name: 'May', value: 200000 }, { name: 'Jun', value: 250000 },
          { name: 'Jul', value: 370000 },
        ],
        rideAnalytics: [
          { name: 'Mini', rides: 400, revenue: 240000 },
          { name: 'Sedan', rides: 300, revenue: 210000 },
          { name: 'Luxury', rides: 120, revenue: 180000 },
          { name: 'TukTuk', rides: 800, revenue: 320000 },
        ],
        userGrowth: [
          { name: 'Jan', users: 1000, drivers: 120 },
          { name: 'Feb', users: 1500, drivers: 185 },
          { name: 'Mar', users: 2100, drivers: 240 },
          { name: 'Apr', users: 2900, drivers: 310 },
          { name: 'May', users: 3600, drivers: 390 },
          { name: 'Jun', users: 4300, drivers: 450 },
          { name: 'Jul', users: 5200, drivers: 530 },
        ]
      }));
  }, [timeframe]);

  const TABS: { key: ChartTab; label: string; icon: any }[] = [
    { key: 'revenue', label: 'Revenue', icon: TrendingUp },
    { key: 'rides', label: 'Ride Analytics', icon: BarChart2 },
    { key: 'drivers', label: 'Driver Performance', icon: Users },
    { key: 'users', label: 'User Growth', icon: Users },
    { key: 'peakhours', label: 'Peak Hours', icon: Clock },
    { key: 'heatmap', label: 'Heat Maps', icon: Map },
  ];

  const tooltipStyle = {
    contentStyle: { background: '#0f1623', border: '1px solid #1e293b', borderRadius: 12, color: '#e2e8f0', fontSize: 12 },
    labelStyle: { color: '#94a3b8', fontWeight: 600 },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <BarChart2 size={22} className="text-sky-400" /> Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">Revenue charts, ride analytics, driver performance &amp; growth metrics</p>
        </div>
        <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
          {TIMEFRAMES.map(t => (
            <button key={t} onClick={() => setTimeframe(t)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all ${timeframe === t ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' : 'text-slate-500 hover:text-slate-300'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${activeTab === tab.key ? 'bg-sky-500/10 text-sky-300 border-sky-500/20' : 'border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'}`}>
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'revenue' && chartData && (
        <ChartCard title="Revenue Over Time" subtitle={`LKR — ${timeframe} breakdown`}>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={chartData.revenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip {...tooltipStyle} formatter={(v: any) => [`LKR ${v.toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={2.5} fill="url(#revGrad)" dot={{ fill: '#38bdf8', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800 mt-2">
            {[{ label: 'Peak Month', value: 'July' }, { label: 'Total', value: 'LKR 2.06M' }, { label: 'Growth', value: '+23.4%' }].map(s => (
              <div key={s.label} className="text-center"><p className="text-xs text-slate-500">{s.label}</p><p className="text-sm font-bold text-slate-200 mt-0.5">{s.value}</p></div>
            ))}
          </div>
        </ChartCard>
      )}

      {activeTab === 'rides' && chartData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ChartCard title="Rides by Vehicle Type" subtitle="Total rides per category">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData.rideAnalytics} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [v, 'Rides']} />
                <Bar dataKey="rides" fill="#818cf8" radius={[6, 6, 0, 0]}>
                  {chartData.rideAnalytics.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Revenue by Category" subtitle="LKR earnings per vehicle type">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={chartData.rideAnalytics} dataKey="revenue" nameKey="name" cx="50%" cy="50%" outerRadius={110} innerRadius={60} paddingAngle={4}>
                  {chartData.rideAnalytics.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`LKR ${v.toLocaleString()}`, 'Revenue']} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {activeTab === 'drivers' && (
        <div className="space-y-4">
          <ChartCard title="Driver Performance" subtitle="Top 4 drivers by rides completed">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={DRIVER_PERF_DATA} layout="vertical" margin={{ top: 0, right: 20, left: 80, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [v, 'Rides']} />
                <Bar dataKey="rides" fill="#818cf8" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {DRIVER_PERF_DATA.map((d, i) => (
              <div key={d.name} className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm text-white" style={{ background: PIE_COLORS[i] }}>{d.name[0]}</div>
                  <div><p className="text-sm font-bold text-slate-200">{d.name}</p><p className="text-xs text-amber-400">★ {d.rating}</p></div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900/50 rounded-lg p-2"><p className="text-slate-500">Rides</p><p className="font-bold text-slate-200">{d.rides}</p></div>
                  <div className="bg-slate-900/50 rounded-lg p-2"><p className="text-slate-500">Earned</p><p className="font-bold text-slate-200">LKR {(d.earnings / 1000).toFixed(0)}k</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && chartData && (
        <ChartCard title="User &amp; Driver Growth" subtitle="Cumulative registrations over time">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData.userGrowth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} />
              <Line type="monotone" dataKey="users" stroke="#38bdf8" strokeWidth={2.5} dot={{ fill: '#38bdf8', r: 4 }} name="Passengers" />
              <Line type="monotone" dataKey="drivers" stroke="#34d399" strokeWidth={2.5} dot={{ fill: '#34d399', r: 4 }} name="Drivers" />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
            </LineChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800 mt-2">
            <div className="flex gap-2 items-center"><div className="w-3 h-3 rounded-full bg-sky-400" /><span className="text-xs text-slate-400">Passengers: <strong className="text-slate-200">5,200</strong></span></div>
            <div className="flex gap-2 items-center"><div className="w-3 h-3 rounded-full bg-emerald-400" /><span className="text-xs text-slate-400">Drivers: <strong className="text-slate-200">530</strong></span></div>
          </div>
        </ChartCard>
      )}

      {activeTab === 'peakhours' && (
        <ChartCard title="Peak Hours Analysis" subtitle="Ride volume by hour of day">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={PEAK_HOURS_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="hour" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={(v: any) => [v, 'Rides']} />
              <Bar dataKey="rides" radius={[6, 6, 0, 0]}>
                {PEAK_HOURS_DATA.map((d, i) => (
                  <Cell key={i} fill={d.rides >= 95 ? '#f59e0b' : d.rides >= 65 ? '#38bdf8' : '#334155'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-4 mt-4 border-t border-slate-800 pt-4 text-xs">
            {[{ color: 'bg-amber-400', label: 'Peak demand (95+ rides)' }, { color: 'bg-sky-400', label: 'High demand (65+ rides)' }, { color: 'bg-slate-700', label: 'Normal demand' }].map(l => (
              <div key={l.label} className="flex items-center gap-2"><div className={`w-2.5 h-2.5 rounded-sm ${l.color}`} /><span className="text-slate-400">{l.label}</span></div>
            ))}
          </div>
        </ChartCard>
      )}

      {activeTab === 'heatmap' && (
        <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2"><Map size={18} className="text-sky-400" /> Geographical Heat Map</h2>
              <p className="text-xs text-slate-500 mt-1">Ride demand visualization by location</p>
            </div>
            <span className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1.5 rounded-lg font-semibold">Coming Soon</span>
          </div>
          <div className="relative h-80 rounded-2xl overflow-hidden border border-slate-700/50">
            <div className="absolute inset-0 bg-[#0a1628]" style={{ backgroundImage: `linear-gradient(rgba(30,41,59,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(30,41,59,0.8) 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />
            {[
              { top: '30%', left: '45%', size: 120, color: 'rgba(239,68,68,0.35)' },
              { top: '55%', left: '60%', size: 80, color: 'rgba(249,115,22,0.3)' },
              { top: '40%', left: '25%', size: 60, color: 'rgba(234,179,8,0.25)' },
              { top: '65%', left: '35%', size: 50, color: 'rgba(59,130,246,0.2)' },
            ].map((b, i) => (
              <div key={i} className="absolute rounded-full blur-2xl" style={{ top: b.top, left: b.left, width: b.size, height: b.size, background: b.color, transform: 'translate(-50%,-50%)' }} />
            ))}
            {[
              { top: '28%', left: '45%', label: 'Colombo Fort' },
              { top: '53%', left: '61%', label: 'Nugegoda' },
              { top: '38%', left: '25%', label: 'Kandy Rd' },
            ].map((l, i) => (
              <div key={i} className="absolute text-[10px] font-bold text-slate-400 bg-slate-900/70 px-2 py-0.5 rounded" style={{ top: l.top, left: l.left, transform: 'translate(-50%, -100%)' }}>{l.label}</div>
            ))}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 rounded-2xl px-8 py-6 text-center">
                <Map size={40} className="text-sky-500/50 mx-auto mb-3" />
                <p className="text-slate-300 font-bold">Google Maps / Mapbox Integration</p>
                <p className="text-slate-500 text-xs mt-1.5 max-w-xs">Live ride demand heat map requires a Maps API key. Connect a mapping provider to enable real-time geographical analytics.</p>
                <button className="mt-4 px-4 py-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold rounded-lg hover:bg-sky-500/20 transition-colors">+ Configure Maps API</button>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-slate-500">
            {[{ color: '#ef4444', label: 'Very High' }, { color: '#f97316', label: 'High' }, { color: '#eab308', label: 'Medium' }, { color: '#3b82f6', label: 'Low' }].map(l => (
              <div key={l.label} className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm" style={{ background: l.color }} />{l.label}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
      <div className="mb-5">
        <h2 className="text-base font-bold text-slate-100">{title}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
