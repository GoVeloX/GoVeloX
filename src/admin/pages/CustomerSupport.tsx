import React, { useState, useEffect } from 'react';
import { 
  fetchSupportTickets, SupportTicket, updateSupportTicketStatus,
  fetchFaqs, Faq, createFaq, updateFaq, deleteFaq,
  fetchNotifications, Notification, createNotification, markNotificationRead
} from '../services/adminApi.ts';
import { 
  MessageCircle, LifeBuoy, HelpCircle, Bell, CheckCircle2, AlertTriangle, 
  Plus, Edit, Trash2, ArrowRight, X, Megaphone
} from 'lucide-react';

interface CustomerSupportProps {
  adminRole: string;
}

const CustomerSupport: React.FC<CustomerSupportProps> = ({ adminRole }) => {
  const isReadOnly = adminRole === 'Read-only Admin';
  const [activeTab, setActiveTab] = useState<'tickets' | 'chat' | 'faqs' | 'notifications'>('tickets');

  // Tickets State
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  
  // FAQs State
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [faqsLoading, setFaqsLoading] = useState(false);
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Partial<Faq> | null>(null);

  // Notifications State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifsLoading, setNotifsLoading] = useState(false);
  const [newNotif, setNewNotif] = useState<Partial<Notification>>({ type: 'INFO', target: 'ALL' });

  // UI State
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const clearMessages = () => { setError(''); setMessage(''); };

  // ─── TICKETS ─────────────────────────────────────────────────────────────
  const loadTickets = async () => {
    setTicketsLoading(true);
    try {
      const data = await fetchSupportTickets();
      setTickets(data.tickets);
    } catch (err: any) { setError(err.message || 'Failed to load tickets.'); }
    finally { setTicketsLoading(false); }
  };

  const handleTicketStatus = async (id: number | string, status: string) => {
    if (isReadOnly) return;
    try {
      await updateSupportTicketStatus(id, status);
      setMessage('Ticket status updated.');
      loadTickets();
    } catch (err: any) { setError(err.message || 'Failed to update ticket status.'); }
  };

  // ─── FAQS ────────────────────────────────────────────────────────────────
  const loadFaqs = async () => {
    setFaqsLoading(true);
    try {
      const data = await fetchFaqs();
      setFaqs(data);
    } catch (err: any) { setError(err.message || 'Failed to load FAQs.'); }
    finally { setFaqsLoading(false); }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    try {
      if (editingFaq?.id) {
        await updateFaq(editingFaq.id, editingFaq);
        setMessage('FAQ updated successfully.');
      } else {
        await createFaq(editingFaq as any);
        setMessage('FAQ created successfully.');
      }
      setShowFaqModal(false);
      loadFaqs();
    } catch (err: any) { setError(err.message || 'Failed to save FAQ.'); }
  };

  const handleDeleteFaq = async (id: number | string) => {
    if (isReadOnly || !window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await deleteFaq(id);
      setMessage('FAQ deleted.');
      loadFaqs();
    } catch (err: any) { setError(err.message || 'Failed to delete FAQ.'); }
  };

  // ─── NOTIFICATIONS ───────────────────────────────────────────────────────
  const loadNotifications = async () => {
    setNotifsLoading(true);
    try {
      const data = await fetchNotifications();
      setNotifications(data);
    } catch (err: any) { setError(err.message || 'Failed to load notifications.'); }
    finally { setNotifsLoading(false); }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    try {
      await createNotification(newNotif as any);
      setMessage('Notification broadcast sent.');
      setNewNotif({ type: 'INFO', target: 'ALL' });
      loadNotifications();
    } catch (err: any) { setError(err.message || 'Failed to send notification.'); }
  };

  const handleMarkRead = async (id: number | string) => {
    if (isReadOnly) return;
    try {
      await markNotificationRead(id);
      loadNotifications();
    } catch (err: any) { setError(err.message || 'Failed to mark read.'); }
  };

  // ─── EFFECTS ─────────────────────────────────────────────────────────────
  useEffect(() => {
    clearMessages();
    if (activeTab === 'tickets') loadTickets();
    if (activeTab === 'faqs') loadFaqs();
    if (activeTab === 'notifications') loadNotifications();
  }, [activeTab]);

  return (
    <div className="space-y-6">
      
      {/* HEADER & TABS */}
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <LifeBuoy className="text-indigo-500" /> Customer Support Hub
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage tickets, live chat, FAQs, and system notifications.</p>
        </div>
        
        <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-700 w-full md:w-auto overflow-x-auto">
          <button 
            onClick={() => setActiveTab('tickets')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'tickets' ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <LifeBuoy size={16} /> Tickets
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'chat' ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <MessageCircle size={16} /> Live Chat
          </button>
          <button 
            onClick={() => setActiveTab('faqs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'faqs' ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <HelpCircle size={16} /> FAQs
          </button>
          <button 
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'notifications' ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Bell size={16} /> Notifications
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}
      {message && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-start gap-3">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span className="text-sm">{message}</span>
        </div>
      )}

      {/* TABS CONTENT */}
      
      {/* 1. TICKETS TAB */}
      {activeTab === 'tickets' && (
        <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex justify-between items-center">
            <h3 className="font-semibold text-slate-200">General Support Tickets</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="p-4 font-semibold">Ticket</th>
                  <th className="p-4 font-semibold">User</th>
                  <th className="p-4 font-semibold">Subject / Message</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {ticketsLoading ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-500">Loading tickets...</td></tr>
                ) : tickets.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-500">No support tickets found.</td></tr>
                ) : (
                  tickets.map(t => (
                    <tr key={t.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4">
                        <span className="text-sm font-semibold text-slate-200">{t.ticket_no}</span>
                        <span className="block text-[10px] text-slate-500 mt-1">{new Date(t.created_at).toLocaleDateString()}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-sm font-medium text-slate-200">{t.user_name}</span>
                        <span className="block text-xs text-slate-500">{t.user_email}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-sm font-semibold text-slate-200 block truncate max-w-[200px]">{t.subject}</span>
                        <span className="text-xs text-slate-400 block truncate max-w-[250px]">{t.message}</span>
                      </td>
                      <td className="p-4 text-sm text-slate-300">{t.category}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                          t.status === 'OPEN' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          t.status === 'IN_PROGRESS' ? 'bg-sky-500/20 text-sky-400 border-sky-500/30' :
                          t.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                          'bg-slate-500/20 text-slate-400 border-slate-500/30'
                        }`}>
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {!isReadOnly && (
                           <select 
                             className="bg-slate-900 border border-slate-700 text-xs text-slate-300 rounded px-2 py-1 focus:outline-none"
                             value={t.status}
                             onChange={(e) => handleTicketStatus(t.id, e.target.value)}
                           >
                              <option value="OPEN">Open</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="RESOLVED">Resolved</option>
                              <option value="CLOSED">Closed</option>
                           </select>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. LIVE CHAT TAB (Placeholder) */}
      {activeTab === 'chat' && (
        <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl backdrop-blur-md h-[500px] flex flex-col items-center justify-center p-8 text-center space-y-4">
           <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-400 relative">
             <MessageCircle size={40} />
             <div className="absolute top-2 right-2 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#101726]"></div>
           </div>
           <div>
             <h2 className="text-xl font-bold text-slate-200">Live Chat Agent Interface</h2>
             <p className="text-slate-400 max-w-md mx-auto mt-2">The integrated real-time live chat widget for Customer Support is currently offline. Connect the WebSockets gateway to activate.</p>
           </div>
           <button className="px-6 py-2 bg-indigo-600/50 text-indigo-300 font-semibold rounded-xl border border-indigo-500/30 cursor-not-allowed">
             Gateway Offline
           </button>
        </div>
      )}

      {/* 3. FAQs TAB */}
      {activeTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-[#101726]/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md">
             <h3 className="font-semibold text-slate-200">Knowledge Base / FAQs</h3>
             {!isReadOnly && (
               <button 
                 onClick={() => { setEditingFaq({ question: '', answer: '', category: 'General', is_published: true, order: faqs.length + 1 }); setShowFaqModal(true); }}
                 className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
               >
                 <Plus size={16} /> Add FAQ
               </button>
             )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {faqsLoading ? (
               <div className="p-8 text-center text-slate-500 col-span-2">Loading FAQs...</div>
             ) : faqs.length === 0 ? (
               <div className="p-8 text-center text-slate-500 col-span-2">No FAQs available.</div>
             ) : (
               faqs.map(f => (
                 <div key={f.id} className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md relative group">
                    {!isReadOnly && (
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => { setEditingFaq(f); setShowFaqModal(true); }} className="text-slate-400 hover:text-sky-400"><Edit size={16}/></button>
                         <button onClick={() => handleDeleteFaq(f.id)} className="text-slate-400 hover:text-rose-400"><Trash2 size={16}/></button>
                      </div>
                    )}
                    <div className="flex gap-2 items-center mb-2">
                       <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded uppercase">{f.category}</span>
                       {!f.is_published && <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded uppercase">Draft</span>}
                    </div>
                    <h4 className="text-sm font-bold text-slate-200 pr-12">{f.question}</h4>
                    <p className="text-sm text-slate-400 mt-2 leading-relaxed">{f.answer}</p>
                 </div>
               ))
             )}
          </div>
        </div>
      )}

      {/* 4. NOTIFICATIONS TAB */}
      {activeTab === 'notifications' && (
        <div className="flex flex-col lg:flex-row gap-6">
           <div className="flex-1 bg-[#101726]/60 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden">
              <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex justify-between items-center">
                 <h3 className="font-semibold text-slate-200">System Notifications & Broadcasts</h3>
              </div>
              <div className="divide-y divide-slate-800/50 max-h-[600px] overflow-y-auto">
                 {notifsLoading ? (
                   <div className="p-8 text-center text-slate-500">Loading notifications...</div>
                 ) : notifications.length === 0 ? (
                   <div className="p-8 text-center text-slate-500">No notifications found.</div>
                 ) : (
                   notifications.map(n => (
                     <div key={n.id} className={`p-4 flex gap-4 transition-colors ${n.is_read ? 'bg-transparent' : 'bg-slate-800/20'}`}>
                        <div className={`mt-1 flex-shrink-0 ${n.type === 'SYSTEM' ? 'text-indigo-400' : n.type === 'WARNING' ? 'text-amber-400' : n.type === 'COMPLAINT' ? 'text-rose-400' : 'text-sky-400'}`}>
                           <Bell size={20} />
                        </div>
                        <div className="flex-1">
                           <div className="flex justify-between items-start">
                              <h4 className={`text-sm font-semibold ${n.is_read ? 'text-slate-300' : 'text-white'}`}>{n.title}</h4>
                              <span className="text-[10px] text-slate-500 whitespace-nowrap ml-2">{new Date(n.created_at).toLocaleString()}</span>
                           </div>
                           <p className={`text-sm mt-1 ${n.is_read ? 'text-slate-400' : 'text-slate-300'}`}>{n.message}</p>
                           <div className="mt-2 flex items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-500 uppercase px-2 py-0.5 rounded border border-slate-700 bg-slate-900/50">Target: {n.target}</span>
                              {!n.is_read && !isReadOnly && (
                                <button onClick={() => handleMarkRead(n.id)} className="text-xs text-sky-400 hover:text-sky-300 font-medium">Mark as read</button>
                              )}
                           </div>
                        </div>
                     </div>
                   ))
                 )}
              </div>
           </div>

           {!isReadOnly && (
             <div className="w-full lg:w-80 bg-[#101726]/60 border border-slate-800 rounded-2xl backdrop-blur-md p-5 h-fit sticky top-6">
                <div className="flex items-center gap-2 text-indigo-400 mb-4">
                   <Megaphone size={20} />
                   <h3 className="font-bold text-slate-200">Send Broadcast</h3>
                </div>
                <form onSubmit={handleSendNotification} className="space-y-4">
                   <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Target Audience</label>
                      <select 
                        required
                        value={newNotif.target}
                        onChange={(e) => setNewNotif({...newNotif, target: e.target.value})}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                         <option value="ALL">All Users & Admins</option>
                         <option value="PASSENGERS">All Passengers</option>
                         <option value="DRIVERS">All Drivers</option>
                         <option value="ADMIN">Admins Only</option>
                      </select>
                   </div>
                   <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Notification Type</label>
                      <select 
                        required
                        value={newNotif.type}
                        onChange={(e) => setNewNotif({...newNotif, type: e.target.value})}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                         <option value="INFO">Information</option>
                         <option value="WARNING">Warning</option>
                         <option value="SYSTEM">System Alert</option>
                      </select>
                   </div>
                   <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Title</label>
                      <input 
                        required
                        type="text"
                        value={newNotif.title || ''}
                        onChange={(e) => setNewNotif({...newNotif, title: e.target.value})}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                   </div>
                   <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Message</label>
                      <textarea 
                        required
                        rows={3}
                        value={newNotif.message || ''}
                        onChange={(e) => setNewNotif({...newNotif, message: e.target.value})}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                      />
                   </div>
                   <button 
                     type="submit"
                     className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
                   >
                     Send Broadcast <ArrowRight size={16} />
                   </button>
                </form>
             </div>
           )}
        </div>
      )}

      {/* FAQ MODAL */}
      {showFaqModal && editingFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#101726] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="font-bold text-slate-100">{editingFaq.id ? 'Edit FAQ' : 'Add New FAQ'}</h3>
              <button onClick={() => setShowFaqModal(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveFaq} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Question</label>
                <input required type="text" value={editingFaq.question} onChange={e => setEditingFaq({...editingFaq, question: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Answer</label>
                <textarea required rows={4} value={editingFaq.answer} onChange={e => setEditingFaq({...editingFaq, answer: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Category</label>
                    <select required value={editingFaq.category} onChange={e => setEditingFaq({...editingFaq, category: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500">
                       <option value="Getting Started">Getting Started</option>
                       <option value="Payments">Payments</option>
                       <option value="Pricing">Pricing</option>
                       <option value="Bookings">Bookings</option>
                       <option value="Safety">Safety</option>
                       <option value="Drivers">Drivers</option>
                       <option value="General">General</option>
                    </select>
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Order</label>
                    <input required type="number" min="1" value={editingFaq.order} onChange={e => setEditingFaq({...editingFaq, order: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-xl text-sm p-2 text-slate-200 focus:outline-none focus:border-indigo-500" />
                 </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                 <input type="checkbox" id="is_published" checked={editingFaq.is_published} onChange={e => setEditingFaq({...editingFaq, is_published: e.target.checked})} className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500" />
                 <label htmlFor="is_published" className="text-sm text-slate-300">Publish immediately</label>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                 <button type="button" onClick={() => setShowFaqModal(false)} className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white">Cancel</button>
                 <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl">Save FAQ</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomerSupport;
