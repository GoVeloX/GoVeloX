import React, { useState, useEffect } from 'react';
import { fetchCoupons, Coupon, createCoupon, updateCoupon, deleteCoupon, activateCoupon, expireCoupon } from '../services/adminApi.ts';
import { Tag, Search, Plus, Edit, Trash2, CheckCircle2, AlertTriangle, Play, Square, X } from 'lucide-react';

interface CouponsProps {
  adminRole: string;
}

const Coupons: React.FC<CouponsProps> = ({ adminRole }) => {
  const isReadOnly = adminRole === 'Read-only Admin' || adminRole === 'Customer Support';

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null);

  const clearMessages = () => { setError(''); setMessage(''); };

  const loadCoupons = async () => {
    setLoading(true);
    clearMessages();
    try {
      const data = await fetchCoupons(search, status, type, page, limit);
      setCoupons(data.coupons);
      setTotal(data.total);
    } catch (err: any) { setError(err.message || 'Failed to load coupons.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadCoupons(); }, [page, status, type]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); loadCoupons(); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !editingCoupon) return;
    try {
      if (editingCoupon.id) {
        await updateCoupon(editingCoupon.id, editingCoupon);
        setMessage('Coupon updated.');
      } else {
        await createCoupon(editingCoupon);
        setMessage('Coupon created.');
      }
      setShowModal(false);
      loadCoupons();
    } catch (err: any) { setError(err.message || 'Failed to save coupon.'); }
  };

  const handleDelete = async (id: number | string) => {
    if (isReadOnly || !window.confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await deleteCoupon(id);
      setMessage('Coupon deleted.');
      loadCoupons();
    } catch (err: any) { setError(err.message || 'Failed to delete coupon.'); }
  };

  const handleActivate = async (id: number | string) => {
    if (isReadOnly) return;
    try {
      await activateCoupon(id);
      loadCoupons();
    } catch (err: any) { setError(err.message || 'Failed to activate coupon.'); }
  };

  const handleExpire = async (id: number | string) => {
    if (isReadOnly) return;
    try {
      await expireCoupon(id);
      loadCoupons();
    } catch (err: any) { setError(err.message || 'Failed to expire coupon.'); }
  };

  const openNewModal = () => {
    setEditingCoupon({
      code: '', type: 'PERCENTAGE', discount_value: 0, min_order_value: 0,
      max_discount: 0, usage_limit: 100,
      valid_from: new Date().toISOString().split('T')[0],
      valid_until: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      description: ''
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Tag className="text-purple-500" /> Coupons & Discounts
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage promotional codes and ride discounts.</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <form onSubmit={handleSearch} className="flex gap-3 flex-1 md:flex-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input type="text" placeholder="Search code..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-slate-900/50 border border-slate-700 text-slate-200 text-sm rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-purple-500/50" />
            </div>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-slate-900/50 border border-slate-700 text-slate-300 text-sm rounded-xl px-4 py-2 focus:outline-none">
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="EXPIRED">Expired</option>
            </select>
            <select value={type} onChange={(e) => setType(e.target.value)} className="bg-slate-900/50 border border-slate-700 text-slate-300 text-sm rounded-xl px-4 py-2 focus:outline-none">
              <option value="ALL">All Types</option>
              <option value="PERCENTAGE">Percentage</option>
              <option value="FIXED">Fixed Amount</option>
            </select>
            <button type="submit" className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-sm font-semibold transition-colors">Filter</button>
          </form>
          {!isReadOnly && (
            <button onClick={openNewModal} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors">
              <Plus size={16} /> Create Coupon
            </button>
          )}
        </div>
      </div>

      {error && <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3"><AlertTriangle size={18} /><span className="text-sm">{error}</span></div>}
      {message && <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-start gap-3"><CheckCircle2 size={18} /><span className="text-sm">{message}</span></div>}

      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <th className="p-4 font-semibold">Code</th>
                <th className="p-4 font-semibold">Discount</th>
                <th className="p-4 font-semibold">Usage</th>
                <th className="p-4 font-semibold">Validity</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500">Loading coupons...</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500">No coupons found.</td></tr>
              ) : (
                coupons.map(c => (
                  <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4">
                      <span className="text-sm font-bold text-white bg-slate-800 px-2 py-1 rounded border border-slate-700 font-mono tracking-widest">{c.code}</span>
                      <span className="block text-[10px] text-slate-500 mt-2 truncate max-w-[150px]">{c.description}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-sm font-bold text-purple-400">{c.type === 'PERCENTAGE' ? `${c.discount_value}%` : `LKR ${c.discount_value}`}</span>
                      <span className="block text-xs text-slate-500 mt-1">Up to LKR {c.max_discount} | Min LKR {c.min_order_value}</span>
                    </td>
                    <td className="p-4">
                      <div className="w-full bg-slate-800 rounded-full h-1.5 mb-1 max-w-[100px]">
                        <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${Math.min((c.used_count / c.usage_limit) * 100, 100)}%` }}></div>
                      </div>
                      <span className="text-xs text-slate-400">{c.used_count} / {c.usage_limit}</span>
                    </td>
                    <td className="p-4 text-xs text-slate-300 whitespace-nowrap">
                      {new Date(c.valid_from).toLocaleDateString()} - <br/> {new Date(c.valid_until).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {c.is_expired ? (
                        <span className="text-[10px] font-bold px-2 py-1 rounded border bg-slate-500/20 text-slate-400 border-slate-500/30">EXPIRED</span>
                      ) : !c.is_active ? (
                        <span className="text-[10px] font-bold px-2 py-1 rounded border bg-amber-500/20 text-amber-400 border-amber-500/30">INACTIVE</span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-1 rounded border bg-emerald-500/20 text-emerald-400 border-emerald-500/30">ACTIVE</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {!isReadOnly && (
                        <div className="flex justify-end gap-2">
                          {!c.is_expired && !c.is_active && <button onClick={() => handleActivate(c.id)} className="text-emerald-400 hover:bg-emerald-400/10 p-1.5 rounded" title="Activate"><Play size={16}/></button>}
                          {!c.is_expired && c.is_active && <button onClick={() => handleExpire(c.id)} className="text-amber-400 hover:bg-amber-400/10 p-1.5 rounded" title="Expire"><Square size={16}/></button>}
                          <button onClick={() => { setEditingCoupon(c); setShowModal(true); }} className="text-sky-400 hover:bg-sky-400/10 p-1.5 rounded" title="Edit"><Edit size={16}/></button>
                          <button onClick={() => handleDelete(c.id)} className="text-rose-400 hover:bg-rose-400/10 p-1.5 rounded" title="Delete"><Trash2 size={16}/></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-between items-center text-sm text-slate-400">
          <span>Showing {coupons.length} of {total} coupons</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 bg-slate-800 rounded hover:bg-slate-700 disabled:opacity-50">Prev</button>
            <button disabled={coupons.length < limit} onClick={() => setPage(p => p + 1)} className="px-3 py-1 bg-slate-800 rounded hover:bg-slate-700 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {showModal && editingCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#101726] border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl my-8">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 sticky top-0">
              <h3 className="font-bold text-slate-100">{editingCoupon.id ? 'Edit Coupon' : 'Create New Coupon'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Coupon Code</label>
                  <input required type="text" value={editingCoupon.code} onChange={e => setEditingCoupon({...editingCoupon, code: e.target.value.toUpperCase()})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500 font-mono tracking-widest uppercase" placeholder="e.g. SUMMER2024" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Discount Type</label>
                  <select required value={editingCoupon.type} onChange={e => setEditingCoupon({...editingCoupon, type: e.target.value as any})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500">
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (LKR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Discount Value</label>
                  <input required type="number" min="0" step="0.01" value={editingCoupon.discount_value} onChange={e => setEditingCoupon({...editingCoupon, discount_value: parseFloat(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Max Discount (LKR)</label>
                  <input required type="number" min="0" step="0.01" value={editingCoupon.max_discount} onChange={e => setEditingCoupon({...editingCoupon, max_discount: parseFloat(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Min Order Value (LKR)</label>
                  <input required type="number" min="0" step="0.01" value={editingCoupon.min_order_value} onChange={e => setEditingCoupon({...editingCoupon, min_order_value: parseFloat(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Usage Limit</label>
                  <input required type="number" min="1" value={editingCoupon.usage_limit} onChange={e => setEditingCoupon({...editingCoupon, usage_limit: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Valid From</label>
                  <input required type="date" value={editingCoupon.valid_from?.split('T')[0]} onChange={e => setEditingCoupon({...editingCoupon, valid_from: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Valid Until</label>
                  <input required type="date" value={editingCoupon.valid_until?.split('T')[0]} onChange={e => setEditingCoupon({...editingCoupon, valid_until: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Description (Internal Notes)</label>
                <textarea rows={2} value={editingCoupon.description} onChange={e => setEditingCoupon({...editingCoupon, description: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-purple-500 resize-none" />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold rounded-xl transition-colors">Save Coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;
