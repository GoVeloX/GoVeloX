import React, { useState, useEffect } from 'react';
import { Compass, ShieldAlert, Check, X, RefreshCw, FileImage, ShieldCheck } from 'lucide-react';
import { 
  fetchVehicles, 
  approveVehicle, 
  rejectVehicle, 
  fetchVehicleHistory, 
  Vehicle 
} from '../services/adminApi.ts';

interface VehiclesPageProps {
  adminRole: string;
}

type TabType = 'pending' | 'approved' | 'rejected' | 'history';

const VehiclesPage: React.FC<VehiclesPageProps> = ({ adminRole }) => {
  const isReadOnly = adminRole === 'Read-only Admin';

  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [vehiclesList, setVehiclesList] = useState<Vehicle[]>([]);
  const [historyList, setHistoryList] = useState<Vehicle[]>([]);
  
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  
  // Selected vehicle details modal
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  
  // Lightbox
  const [lightboxImage, setLightboxImage] = useState<{ title: string; url: string } | null>(null);
  
  // Rejection reason prompt state
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const clearMessages = () => {
    setError('');
    setMessage('');
    setRejectReason('');
  };

  const loadVehicles = async () => {
    setIsLoading(true);
    setError('');
    try {
      if (activeTab === 'history') {
        const data = await fetchVehicleHistory();
        setHistoryList(data);
      } else {
        // Map tab to query status
        const qStatus = activeTab === 'pending' ? 'PENDING' : (activeTab === 'approved' ? 'APPROVED' : 'REJECTED');
        const data = await fetchVehicles(qStatus, page, limit);
        setVehiclesList(data.vehicles);
        setTotal(data.total);
        setPages(data.pages || 1);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sync vehicle databases.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, [activeTab, page]);

  const handleApprove = async (id: number | string) => {
    if (isReadOnly) return;
    clearMessages();
    setIsLoading(true);
    try {
      await approveVehicle(id);
      setMessage('Vehicle approved successfully.');
      setSelectedVehicle(null);
      loadVehicles();
    } catch (err: any) {
      setError(err.message || 'Failed to approve vehicle.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !selectedVehicle) return;
    if (!rejectReason.trim()) {
      setError('Please provide a rejection explanation reason.');
      return;
    }
    clearMessages();
    setIsLoading(true);
    try {
      await rejectVehicle(selectedVehicle.id, rejectReason);
      setMessage(`Vehicle plate ${selectedVehicle.license_plate} rejected.`);
      setSelectedVehicle(null);
      setShowRejectForm(false);
      loadVehicles();
    } catch (err: any) {
      setError(err.message || 'Failed to reject vehicle.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Vetting Tabs Navigation */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-slate-800 pb-px">
        <div className="flex gap-4 overflow-x-auto">
          {[
            { label: '📥 Pending Approval', value: 'pending' },
            { label: '✅ Approved Fleet', value: 'approved' },
            { label: '❌ Rejected Records', value: 'rejected' },
            { label: '📜 Vetting Audit History', value: 'history' }
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => { clearMessages(); setActiveTab(tab.value as TabType); setPage(1); }}
              className={`py-3 px-1 text-sm font-semibold border-b-2 transition-all shrink-0 cursor-pointer ${
                activeTab === tab.value ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button onClick={loadVehicles} className="bg-[#090d16] border border-slate-850 hover:bg-slate-800 p-2.5 rounded-xl text-slate-400 hover:text-slate-200 cursor-pointer mb-2 sm:mb-0">
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 bg-red-500/5 border border-red-500/25 text-red-400 text-xs rounded-xl flex items-center gap-2">
          <ShieldAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="p-4 bg-emerald-500/5 border border-emerald-500/25 text-emerald-400 text-xs rounded-xl flex items-center gap-2">
          <ShieldCheck size={16} />
          <span>{message}</span>
        </div>
      )}

      {/* RENDER GRID CARDS OR HISTORY TABLES */}
      {isLoading && vehiclesList.length === 0 && historyList.length === 0 ? (
        <div className="flex justify-center items-center h-48 text-slate-400 text-xs">
          <RefreshCw className="animate-spin mr-2" size={16} /> Synchronizing vehicle details...
        </div>
      ) : activeTab === 'history' ? (
        
        /* Render Vetting History Table */
        <div className="overflow-x-auto bg-[#101726]/60 border border-slate-800/80 rounded-2xl backdrop-blur-md">
          <table className="w-full border-collapse text-left text-xs text-slate-350">
            <thead className="bg-slate-900/60 text-slate-400 uppercase font-bold tracking-wider">
              <tr>
                <th className="p-4 border-b border-slate-850">License Plate</th>
                <th className="p-4 border-b border-slate-850">Owner Driver</th>
                <th className="p-4 border-b border-slate-850">Model & Make</th>
                <th className="p-4 border-b border-slate-850">Category</th>
                <th className="p-4 border-b border-slate-850 text-center">Outcome</th>
                <th className="p-4 border-b border-slate-850">Notes / Reasons</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {historyList.length > 0 ? (
                historyList.map((v) => {
                  const isApproved = v.status === 'APPROVED';
                  return (
                    <tr key={v.id} className="hover:bg-slate-900/10 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-200">{v.license_plate}</td>
                      <td className="p-4 font-bold">{v.driver_name}</td>
                      <td className="p-4">{v.make} {v.model} ({v.color})</td>
                      <td className="p-4">{v.category}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${isApproved ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="p-4 max-w-xs truncate text-slate-500 font-sans italic">
                        {v.rejection_reason || 'Approved without issues.'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">No vetting actions recorded.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      ) : (

        /* Render Pending, Approved, or Rejected Vehicle Cards Grid */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehiclesList.length > 0 ? (
              vehiclesList.map((v) => (
                <div key={v.id} className="bg-[#101726]/60 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden shadow-lg hover:scale-[1.01] transition-all flex flex-col justify-between">
                  {/* Vehicle exterior image cover */}
                  <div className="h-44 bg-slate-950 relative flex items-center justify-center overflow-hidden border-b border-slate-850 shrink-0">
                    {v.images?.exterior_url ? (
                      <img src={v.images.exterior_url} alt={v.make} className="w-full h-full object-cover" />
                    ) : (
                      <FileImage size={32} className="text-slate-700" />
                    )}
                    <span className="absolute bottom-3 left-3 bg-black/60 backdrop-blur border border-slate-850 font-bold font-mono px-2 py-0.5 rounded text-xs text-sky-400">
                      {v.license_plate}
                    </span>
                  </div>

                  {/* Description Info */}
                  <div className="p-5 flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-200 text-sm">{v.make} {v.model}</h4>
                        <span className="text-[10px] text-slate-500 block">{v.color} | Year {v.year}</span>
                      </div>
                      <span className="text-[9px] bg-slate-850 border border-slate-800 font-bold px-1.5 py-0.5 rounded text-slate-400">
                        {v.category}
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-slate-850 flex justify-between items-center text-xs text-slate-400">
                      <span>Owner: <span className="font-bold text-slate-300">{v.driver_name}</span></span>
                      <button
                        onClick={() => setSelectedVehicle(v)}
                        className="text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        Vetting file
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="sm:col-span-2 lg:col-span-3 p-12 bg-[#101726]/20 border border-slate-850 text-center text-slate-500 rounded-2xl">
                No vehicles matching this category folder.
              </div>
            )}
          </div>

          {/* Pagination */}
          {vehiclesList.length > 0 && (
            <div className="flex justify-between items-center text-xs text-slate-400 bg-slate-900/20 px-4 py-3 rounded-xl border border-slate-850/60">
              <span>Showing {vehiclesList.length} of {total} entries</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-355 rounded border border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  Prev
                </button>
                <div className="flex items-center px-2 font-bold font-mono text-slate-200">
                  {page} / {pages}
                </div>
                <button
                  onClick={() => setPage(p => Math.min(pages, p + 1))}
                  disabled={page === pages}
                  className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-355 rounded border border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

      )}

      {/* VEHICLE DETAILS & VETTING CONTROL MODAL */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#101726] border border-slate-800 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl animate-scale-up my-8 max-h-[90vh] flex flex-col">
            
            <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-850 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-slate-200 text-sm uppercase tracking-wider flex items-center gap-1.5">
                <Compass size={16} className="text-sky-400" /> Vehicle Registration Details
              </h3>
              <button onClick={() => { setSelectedVehicle(null); setShowRejectForm(false); }} className="text-slate-400 hover:text-slate-200">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-300">
              
              {/* Info grid */}
              <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">License Plate</span>
                  <span className="block text-sm font-mono font-bold text-slate-200">{selectedVehicle.license_plate}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Owner Driver Name</span>
                  <span className="block text-sm font-bold text-slate-300">{selectedVehicle.driver_name}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Brand / Make & Model</span>
                  <span className="block text-sm text-slate-300">{selectedVehicle.make} {selectedVehicle.model}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Year / Color / Category</span>
                  <span className="block text-sm text-slate-350">{selectedVehicle.year} - {selectedVehicle.color} - {selectedVehicle.category}</span>
                </div>
                {selectedVehicle.rejection_reason && (
                  <div className="col-span-2 pt-2 border-t border-slate-850 space-y-1">
                    <span className="text-[9px] uppercase font-bold text-red-400">Rejection Cause</span>
                    <span className="block text-xs text-red-300 font-sans italic leading-normal">{selectedVehicle.rejection_reason}</span>
                  </div>
                )}
              </div>

              {/* Photos Gallery */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 flex items-center gap-1">
                  <FileImage size={14} className="text-indigo-400" /> Operational Images
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: "Interior View", url: selectedVehicle.images?.interior_url },
                    { title: "Exterior View", url: selectedVehicle.images?.exterior_url }
                  ].map((img, i) => (
                    <div key={i} className="bg-slate-950 border border-slate-850 p-2.5 rounded-xl flex flex-col justify-between gap-3 text-center overflow-hidden">
                      <span className="text-[10px] font-bold text-slate-400 mb-1">{img.title}</span>
                      <div className="h-28 bg-slate-900 rounded overflow-hidden relative group">
                        {img.url ? (
                          <>
                            <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setLightboxImage({ title: img.title, url: img.url! })}
                              className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] font-bold text-white cursor-pointer"
                            >
                              Expand Image
                            </button>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-500">No Image Uploaded</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Approval controls (if pending) */}
              {selectedVehicle.status === 'PENDING' && (
                <div className="pt-5 border-t border-slate-850 flex flex-col gap-4 shrink-0">
                  {!showRejectForm ? (
                    <div className="flex gap-2 justify-between items-center">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(selectedVehicle.id)}
                          disabled={isReadOnly || isLoading}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4.5 rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-30"
                        >
                          <Check size={14} /> Approve Vehicle
                        </button>
                        <button
                          onClick={() => setShowRejectForm(true)}
                          disabled={isReadOnly || isLoading}
                          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold py-2.5 px-4.5 rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-30"
                        >
                          <X size={14} /> Reject Application
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-500 italic">Vetting control</span>
                    </div>
                  ) : (
                    /* Rejection Reason Form */
                    <form onSubmit={handleReject} className="space-y-3.5 bg-slate-950/30 p-4 border border-slate-850 rounded-xl">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-red-400 uppercase block">Reason for Rejection</label>
                        <textarea
                          rows={3}
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Please document details (e.g. Expired registration papers, vehicle color mismatch, blurred photos...)"
                          className="w-full bg-[#090d16] border border-slate-800 focus:border-red-500/60 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none placeholder:text-slate-700 leading-normal"
                          required
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button
                          type="submit"
                          className="bg-red-550 hover:bg-red-650 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                        >
                          Submit Rejection
                        </button>
                        <button
                          type="button"
                          onClick={() => { setShowRejectForm(false); clearMessages(); }}
                          className="bg-slate-850 hover:bg-slate-800 text-slate-350 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer border border-slate-800"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* IMAGES LIGHTBOX */}
      {lightboxImage && (
        <div className="fixed inset-0 z-65 flex items-center justify-center bg-black/85 p-4 animate-fade-in">
          <div className="relative max-w-3xl w-full max-h-[85vh] flex flex-col bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-slate-900 border-b border-slate-850 flex justify-between items-center text-slate-200">
              <span className="text-xs font-bold">{lightboxImage.title}</span>
              <button onClick={() => setLightboxImage(null)} className="text-slate-400 hover:text-slate-250">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-auto flex items-center justify-center bg-black/40">
              <img src={lightboxImage.url} alt="Inspect Vetting" className="max-h-[60vh] object-contain rounded border border-slate-800" />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default VehiclesPage;
