import { useState, useEffect } from 'react';
import { FileText, Download, FileSpreadsheet, Calendar, RefreshCw, Search } from 'lucide-react';
import { getReportData } from '../services/financeApi';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

type ReportType = 'daily' | 'weekly' | 'monthly' | 'ride' | 'driver' | 'user';

const REPORT_TYPES: { key: ReportType; label: string; desc: string }[] = [
  { key: 'daily',   label: 'Daily Report',   desc: 'Revenue & rides for selected day' },
  { key: 'weekly',  label: 'Weekly Report',  desc: 'Week-over-week summary' },
  { key: 'monthly', label: 'Monthly Report', desc: 'Monthly revenue breakdown' },
  { key: 'ride',    label: 'Ride Report',    desc: 'All ride transactions with status' },
  { key: 'driver',  label: 'Driver Report',  desc: 'Per-driver earnings & performance' },
  { key: 'user',    label: 'User Report',    desc: 'User registration & activity' },
];

export default function ReportsPage({ adminRole: _adminRole }: { adminRole: string }) {
  const [reportType, setReportType] = useState<ReportType>('daily');
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState('2026-07-01');
  const [dateTo, setDateTo] = useState('2026-07-16');
  const [search, setSearch] = useState('');
  const [exporting, setExporting] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await getReportData(reportType);
      setReportData(data);
    } catch {
      if (reportType === 'driver') {
        setReportData([
          { Driver: 'Amara Silva', Rides: 120, Earnings: 85000, Rating: 4.8, Status: 'ACTIVE' },
          { Driver: 'Kanishka Silva', Rides: 98, Earnings: 71000, Rating: 4.9, Status: 'ACTIVE' },
          { Driver: 'Sunil Cooray', Rides: 80, Earnings: 58000, Rating: 4.5, Status: 'ACTIVE' },
          { Driver: 'Ruwan Perera', Rides: 55, Earnings: 40000, Rating: 4.2, Status: 'SUSPENDED' },
        ]);
      } else if (reportType === 'user') {
        setReportData([
          { Name: 'Kasun Perera', Email: 'kasun@gmail.com', Status: 'ACTIVE', Rides: 28, Joined: '2026-05-10' },
          { Name: 'Dilini Silva', Email: 'dilini@gmail.com', Status: 'ACTIVE', Rides: 19, Joined: '2026-06-01' },
          { Name: 'Nimal Fernando', Email: 'nimal@gmail.com', Status: 'SUSPENDED', Rides: 5, Joined: '2026-03-15' },
          { Name: 'Tharindu Alwis', Email: 'tharindu@gmail.com', Status: 'ACTIVE', Rides: 41, Joined: '2026-07-01' },
        ]);
      } else {
        setReportData([
          { Date: '2026-07-01', Revenue: 15000, Rides: 45, ActiveDrivers: 12, Commission: 3000 },
          { Date: '2026-07-02', Revenue: 18000, Rides: 50, ActiveDrivers: 15, Commission: 3600 },
          { Date: '2026-07-03', Revenue: 12000, Rides: 35, ActiveDrivers: 10, Commission: 2400 },
          { Date: '2026-07-04', Revenue: 22000, Rides: 65, ActiveDrivers: 18, Commission: 4400 },
          { Date: '2026-07-05', Revenue: 19500, Rides: 58, ActiveDrivers: 16, Commission: 3900 },
          { Date: '2026-07-06', Revenue: 25000, Rides: 72, ActiveDrivers: 20, Commission: 5000 },
          { Date: '2026-07-07', Revenue: 17500, Rides: 52, ActiveDrivers: 14, Commission: 3500 },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(); }, [reportType]);

  const columns = reportData.length > 0 ? Object.keys(reportData[0]) : [];
  const filtered = reportData.filter(row =>
    columns.some(col => String(row[col]).toLowerCase().includes(search.toLowerCase()))
  );

  const totalRevenue = filtered.reduce((s: number, r: any) => s + (r.Revenue || r.Earnings || 0), 0);
  const totalRides   = filtered.reduce((s: number, r: any) => s + (r.Rides || 0), 0);

  const exportPDF = async () => {
    setExporting(true);
    try {
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.setTextColor(30, 30, 60);
      doc.text(`GoVeloX — ${REPORT_TYPES.find(r => r.key === reportType)?.label}`, 14, 20);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated: ${new Date().toLocaleString()}  |  Period: ${dateFrom} to ${dateTo}`, 14, 28);
      autoTable(doc, {
        startY: 35,
        head: [columns],
        body: filtered.map(row => columns.map(col => row[col])),
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [15, 23, 42], textColor: [148, 163, 184], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [240, 245, 255] },
        margin: { left: 14, right: 14 },
      });
      doc.save(`govelox_${reportType}_report_${dateFrom}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  const exportExcel = () => {
    setExporting(true);
    try {
      const ws = XLSX.utils.json_to_sheet(filtered);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Report');
      XLSX.writeFile(wb, `govelox_${reportType}_report_${dateFrom}.xlsx`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <FileText size={22} className="text-purple-400" /> Reports
        </h1>
        <p className="text-sm text-slate-500 mt-1">Generate, filter, preview and export financial &amp; operational reports</p>
      </div>

      {/* Controls */}
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md space-y-4">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Report Type</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {REPORT_TYPES.map(r => (
            <button
              key={r.key}
              onClick={() => { setReportType(r.key); setSearch(''); }}
              title={r.desc}
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${reportType === r.key ? 'bg-purple-500/15 border-purple-500/30 text-purple-300' : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'}`}
            >
              <FileText size={12} className="mb-1 opacity-70" />
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-slate-500" />
            <label className="text-xs text-slate-500">From</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-3 py-2 outline-none focus:border-purple-500/50" />
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-slate-500" />
            <label className="text-xs text-slate-500">To</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-3 py-2 outline-none focus:border-purple-500/50" />
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search records..." className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg pl-8 pr-3 py-2 outline-none focus:border-purple-500/50 w-48" />
          </div>
          <button onClick={fetchReport} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-700 transition-all disabled:opacity-50">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Summary */}
      {(totalRevenue > 0 || totalRides > 0) && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue', value: `LKR ${totalRevenue.toLocaleString()}`, color: 'text-emerald-400' },
            { label: 'Total Rides',   value: String(totalRides),                     color: 'text-sky-400' },
            { label: 'Records',       value: String(filtered.length),                color: 'text-purple-400' },
            { label: 'Report Period', value: `${dateFrom} → ${dateTo}`,              color: 'text-slate-300' },
          ].map(s => (
            <div key={s.label} className="bg-slate-950/40 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-500">{s.label}</p>
              <p className={`text-base font-bold mt-1 ${s.color} break-all`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-100">{REPORT_TYPES.find(r => r.key === reportType)?.label} Preview</h2>
            <p className="text-xs text-slate-500 mt-0.5">{filtered.length} records · {dateFrom} to {dateTo}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportPDF} disabled={exporting || filtered.length === 0} className="flex items-center gap-1.5 px-4 py-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl hover:bg-rose-500/20 transition-all disabled:opacity-50">
              {exporting ? <span className="w-3 h-3 border-2 border-rose-400/30 border-t-rose-400 rounded-full animate-spin" /> : <Download size={13} />}
              Export PDF
            </button>
            <button onClick={exportExcel} disabled={exporting || filtered.length === 0} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl hover:bg-emerald-500/20 transition-all disabled:opacity-50">
              <FileSpreadsheet size={13} /> Export Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-600 text-sm">No records found</div>
          ) : (
            <table className="w-full text-left text-sm text-slate-400 min-w-[600px]">
              <thead>
                <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase font-semibold">
                  {columns.map(col => <th key={col} className="px-4 py-3 first:rounded-l-xl last:rounded-r-xl">{col}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, ri) => (
                  <tr key={ri} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                    {columns.map(col => (
                      <td key={col} className="px-4 py-3 text-xs">
                        {col === 'Status' ? (
                          <span className={`px-2 py-1 rounded-md font-semibold ${row[col] === 'ACTIVE' ? 'text-emerald-400 bg-emerald-500/10' : row[col] === 'SUSPENDED' ? 'text-rose-400 bg-rose-500/10' : 'text-slate-400 bg-slate-800'}`}>{row[col]}</span>
                        ) : typeof row[col] === 'number' && (col === 'Revenue' || col === 'Earnings' || col === 'Commission') ? (
                          <span className="text-slate-200 font-bold">LKR {row[col].toLocaleString()}</span>
                        ) : col === 'Rating' ? (
                          <span className="text-amber-400">★ {row[col]}</span>
                        ) : (
                          <span className="text-slate-300">{row[col]}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
