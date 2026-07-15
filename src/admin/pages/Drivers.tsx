import React, { useState, useEffect } from 'react';
import { Award, Search, ShieldAlert, Check, X, RefreshCw, Star, Info, FileImage, ShieldCheck, AlertCircle } from 'lucide-react';
import { 
  fetchDrivers, 
  fetchDriverById, 
  verifyDriver, 
  updateDriverStatus, 
  DriverUser 
} from '../services/adminApi.ts';

interface DriversPageProps {
  adminRole: string;
}

const DriversPage: React.FC<DriversPageProps> = ({ adminRole }) => {
  const isReadOnly = adminRole === 'Read-only Admin';

  const [driversList, setDriversList] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  
  // Search & filter states
  const [search, setSearch] = useState('');
  const [onlineStatus, setOnlineStatus] = useState('ALL');
  const [verificationStatus, setVerificationStatus] = useState('ALL');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  
  // Selected Profile Details
  const [selectedDriver, setSelectedDriver] = useState<DriverUser | null>(null);
  const [driverDetails, setDriverDetails] = useState<DriverUser | null>(null);
  
  // Doc image lightbox
  const [lightboxImage, setLightboxImage] = useState<{ title: string; url: string } | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const clearMessages = () => {
    setError('');
    setMessage('');
  };

  const loadDrivers = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchDrivers(search, onlineStatus, verificationStatus, page, limit);
      setDriversList(data.drivers);
      setTotal(data.total);
      setPages(data.pages || 1);
    } catch (err: any) {
      setError(err.message || 'Failed to sync driver directories.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDrivers();
  }, [onlineStatus, verificationStatus, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadDrivers();
  };

  const loadDetailedProfile = async (id: number | string) => {
    setIsDetailsLoading(true);
    clearMessages();
    try {
      const data = await fetchDriverById(id);
      setDriverDetails(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch driver credentials profile.');
    } finally {
      setIsDetailsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDriver) {
      loadDetailedProfile(selectedDriver.id);
    } else {
      setDriverDetails(null);
    }
  }, [selectedDriver]);

  const handleVerify = async (status: 'APPROVED' | 'REJECTED') => {
    if (isReadOnly || !selectedDriver) return;
    clearMessages();
    setIsDetailsLoading(true);
    try {
      await verifyDriver(selectedDriver.id, status);
      setMessage(`Driver profile verification submitted: ${status}.`);
      loadDetailedProfile(selectedDriver.id); // Reload profile details
      loadDrivers(); // Reload table
    } catch (err: any) {
      setError(err.message || 'Failed to submit verification status.');
    } finally {
      setIsDetailsLoading(false);
    }
  };

  const handleStatusChange = async (status: 'APPROVED' | 'SUSPENDED' | 'BLOCKED') => {
    if (isReadOnly || !selectedDriver) return;
    clearMessages();
    setIsDetailsLoading(true);
    try {
      await updateDriverStatus(selectedDriver.id, status);
      setMessage(`Driver status updated to: ${status}`);
      loadDetailedProfile(selectedDriver.id);
      loadDrivers();
    } catch (err: any) {
      setError(err.message || 'Failed to update account operational status.');
    } finally {
      setIsDetailsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search & filters toolbar */}
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 max-w-md">
          <div className="relative flex-1 flex items-center">
            <Search size={16} className="absolute left-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search driver name, license, email, phone..."
              className="w-full bg-[#090d16] border border-slate-855 focus:border-sky-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 outline-none"
            />
          </div>
          <button type="submit" className="bg-sky-500 hover:bg-sky-600 px-4 py-2 text-xs font-bold text-white rounded-xl transition-colors cursor-pointer">
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-4 self-end lg:self-auto text-xs text-slate-400">
          
          <div className="flex items-center gap-1.5">
            <span className="font-medium">Online:</span>
            <select
              value={onlineStatus}
              onChange={(e) => { setOnlineStatus(e.target.value); setPage(1); }}
              className="bg-[#090d16] border border-slate-850 rounded-xl p-2 text-slate-350 outline-none"
            >
              <option value="ALL">All States</option>
              <option value="ONLINE">Online Only</option>
              <option value="OFFLINE">Offline Only</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-medium">Verification:</span>
            <select
              value={verificationStatus}
              onChange={(e) => { setVerificationStatus(e.target.value); setPage(1); }}
              className="bg-[#090d16] border border-slate-850 rounded-xl p-2 text-slate-350 outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="PENDING">Pending Approval</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          </div>

          <button onClick={loadDrivers} className="bg-slate-850 hover:bg-slate-800 p-2.5 rounded-xl border border-slate-800 text-slate-450 hover:text-slate-200 cursor-pointer">
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>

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

      {/* Driver List Table */}
      <div className="overflow-x-auto bg-[#101726]/60 border border-slate-800/80 rounded-2xl backdrop-blur-md">
        <table className="w-full border-collapse text-left text-xs text-slate-300">
          <thead className="bg-slate-900/60 text-slate-400 uppercase font-bold tracking-wider">
            <tr>
              <th className="p-4 border-b border-slate-850">License No</th>
              <th className="p-4 border-b border-slate-850">Driver Name</th>
              <th className="p-4 border-b border-slate-850">Email</th>
              <th className="p-4 border-b border-slate-850">Phone Number</th>
              <th className="p-4 border-b border-slate-850 text-center">Duty Status</th>
              <th className="p-4 border-b border-slate-850 text-center">Vetting Status</th>
              <th className="p-4 border-b border-slate-850">Rating</th>
              <th className="p-4 border-b border-slate-850 text-center">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {driversList.length > 0 ? (
              driversList.map((drv) => {
                const isOnline = drv.is_online;
                const vStatus = drv.verification_status;
                
                // Color mapping
                let vColor = 'bg-slate-950 text-slate-400 border-slate-850';
                if (vStatus === 'APPROVED') vColor = 'bg-emerald-950 text-emerald-450 border-emerald-900/40';
                if (vStatus === 'PENDING') vColor = 'bg-amber-950 text-amber-450 border-amber-900/40';
                if (vStatus === 'REJECTED') vColor = 'bg-red-950 text-red-450 border-red-900/40';
                if (vStatus === 'SUSPENDED' || vStatus === 'BLOCKED') vColor = 'bg-rose-950 text-rose-450 border-rose-900/40';

                return (
                  <tr key={drv.id} className="hover:bg-slate-900/15 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-400">{drv.license_number}</td>
                    <td className="p-4 font-bold text-slate-200">{drv.first_name} {drv.last_name}</td>
                    <td className="p-4 font-mono">{drv.email}</td>
                    <td className="p-4">{drv.phone_number}</td>
                    <td className="p-4 text-center">
                      <span className={`text-[10px] font-bold ${isOnline ? 'text-emerald-450' : 'text-slate-500'}`}>
                        {isOnline ? '🟢 ONLINE' : '🔴 OFFLINE'}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase leading-normal tracking-wide border ${vColor}`}>
                        {vStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-amber-450 font-bold font-mono">
                        <Star size={13} fill="currentColor" /> {parseFloat(String(drv.rating)).toFixed(2)}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => { clearMessages(); setSelectedDriver(drv); }}
                        className="text-sky-400 hover:text-sky-300 font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Info size={14} /> Profile
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-500">No driver records found matching filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center text-xs text-slate-400 bg-slate-900/20 px-4 py-3 rounded-xl border border-slate-850/60">
        <span>Showing {driversList.length} of {total} entries</span>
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

      {/* DRIVER PROFILE DETAILS MODAL */}
      {selectedDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#101726] border border-slate-800 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl animate-scale-up my-8 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-850 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-slate-200 text-sm uppercase tracking-wider flex items-center gap-1.5">
                <Award size={16} className="text-sky-400" /> Driver profile & Documents
              </h3>
              <button onClick={() => setSelectedDriver(null)} className="text-slate-400 hover:text-slate-200">
                <X size={18} />
              </button>
            </div>

            {/* Profile Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              
              {isDetailsLoading && !driverDetails ? (
                <div className="flex items-center justify-center h-48 text-slate-400 text-xs">
                  <RefreshCw className="animate-spin mr-2" size={16} /> Retrieving profiles files...
                </div>
              ) : driverDetails ? (
                <div className="space-y-6 text-slate-300">
                  
                  {/* Basic Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Name</span>
                      <span className="block text-sm font-bold text-slate-200">{driverDetails.first_name} {driverDetails.last_name}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Licence Number</span>
                      <span className="block text-sm font-mono text-slate-300">{driverDetails.license_number}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Email Contact</span>
                      <span className="block text-sm font-mono text-slate-350">{driverDetails.email}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Phone Number</span>
                      <span className="block text-sm">{driverDetails.phone_number}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Verification Status</span>
                      <span className="block text-xs font-semibold text-sky-400 font-mono">{driverDetails.verification_status}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Active Rating</span>
                      <div className="flex items-center gap-1 text-sm text-amber-450 font-bold">
                        <Star size={13} fill="currentColor" /> {parseFloat(String(driverDetails.rating)).toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Document uploads section */}
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 flex items-center gap-1">
                      <FileImage size={14} className="text-indigo-400" /> Submitted Vetting Papers
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[
                        { title: "Driver License", key: "license_url", url: driverDetails.documents?.license_url },
                        { title: "Vehicle Insurance", key: "insurance_url", url: driverDetails.documents?.insurance_url },
                        { title: "Revenue Permit", key: "revenue_lic_url", url: driverDetails.documents?.revenue_lic_url }
                      ].map((doc, i) => (
                        <div 
                          key={i} 
                          className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-xl hover:border-slate-700 transition-colors flex flex-col justify-between gap-3 text-center"
                        >
                          <span className="text-[10px] font-bold text-slate-400">{doc.title}</span>
                          {doc.url ? (
                            <button
                              type="button"
                              onClick={() => setLightboxImage({ title: doc.title, url: doc.url! })}
                              className="w-full py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/20 text-[10px] font-bold rounded-lg cursor-pointer transition-colors mt-2"
                            >
                              Inspect Page
                            </button>
                          ) : (
                            <span className="text-[10px] text-red-400 font-medium py-1.5 flex items-center justify-center gap-1">
                              <AlertCircle size={10} /> Missing File
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Registered Vehicle Files */}
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400">
                      🚗 Linked Vehicle Registration
                    </h4>
                    {driverDetails.vehicle ? (
                      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                        <div>
                          <span className="text-[9px] text-slate-500 block">Licence Plate</span>
                          <span className="text-xs font-bold text-slate-200">{driverDetails.vehicle.license_plate}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 block">Make & Model</span>
                          <span className="text-xs font-bold text-slate-200">{driverDetails.vehicle.make} {driverDetails.vehicle.model}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 block">Category</span>
                          <span className="text-xs font-bold text-slate-200">{driverDetails.vehicle.category}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 block">Vetting Status</span>
                          <span className="text-xs font-semibold text-indigo-400">{driverDetails.vehicle.status}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl text-[11px] text-amber-400">
                        ⚠️ No vehicle currently registered to this driver profile.
                      </div>
                    )}
                  </div>

                  {/* Actions Drawer Panel */}
                  <div className="pt-5 border-t border-slate-850 flex flex-wrap gap-3 items-center justify-between shrink-0">
                    
                    {/* Document Verifications (if pending) */}
                    {driverDetails.verification_status === 'PENDING' ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleVerify('APPROVED')}
                          disabled={isReadOnly || isDetailsLoading}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-30"
                        >
                          <Check size={14} /> Approve Driver
                        </button>
                        <button
                          onClick={() => handleVerify('REJECTED')}
                          disabled={isReadOnly || isDetailsLoading}
                          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-30"
                        >
                          <X size={14} /> Reject Applications
                        </button>
                      </div>
                    ) : (
                      /* Active management controls (block/suspend) */
                      <div className="flex gap-2">
                        {driverDetails.verification_status !== 'APPROVED' && (
                          <button
                            onClick={() => handleStatusChange('APPROVED')}
                            disabled={isReadOnly || isDetailsLoading}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                          >
                            Unblock / Approve
                          </button>
                        )}
                        {driverDetails.verification_status !== 'SUSPENDED' && (
                          <button
                            onClick={() => handleStatusChange('SUSPENDED')}
                            disabled={isReadOnly || isDetailsLoading}
                            className="bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                          >
                            Suspend Driver
                          </button>
                        )}
                        {driverDetails.verification_status !== 'BLOCKED' && (
                          <button
                            onClick={() => handleStatusChange('BLOCKED')}
                            disabled={isReadOnly || isDetailsLoading}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                          >
                            Block Driver
                          </button>
                        )}
                      </div>
                    )}

                    <span className="text-[10px] text-slate-500 italic">Auditable operation channel</span>
                  </div>

                </div>
              ) : null}

            </div>
          </div>
        </div>
      )}

      {/* DOCUMENT LIGHTBOX INSPECTOR */}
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

export default DriversPage;
