import React, { useState, useEffect } from 'react';
import { Users, ShieldAlert, Award, Compass, TrendingUp, RefreshCw, Layers, Calendar, ClipboardCheck } from 'lucide-react';
import { fetchDashboardStats, DashboardStats } from '../services/adminApi.ts';

interface DashboardProps {
  adminRole: string;
}

const Dashboard: React.FC<DashboardProps> = ({ adminRole }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load system metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400">
        <RefreshCw className="animate-spin mr-2" size={20} />
        <span>Syncing telemetry statistics...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex items-center gap-3">
        <ShieldAlert size={20} />
        <div>
          <h4 className="font-bold">Database Sync Error</h4>
          <p className="text-sm mt-1">{error}</p>
          <button onClick={loadStats} className="mt-2 text-xs bg-red-500/20 hover:bg-red-500/35 text-red-200 px-3 py-1.5 rounded-lg border border-red-500/30">
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      
      {/* Role Banner Info */}
      <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100">GoVeloX Command Center Dashboard</h2>
          <p className="text-xs text-slate-400 mt-0.5">Telemetry telemetry streams updated real-time. Active role: <span className="text-sky-400 font-semibold">{adminRole}</span></p>
        </div>
        <button 
          onClick={loadStats}
          className="self-start md:self-auto flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700/80 px-3.5 py-2 rounded-xl transition-all cursor-pointer hover:shadow-lg"
        >
          <RefreshCw size={13} /> Refresh Dashboard
        </button>
      </div>

      {/* METRICS METRIC CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* TOTAL USERS */}
        <div className="bg-[#101726]/60 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between hover:scale-[1.02] hover:border-slate-750 transition-all shadow-md group">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Registered Riders</span>
            <span className="text-2xl font-black text-slate-100 block mt-2">{stats.total_users.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-400 font-medium block mt-1">▲ 12.8% this week</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400 border border-sky-500/15 group-hover:bg-sky-500/20 transition-all shadow-[0_0_15px_rgba(56,189,248,0.05)]">
            <Users size={20} />
          </div>
        </div>

        {/* TOTAL DRIVERS */}
        <div className="bg-[#101726]/60 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between hover:scale-[1.02] hover:border-slate-750 transition-all shadow-md group">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Active Fleet Drivers</span>
            <span className="text-2xl font-black text-slate-100 block mt-2">{stats.total_drivers.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-400 font-medium block mt-1">▲ 4.2% online</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/15 group-hover:bg-indigo-500/20 transition-all shadow-[0_0_15px_rgba(79,70,229,0.05)]">
            <Award size={20} />
          </div>
        </div>

        {/* TOTAL VEHICLES */}
        <div className="bg-[#101726]/60 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between hover:scale-[1.02] hover:border-slate-750 transition-all shadow-md group">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Vetted Vehicles</span>
            <span className="text-2xl font-black text-slate-100 block mt-2">{stats.total_vehicles.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block mt-1">Approvals: {stats.pending_vehicle_approvals} pending</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/15 group-hover:bg-purple-500/20 transition-all shadow-[0_0_15px_rgba(168,85,247,0.05)]">
            <Compass size={20} />
          </div>
        </div>

        {/* REVENUE SUMMARY */}
        <div className="bg-[#101726]/60 border border-slate-800/80 p-5 rounded-2xl flex items-center justify-between hover:scale-[1.02] hover:border-slate-750 transition-all shadow-md group">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Today's Revenue</span>
            <span className="text-2xl font-black text-emerald-400 block mt-2">{stats.revenue_summary.currency} {stats.revenue_summary.today.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block mt-1">Week: {stats.revenue_summary.weekly.toLocaleString()}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/15 group-hover:bg-emerald-500/20 transition-all shadow-[0_0_15px_rgba(16,185,129,0.05)]">
            <TrendingUp size={20} />
          </div>
        </div>

      </div>

      {/* CHARTS SCHEMATICS GRAPHICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* SVG CURVED LINE CHART FOR REVENUE TREND */}
        <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-100 flex items-center gap-1.5"><TrendingUp size={16} className="text-sky-400" /> Weekly Revenue Trend</h3>
              <p className="text-[10px] text-slate-400">Aggregated platform booking values (LKR)</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-slate-400">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-500 rounded-full inline-block" /> Current week</span>
            </div>
          </div>

          <div className="relative h-44 w-full">
            {/* SVG Curving Chart */}
            <svg viewBox="0 0 500 150" className="w-full h-full">
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" stroke="#1e293b" strokeDasharray="3" />
              <line x1="0" y1="75" x2="500" y2="75" stroke="#1e293b" strokeDasharray="3" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="#1e293b" strokeDasharray="3" />
              
              {/* Gradient beneath line */}
              <defs>
                <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M 0,130 C 50,110 80,70 120,80 C 160,90 200,45 250,55 C 300,65 350,20 400,25 C 450,30 480,10 500,8 Z L 500,150 L 0,150 Z" fill="url(#chartGrad)" />
              
              {/* Main Line */}
              <path d="M 0,130 C 50,110 80,70 120,80 C 160,90 200,45 250,55 C 300,65 350,20 400,25 C 450,30 480,10 500,8" fill="none" stroke="#0284c7" strokeWidth="2.5" />
              
              {/* Hover Dot Indicators */}
              <circle cx="250" cy="55" r="4" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="400" cy="25" r="4" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
            </svg>
            
            {/* Labels */}
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-2">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu (Today)</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>
        </div>

        {/* SVG BAR CHART FOR RIDE DISTRIBUTION */}
        <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-100 flex items-center gap-1.5"><Calendar size={16} className="text-indigo-400" /> Daily Ride Volumes</h3>
              <p className="text-[10px] text-slate-400">Total bookings matching vehicle category distribution</p>
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-3 pt-6 pb-2">
            {[
              { label: 'Mini', height: 'h-2/3', val: 120, color: 'bg-sky-500' },
              { label: 'Sedan', height: 'h-5/6', val: 185, color: 'bg-indigo-500' },
              { label: 'Luxury', height: 'h-1/4', val: 32, color: 'bg-purple-500' },
              { label: 'TukTuk', height: 'h-full', val: 242, color: 'bg-emerald-500' },
              { label: 'Shared', height: 'h-1/3', val: 56, color: 'bg-pink-500' }
            ].map((item, i) => (
              <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
                <span className="text-[9px] font-bold text-slate-300 font-mono mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.val}
                </span>
                <div className={`w-full ${item.height} ${item.color} rounded-t-lg transition-all transform hover:opacity-90 shadow-md`} />
                <span className="text-[10px] text-slate-500 mt-2 font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* OPERATIONS LOG & VETTING LIST GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RECENT SYSTEM LOGS AND ACTIVITIES */}
        <div className="lg:col-span-2 bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col">
          <div className="flex items-center gap-2 mb-5">
            <Layers size={18} className="text-sky-400" />
            <h3 className="font-bold text-slate-100">Live Incident & Event Log</h3>
          </div>

          <div className="space-y-4 flex-1">
            {stats.recent_activities.map((act) => {
              // Custom logic matching icons & backgrounds based on action type
              let color = 'bg-sky-500/10 text-sky-400 border-sky-500/10';
              if (act.type === 'security_alert') color = 'bg-red-500/10 text-red-400 border-red-500/10';
              if (act.type === 'support_ticket') color = 'bg-amber-500/10 text-amber-400 border-amber-500/10';
              if (act.type === 'ride_alert') color = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10';

              return (
                <div key={act.id} className="flex items-start gap-3.5 p-3.5 bg-slate-950/30 rounded-xl border border-slate-850 hover:bg-slate-950/50 transition-colors">
                  <span className={`text-[9px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded border leading-normal shrink-0 ${color}`}>
                    {act.type.replace('_', ' ')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-200 leading-normal">{act.text}</p>
                    <span className="text-[10px] text-slate-500 mt-1 block font-medium">{act.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PENDING VEHICLE APPROVAL PANEL */}
        <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col">
          <div className="flex items-center gap-2 mb-5">
            <ClipboardCheck size={18} className="text-indigo-400" />
            <h3 className="font-bold text-slate-100">Vetting Queue ({stats.pending_vehicle_approvals})</h3>
          </div>

          <div className="space-y-4 flex-1">
            {[
              { id: 1, driver: 'Sunil Cooray', category: 'MINI', plate: 'WP QB-2831', make: 'Suzuki Alto', time: '1 hour ago' },
              { id: 2, driver: 'Kamal Perera', category: 'SEDAN', plate: 'WP CAD-4481', make: 'Toyota Prius', time: '4 hours ago' },
              { id: 3, driver: 'Priyantha De Silva', category: 'LUXURY', plate: 'WP CAS-9302', make: 'Mercedes C200', time: 'Yesterday' }
            ].map((v) => (
              <div key={v.id} className="p-4 bg-slate-950/30 rounded-xl border border-slate-850 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-200 block">{v.driver}</span>
                  <span className="text-[9px] bg-slate-850 border border-slate-800 font-bold px-1.5 py-0.5 rounded text-slate-400">{v.category}</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Plate: {v.plate} | {v.make}
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-slate-850/60">
                  <span className="text-[10px] text-slate-500 font-medium">{v.time}</span>
                  <button 
                    onClick={() => {
                      if (adminRole === 'Read-only Admin') {
                        alert('Permission denied. Read-only role lacks write access.');
                      } else {
                        alert(`Vetting vehicle plate: ${v.plate} for approval...`);
                      }
                    }} 
                    className="text-xs text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
                  >
                    Vetting File
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
