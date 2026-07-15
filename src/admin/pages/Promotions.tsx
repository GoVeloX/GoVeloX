import React, { useState, useEffect } from 'react';
import { 
  fetchBanners, Banner, createBanner, deleteBanner, 
  fetchCampaigns, Campaign, createCampaign, deleteCampaign,
  fetchPushNotifications, PushNotification, createPushNotification, deletePushNotification,
  fetchOffers, Offer, createOffer, deleteOffer 
} from '../services/adminApi.ts';
import { 
  Megaphone, Image as ImageIcon, Send, Gift, Target, Plus, Trash2, 
  CheckCircle2, AlertTriangle, ExternalLink 
} from 'lucide-react';

interface PromotionsProps {
  adminRole: string;
}

const Promotions: React.FC<PromotionsProps> = ({ adminRole }) => {
  const isReadOnly = adminRole === 'Read-only Admin' || adminRole === 'Customer Support';
  
  const [activeTab, setActiveTab] = useState<'banners' | 'campaigns' | 'push' | 'offers'>('banners');

  const [banners, setBanners] = useState<Banner[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pushNotifs, setPushNotifs] = useState<PushNotification[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showModal, setShowModal] = useState(false);
  
  // Form States
  const [newBanner, setNewBanner] = useState<Partial<Banner>>({ position: 'HOME_TOP' });
  const [newCampaign, setNewCampaign] = useState<Partial<Campaign>>({ status: 'DRAFT', target_audience: 'All Users' });
  const [newPush, setNewPush] = useState<Partial<PushNotification>>({ target: 'ALL' });
  const [newOffer, setNewOffer] = useState<Partial<Offer>>({ discount_type: 'PERCENTAGE', applicable_to: 'ALL_RIDES' });

  const clearMessages = () => { setError(''); setMessage(''); };

  const loadData = async () => {
    setLoading(true);
    clearMessages();
    try {
      if (activeTab === 'banners') setBanners(await fetchBanners());
      if (activeTab === 'campaigns') setCampaigns(await fetchCampaigns());
      if (activeTab === 'push') setPushNotifs(await fetchPushNotifications());
      if (activeTab === 'offers') setOffers(await fetchOffers());
    } catch (err: any) { setError(err.message || 'Failed to load data.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [activeTab]);

  const handleDelete = async (id: number | string) => {
    if (isReadOnly || !window.confirm('Are you sure you want to delete this item?')) return;
    try {
      if (activeTab === 'banners') await deleteBanner(id);
      if (activeTab === 'campaigns') await deleteCampaign(id);
      if (activeTab === 'push') await deletePushNotification(id);
      if (activeTab === 'offers') await deleteOffer(id);
      setMessage('Item deleted successfully.');
      loadData();
    } catch (err: any) { setError(err.message || 'Failed to delete item.'); }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    try {
      await createBanner(newBanner);
      setMessage('Banner created successfully.');
      setShowModal(false);
      setNewBanner({ position: 'HOME_TOP' });
      loadData();
    } catch (err: any) { setError(err.message || 'Failed to create banner.'); }
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    try {
      await createCampaign(newCampaign);
      setMessage('Campaign created successfully.');
      setShowModal(false);
      setNewCampaign({ status: 'DRAFT', target_audience: 'All Users' });
      loadData();
    } catch (err: any) { setError(err.message || 'Failed to create campaign.'); }
  };

  const handleSendPush = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    try {
      await createPushNotification(newPush);
      setMessage('Push notification sent successfully.');
      setShowModal(false);
      setNewPush({ target: 'ALL' });
      loadData();
    } catch (err: any) { setError(err.message || 'Failed to send push notification.'); }
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    try {
      await createOffer(newOffer);
      setMessage('Offer created successfully.');
      setShowModal(false);
      setNewOffer({ discount_type: 'PERCENTAGE', applicable_to: 'ALL_RIDES' });
      loadData();
    } catch (err: any) { setError(err.message || 'Failed to create offer.'); }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Megaphone className="text-pink-500" /> Marketing & Promotions
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage app banners, ad campaigns, push notifications, and offers.</p>
        </div>
        
        <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-700 w-full md:w-auto overflow-x-auto">
          <button onClick={() => setActiveTab('banners')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'banners' ? 'bg-pink-600/20 text-pink-400' : 'text-slate-400 hover:text-slate-200'}`}>
            <ImageIcon size={16} /> Banners
          </button>
          <button onClick={() => setActiveTab('campaigns')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'campaigns' ? 'bg-pink-600/20 text-pink-400' : 'text-slate-400 hover:text-slate-200'}`}>
            <Target size={16} /> Campaigns
          </button>
          <button onClick={() => setActiveTab('push')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'push' ? 'bg-pink-600/20 text-pink-400' : 'text-slate-400 hover:text-slate-200'}`}>
            <Send size={16} /> Push Notifs
          </button>
          <button onClick={() => setActiveTab('offers')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'offers' ? 'bg-pink-600/20 text-pink-400' : 'text-slate-400 hover:text-slate-200'}`}>
            <Gift size={16} /> Offers
          </button>
        </div>
      </div>

      {error && <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3"><AlertTriangle size={18} /><span className="text-sm">{error}</span></div>}
      {message && <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-start gap-3"><CheckCircle2 size={18} /><span className="text-sm">{message}</span></div>}

      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-semibold text-slate-200 capitalize">{activeTab} Management</h3>
          {!isReadOnly && (
            <button onClick={() => setShowModal(true)} className="bg-pink-600 hover:bg-pink-500 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors">
              <Plus size={16} /> {activeTab === 'push' ? 'Send Push' : `Create ${activeTab.slice(0, -1)}`}
            </button>
          )}
        </div>

        {/* BANNERS TAB */}
        {activeTab === 'banners' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? <div className="col-span-full text-center text-slate-500 py-8">Loading banners...</div> : 
             banners.length === 0 ? <div className="col-span-full text-center text-slate-500 py-8">No banners found.</div> :
             banners.map(b => (
              <div key={b.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden group">
                <div className="h-40 bg-slate-800 relative overflow-hidden">
                  <img src={b.image_url} alt={b.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/400x200?text=No+Image'; }} />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <span className="text-[10px] font-bold bg-black/60 text-white px-2 py-1 rounded backdrop-blur-sm">{b.position}</span>
                    {!isReadOnly && <button onClick={() => handleDelete(b.id)} className="bg-rose-500/80 text-white p-1 rounded hover:bg-rose-500 backdrop-blur-sm"><Trash2 size={14}/></button>}
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-slate-200 truncate">{b.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 truncate">{b.subtitle || 'No subtitle'}</p>
                  {b.link_url && (
                    <a href={b.link_url} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 mt-3">
                      View Link <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CAMPAIGNS TAB */}
        {activeTab === 'campaigns' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="p-4 font-semibold">Campaign</th>
                  <th className="p-4 font-semibold">Budget & Spend</th>
                  <th className="p-4 font-semibold">Audience</th>
                  <th className="p-4 font-semibold">Timeline</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {loading ? <tr><td colSpan={6} className="p-8 text-center text-slate-500">Loading campaigns...</td></tr> :
                 campaigns.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-slate-500">No campaigns found.</td></tr> :
                 campaigns.map(c => (
                  <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4">
                      <span className="text-sm font-bold text-slate-200">{c.name}</span>
                      <span className="block text-[10px] text-slate-500 mt-1 truncate max-w-[200px]">{c.description}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-sm font-semibold text-slate-200">LKR {c.budget.toLocaleString()}</span>
                      <div className="w-full bg-slate-800 rounded-full h-1 mt-1 max-w-[100px]">
                        <div className="bg-pink-500 h-1 rounded-full" style={{ width: `${Math.min((c.spent / c.budget) * 100, 100)}%` }}></div>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">Spent: LKR {c.spent.toLocaleString()}</span>
                    </td>
                    <td className="p-4 text-sm text-slate-300">{c.target_audience}</td>
                    <td className="p-4 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(c.start_date).toLocaleDateString()} - <br/>{new Date(c.end_date).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded border ${c.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : c.status === 'PAUSED' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-slate-500/20 text-slate-400 border-slate-500/30'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {!isReadOnly && <button onClick={() => handleDelete(c.id)} className="text-rose-400 hover:text-rose-300 p-2"><Trash2 size={16}/></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PUSH NOTIFICATIONS TAB */}
        {activeTab === 'push' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading ? <div className="col-span-2 text-center text-slate-500 py-8">Loading...</div> :
             pushNotifs.length === 0 ? <div className="col-span-2 text-center text-slate-500 py-8">No push history.</div> :
             pushNotifs.map(p => (
               <div key={p.id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex justify-between group">
                 <div>
                   <h4 className="text-sm font-bold text-slate-200">{p.title}</h4>
                   <p className="text-xs text-slate-400 mt-1 mb-3">{p.body}</p>
                   <div className="flex gap-3">
                     <span className="text-[10px] font-semibold bg-slate-800 text-slate-300 px-2 py-1 rounded uppercase">Target: {p.target}</span>
                     <span className="text-[10px] font-semibold bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded">Sent: {p.sent_count}</span>
                   </div>
                   <span className="text-[10px] text-slate-500 block mt-2">{new Date(p.created_at).toLocaleString()}</span>
                 </div>
                 {!isReadOnly && (
                   <button onClick={() => handleDelete(p.id)} className="text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16}/></button>
                 )}
               </div>
             ))}
          </div>
        )}

        {/* OFFERS TAB */}
        {activeTab === 'offers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? <div className="col-span-full text-center text-slate-500 py-8">Loading...</div> :
             offers.length === 0 ? <div className="col-span-full text-center text-slate-500 py-8">No offers found.</div> :
             offers.map(o => (
               <div key={o.id} className="bg-gradient-to-br from-slate-900 to-[#101726] border border-slate-700/50 rounded-2xl p-5 relative overflow-hidden shadow-lg group">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Gift size={80} />
                  </div>
                  {!isReadOnly && (
                    <button onClick={() => handleDelete(o.id)} className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={16}/></button>
                  )}
                  <div className="relative z-10">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded border ${o.is_active ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-500/20 text-slate-400 border-slate-500/30'} mb-3 inline-block`}>
                      {o.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                    <h4 className="text-lg font-bold text-slate-100 mb-1">{o.title}</h4>
                    <p className="text-xs text-slate-400 mb-4">{o.description}</p>
                    
                    <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/50 mb-4">
                      <div className="text-xl font-bold text-pink-400 mb-1">
                        {o.discount_type === 'PERCENTAGE' ? `${o.discount_value}% OFF` : `LKR ${o.discount_value} OFF`}
                      </div>
                      <div className="flex justify-between text-[10px] font-medium text-slate-500">
                        <span>Max: LKR {o.max_discount || 'N/A'}</span>
                        <span>For: {o.applicable_to.replace('_', ' ')}</span>
                      </div>
                    </div>
                    
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                      Expires: {new Date(o.valid_until).toLocaleDateString()}
                    </div>
                  </div>
               </div>
             ))}
          </div>
        )}

      </div>

      {/* MODALS */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#101726] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl my-8">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="font-bold text-slate-100">
                {activeTab === 'banners' ? 'Create Banner' : activeTab === 'campaigns' ? 'Create Campaign' : activeTab === 'push' ? 'Send Push Notification' : 'Create Offer'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="p-5">
              
              {/* Banner Form */}
              {activeTab === 'banners' && (
                <form onSubmit={handleSaveBanner} className="space-y-4">
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Title</label><input required type="text" value={newBanner.title || ''} onChange={e => setNewBanner({...newBanner, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Subtitle</label><input type="text" value={newBanner.subtitle || ''} onChange={e => setNewBanner({...newBanner, subtitle: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Image URL</label><input required type="url" value={newBanner.image_url || ''} onChange={e => setNewBanner({...newBanner, image_url: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Link URL</label><input type="url" value={newBanner.link_url || ''} onChange={e => setNewBanner({...newBanner, link_url: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Position</label>
                    <select value={newBanner.position || ''} onChange={e => setNewBanner({...newBanner, position: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200">
                      <option value="HOME_TOP">Home Top Carousel</option>
                      <option value="HOME_BOTTOM">Home Bottom Banner</option>
                      <option value="RIDE_SCREEN">Ride Screen</option>
                    </select>
                  </div>
                  <div className="pt-4 text-right"><button type="submit" className="px-6 py-2 bg-pink-600 hover:bg-pink-500 text-white text-sm font-semibold rounded-xl">Save Banner</button></div>
                </form>
              )}

              {/* Campaign Form */}
              {activeTab === 'campaigns' && (
                <form onSubmit={handleSaveCampaign} className="space-y-4">
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Campaign Name</label><input required type="text" value={newCampaign.name || ''} onChange={e => setNewCampaign({...newCampaign, name: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Description</label><textarea rows={2} value={newCampaign.description || ''} onChange={e => setNewCampaign({...newCampaign, description: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 resize-none" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Budget (LKR)</label><input required type="number" min="0" value={newCampaign.budget || 0} onChange={e => setNewCampaign({...newCampaign, budget: Number(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-semibold text-slate-400 mb-1">Start Date</label><input required type="date" value={newCampaign.start_date || ''} onChange={e => setNewCampaign({...newCampaign, start_date: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                    <div><label className="block text-xs font-semibold text-slate-400 mb-1">End Date</label><input required type="date" value={newCampaign.end_date || ''} onChange={e => setNewCampaign({...newCampaign, end_date: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  </div>
                  <div className="pt-4 text-right"><button type="submit" className="px-6 py-2 bg-pink-600 hover:bg-pink-500 text-white text-sm font-semibold rounded-xl">Save Campaign</button></div>
                </form>
              )}

              {/* Push Notif Form */}
              {activeTab === 'push' && (
                <form onSubmit={handleSendPush} className="space-y-4">
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Title</label><input required type="text" value={newPush.title || ''} onChange={e => setNewPush({...newPush, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Body</label><textarea required rows={3} value={newPush.body || ''} onChange={e => setNewPush({...newPush, body: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 resize-none" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Target Audience</label>
                    <select required value={newPush.target || 'ALL'} onChange={e => setNewPush({...newPush, target: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200">
                      <option value="ALL">All Users</option>
                      <option value="PASSENGERS">Passengers Only</option>
                      <option value="DRIVERS">Drivers Only</option>
                      <option value="INACTIVE">Inactive Users</option>
                    </select>
                  </div>
                  <div className="pt-4 text-right"><button type="submit" className="px-6 py-2 bg-pink-600 hover:bg-pink-500 text-white text-sm font-semibold rounded-xl flex items-center gap-2 ml-auto"><Send size={16}/> Send Push</button></div>
                </form>
              )}

              {/* Offer Form */}
              {activeTab === 'offers' && (
                <form onSubmit={handleSaveOffer} className="space-y-4">
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Offer Title</label><input required type="text" value={newOffer.title || ''} onChange={e => setNewOffer({...newOffer, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Description</label><textarea required rows={2} value={newOffer.description || ''} onChange={e => setNewOffer({...newOffer, description: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 resize-none" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-semibold text-slate-400 mb-1">Discount Type</label>
                      <select required value={newOffer.discount_type || ''} onChange={e => setNewOffer({...newOffer, discount_type: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200">
                        <option value="PERCENTAGE">Percentage (%)</option>
                        <option value="FIXED">Fixed Amount (LKR)</option>
                      </select>
                    </div>
                    <div><label className="block text-xs font-semibold text-slate-400 mb-1">Discount Value</label><input required type="number" min="0" value={newOffer.discount_value || 0} onChange={e => setNewOffer({...newOffer, discount_value: Number(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                    <div><label className="block text-xs font-semibold text-slate-400 mb-1">Max Discount (LKR)</label><input type="number" min="0" value={newOffer.max_discount || 0} onChange={e => setNewOffer({...newOffer, max_discount: Number(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" placeholder="Optional" /></div>
                    <div><label className="block text-xs font-semibold text-slate-400 mb-1">Valid Until</label><input required type="date" value={newOffer.valid_until || ''} onChange={e => setNewOffer({...newOffer, valid_until: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200" /></div>
                  </div>
                  <div><label className="block text-xs font-semibold text-slate-400 mb-1">Applicable To</label>
                    <select required value={newOffer.applicable_to || ''} onChange={e => setNewOffer({...newOffer, applicable_to: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200">
                      <option value="ALL_RIDES">All Rides</option>
                      <option value="FIRST_RIDE">First Ride Only</option>
                      <option value="TUK_TUK">Tuk-Tuk Rides</option>
                      <option value="CAR">Car Rides</option>
                    </select>
                  </div>
                  <div className="pt-4 text-right"><button type="submit" className="px-6 py-2 bg-pink-600 hover:bg-pink-500 text-white text-sm font-semibold rounded-xl">Save Offer</button></div>
                </form>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Promotions;
