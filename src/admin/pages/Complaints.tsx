import React, { useState, useEffect } from 'react';
import { 
  fetchComplaints, 
  Complaint, 
  updateComplaintStatus, 
  assignComplaint, 
  addComplaintReply,
  closeComplaint
} from '../services/adminApi.ts';
import { 
  Search, AlertCircle, AlertTriangle, CheckCircle2, 
  MessageSquare, Send, X
} from 'lucide-react';

interface ComplaintsPageProps {
  adminRole: string;
}

const ComplaintsPage: React.FC<ComplaintsPageProps> = ({ adminRole }) => {
  const isReadOnly = adminRole === 'Read-only Admin';

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [total, setTotal] = useState(0);
  
  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Selected Complaint
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [replyText, setReplyText] = useState('');

  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const clearMessages = () => {
    setError('');
    setMessage('');
  };

  const loadComplaints = async () => {
    setIsLoading(true);
    clearMessages();
    try {
      const data = await fetchComplaints(search, status, priority, page, limit);
      setComplaints(data.complaints);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.message || 'Failed to load complaints.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [page, status, priority]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadComplaints();
  };

  const handleStatusUpdate = async (id: number | string, newStatus: string) => {
    if (isReadOnly) return;
    try {
      await updateComplaintStatus(id, newStatus);
      setMessage('Complaint status updated.');
      loadComplaints();
      if (selectedComplaint?.id === id) {
        setSelectedComplaint(prev => prev ? { ...prev, status: newStatus as any } : null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleAssign = async (id: number | string, adminName: string) => {
    if (isReadOnly) return;
    try {
      await assignComplaint(id, adminName);
      setMessage(`Complaint assigned to ${adminName}.`);
      loadComplaints();
      if (selectedComplaint?.id === id) {
        setSelectedComplaint(prev => prev ? { ...prev, assigned_to: adminName, status: 'ASSIGNED' } : null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to assign complaint.');
    }
  };

  const handleReply = async (id: number | string) => {
    if (isReadOnly || !replyText.trim()) return;
    try {
      const res = await addComplaintReply(id, replyText);
      setReplyText('');
      setMessage('Reply sent successfully.');
      loadComplaints();
      if (selectedComplaint?.id === id) {
         setSelectedComplaint(res.complaint);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send reply.');
    }
  };

  const handleCloseComplaint = async (id: number | string) => {
    if (isReadOnly) return;
    if (!window.confirm('Are you sure you want to close this complaint?')) return;
    try {
      await closeComplaint(id);
      setMessage('Complaint closed.');
      loadComplaints();
      if (selectedComplaint?.id === id) {
        setSelectedComplaint(prev => prev ? { ...prev, status: 'CLOSED' } : null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to close complaint.');
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'CRITICAL': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case 'HIGH': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'MEDIUM': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'LOW': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'OPEN': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'ASSIGNED': return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      case 'IN_PROGRESS': return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
      case 'RESOLVED': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'CLOSED': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER & CONTROLS */}
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <AlertCircle className="text-rose-500" /> Complaint Management
          </h1>
          <p className="text-slate-400 text-sm mt-1">Resolve passenger and driver disputes effectively.</p>
        </div>
        
        <form onSubmit={handleSearch} className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search ticket, name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 bg-slate-900/50 border border-slate-700 text-slate-200 text-sm rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 transition-all placeholder:text-slate-600"
            />
          </div>
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
            className="bg-slate-900/50 border border-slate-700 text-slate-300 text-sm rounded-xl px-4 py-2 focus:outline-none focus:border-sky-500/50"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
          <select 
            value={priority} 
            onChange={(e) => setPriority(e.target.value)}
            className="bg-slate-900/50 border border-slate-700 text-slate-300 text-sm rounded-xl px-4 py-2 focus:outline-none focus:border-sky-500/50"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <button type="submit" className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
            Filter
          </button>
        </form>
      </div>

      {/* MESSAGES */}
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

      {/* MAIN CONTENT GRID */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* COMPLAINTS LIST */}
        <div className="flex-1 bg-[#101726]/60 border border-slate-800 rounded-2xl backdrop-blur-md overflow-hidden flex flex-col h-[calc(100vh-280px)] min-h-[500px]">
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="p-4 font-semibold">Ticket</th>
                  <th className="p-4 font-semibold">Subject</th>
                  <th className="p-4 font-semibold">Reporter</th>
                  <th className="p-4 font-semibold">Priority</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">Loading complaints...</td>
                  </tr>
                ) : complaints.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 flex flex-col items-center">
                       <CheckCircle2 className="mb-2 text-slate-600" size={32} />
                       No complaints found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  complaints.map((c) => (
                    <tr 
                      key={c.id} 
                      className={`hover:bg-slate-800/30 transition-colors cursor-pointer ${selectedComplaint?.id === c.id ? 'bg-slate-800/50' : ''}`}
                      onClick={() => setSelectedComplaint(c)}
                    >
                      <td className="p-4">
                        <span className="text-sm font-semibold text-slate-200">{c.ticket_no}</span>
                        <span className="block text-[10px] text-slate-500 mt-1">{new Date(c.created_at).toLocaleDateString()}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-sm font-medium text-slate-200 block truncate max-w-[200px]">{c.subject}</span>
                        <span className="text-xs text-slate-500">{c.category}</span>
                      </td>
                      <td className="p-4 text-sm text-slate-300">
                        {c.user_name}
                      </td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded border ${getPriorityColor(c.priority)}`}>
                          {c.priority}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded border ${getStatusColor(c.status)}`}>
                          {c.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                         <button 
                            className="text-sky-400 hover:text-sky-300 text-sm font-medium"
                            onClick={(e) => { e.stopPropagation(); setSelectedComplaint(c); }}
                         >
                            View
                         </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-between items-center text-sm text-slate-400">
            <span>Showing {complaints.length} of {total} complaints</span>
            <div className="flex gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 bg-slate-800 rounded hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <button 
                disabled={complaints.length < limit}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 bg-slate-800 rounded hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* COMPLAINT DETAILS PANEL */}
        {selectedComplaint && (
          <div className="w-full lg:w-96 bg-[#101726]/60 border border-slate-800 rounded-2xl backdrop-blur-md flex flex-col h-[calc(100vh-280px)] min-h-[500px]">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 rounded-t-2xl">
              <h3 className="font-bold text-slate-100 flex items-center gap-2">
                <MessageSquare size={16} className="text-sky-400" /> Ticket {selectedComplaint.ticket_no}
              </h3>
              <button onClick={() => setSelectedComplaint(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
               {/* Meta Info */}
               <div className="space-y-3 bg-slate-900/40 p-4 rounded-xl border border-slate-800/60">
                 <div>
                    <span className="text-xs text-slate-500 uppercase font-semibold">Subject</span>
                    <p className="text-sm font-medium text-slate-200">{selectedComplaint.subject}</p>
                 </div>
                 <div className="flex justify-between">
                    <div>
                        <span className="text-xs text-slate-500 uppercase font-semibold">Category</span>
                        <p className="text-sm text-slate-300">{selectedComplaint.category}</p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 uppercase font-semibold">Reporter</span>
                        <p className="text-sm text-slate-300">{selectedComplaint.user_name}</p>
                    </div>
                 </div>
                 {selectedComplaint.driver_name && (
                   <div>
                       <span className="text-xs text-slate-500 uppercase font-semibold">Related Driver</span>
                       <p className="text-sm text-slate-300">{selectedComplaint.driver_name}</p>
                   </div>
                 )}
               </div>

               {/* Description */}
               <div>
                  <h4 className="text-xs text-slate-500 uppercase font-semibold mb-2">Description</h4>
                  <p className="text-sm text-slate-300 bg-slate-900/30 p-3 rounded-lg border border-slate-800 leading-relaxed">
                    {selectedComplaint.description}
                  </p>
               </div>

               {/* Actions */}
               {!isReadOnly && selectedComplaint.status !== 'CLOSED' && (
                 <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 space-y-3">
                    <h4 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Quick Actions</h4>
                    
                    <div className="flex flex-col gap-2">
                       {/* Assign */}
                       <div className="flex gap-2">
                          <select 
                            className="flex-1 bg-slate-900/50 border border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-200 focus:outline-none"
                            onChange={(e) => {
                               if(e.target.value) handleAssign(selectedComplaint.id, e.target.value);
                            }}
                            value={selectedComplaint.assigned_to || ''}
                          >
                             <option value="">Assign To...</option>
                             <option value="Mark Support">Mark Support</option>
                             <option value="Super Admin">Super Admin</option>
                          </select>
                       </div>
                       
                       {/* Change Status */}
                       <div className="flex gap-2">
                           <select 
                            className="flex-1 bg-slate-900/50 border border-slate-700 rounded-lg text-sm px-3 py-1.5 text-slate-200 focus:outline-none"
                            onChange={(e) => {
                               if(e.target.value) handleStatusUpdate(selectedComplaint.id, e.target.value);
                            }}
                            value={selectedComplaint.status}
                          >
                             <option value="OPEN">Open</option>
                             <option value="ASSIGNED">Assigned</option>
                             <option value="IN_PROGRESS">In Progress</option>
                             <option value="RESOLVED">Resolved</option>
                          </select>
                       </div>

                       {/* Close */}
                       <button 
                         onClick={() => handleCloseComplaint(selectedComplaint.id)}
                         className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-1.5 rounded-lg text-sm font-medium transition-colors border border-slate-700 hover:border-slate-600"
                       >
                         Close Complaint
                       </button>
                    </div>
                 </div>
               )}

               {/* Replies Thread */}
               <div>
                  <h4 className="text-xs text-slate-500 uppercase font-semibold mb-3 flex items-center gap-2">
                    <MessageSquare size={14} /> Resolution Thread
                  </h4>
                  
                  <div className="space-y-4">
                     {selectedComplaint.replies.length === 0 ? (
                       <p className="text-xs text-slate-500 italic">No replies yet.</p>
                     ) : (
                       selectedComplaint.replies.map(reply => (
                         <div key={reply.id} className="bg-slate-800/40 rounded-lg p-3 border border-slate-700/50">
                            <div className="flex justify-between items-center mb-1">
                               <span className="text-xs font-semibold text-sky-400">{reply.admin_name}</span>
                               <span className="text-[10px] text-slate-500">{new Date(reply.created_at).toLocaleString()}</span>
                            </div>
                            <p className="text-sm text-slate-300">{reply.message}</p>
                         </div>
                       ))
                     )}
                  </div>
               </div>
            </div>

            {/* Reply Input Box */}
            {!isReadOnly && selectedComplaint.status !== 'CLOSED' && (
              <div className="p-4 border-t border-slate-800 bg-slate-900/50 rounded-b-2xl">
                 <div className="relative">
                    <textarea 
                      placeholder="Type a reply to the user..." 
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl text-sm p-3 pr-12 text-slate-200 resize-none focus:outline-none focus:border-sky-500/50"
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                    <button 
                      onClick={() => handleReply(selectedComplaint.id)}
                      disabled={!replyText.trim()}
                      className="absolute bottom-3 right-3 p-2 bg-sky-600 text-white rounded-lg hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send size={14} />
                    </button>
                 </div>
              </div>
            )}
            
            {selectedComplaint.status === 'CLOSED' && (
              <div className="p-4 border-t border-slate-800 bg-slate-900/50 rounded-b-2xl text-center text-sm text-slate-500 flex items-center justify-center gap-2">
                 <CheckCircle2 size={16} /> This complaint is closed.
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};

export default ComplaintsPage;
