import React, { useState, useEffect } from 'react';
import { Users, Search, Filter, ShieldAlert, Edit, Trash2, ShieldCheck, X, RefreshCw, Star, Info } from 'lucide-react';
import { fetchPassengers, updatePassenger, suspendPassenger, deletePassenger, PassengerUser } from '../services/adminApi.ts';

interface UsersPageProps {
  adminRole: string;
}

const UsersPage: React.FC<UsersPageProps> = ({ adminRole }) => {
  const isReadOnly = adminRole === 'Read-only Admin';

  const [usersList, setUsersList] = useState<PassengerUser[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  
  // Query States
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  
  // Selected Profile Details Modal
  const [selectedUser, setSelectedUser] = useState<PassengerUser | null>(null);
  
  // Edit Profile States
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: ''
  });

  // UI status
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState('');

  const clearMessages = () => {
    setError('');
    setMessage('');
    setValidationError('');
  };

  const loadUsers = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchPassengers(search, status, page, limit);
      setUsersList(data.passengers);
      setTotal(data.total);
      setPages(data.pages || 1);
    } catch (err: any) {
      setError(err.message || 'Failed to sync passenger directories.');
    } finally {
      setIsLoading(false);
    }
  };

  // Reload when search, filters, or page offsets change
  useEffect(() => {
    loadUsers();
  }, [status, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // reset to first page on search
    loadUsers();
  };

  const handleEditClick = (user: PassengerUser) => {
    setEditForm({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone_number: user.phone_number
    });
    setValidationError('');
    setIsEditing(true);
  };

  const validateForm = (): boolean => {
    if (!editForm.first_name.trim() || !editForm.last_name.trim()) {
      setValidationError('First name and last name cannot be empty.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email)) {
      setValidationError('Please input a valid email address.');
      return false;
    }
    const phoneRegex = /^\+?[0-9]{9,15}$/;
    if (!phoneRegex.test(editForm.phone_number.replace(/\s+/g, ''))) {
      setValidationError('Phone number must contain between 9 and 15 digits (e.g. +94771234567).');
      return false;
    }
    return true;
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    
    if (!validateForm() || !selectedUser) return;
    setIsLoading(true);

    try {
      const updated = await updatePassenger(selectedUser.id, editForm);
      setMessage(`Successfully updated profile for passenger: ${updated.email}`);
      setSelectedUser(updated); // Update drawer details
      setIsEditing(false);
      loadUsers(); // Refresh list
    } catch (err: any) {
      setError(err.message || 'Failed to apply changes.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSuspend = async (user: PassengerUser) => {
    if (isReadOnly) return;
    clearMessages();
    setIsLoading(true);
    try {
      const updated = await suspendPassenger(user.id);
      setMessage(`User account ${updated.email} is set to ${updated.status}.`);
      if (selectedUser?.id === user.id) {
        setSelectedUser(updated);
      }
      loadUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to toggle account suspension state.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = async (user: PassengerUser) => {
    if (isReadOnly) return;
    if (!confirm(`Are you sure you want to soft-delete the passenger account: ${user.email}? This action is irreversible.`)) return;
    clearMessages();
    setIsLoading(true);
    try {
      await deletePassenger(user.id);
      setMessage(`Passenger account ${user.email} soft deleted.`);
      setSelectedUser(null);
      loadUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to delete passenger account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Header Toolbar */}
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 max-w-md">
          <div className="relative flex-1 flex items-center">
            <Search size={16} className="absolute left-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone number..."
              className="w-full bg-[#090d16] border border-slate-850 focus:border-sky-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 outline-none placeholder:text-slate-655"
            />
          </div>
          <button type="submit" className="bg-sky-500 hover:bg-sky-600 px-4 py-2 text-xs font-bold text-white rounded-xl transition-colors cursor-pointer">
            Search
          </button>
        </form>

        <div className="flex items-center gap-3 self-end md:self-auto">
          <Filter size={15} className="text-slate-400" />
          <span className="text-xs text-slate-400 font-medium">Filter Status:</span>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="bg-[#090d16] border border-slate-850 rounded-xl p-2.5 text-xs text-slate-300 outline-none"
          >
            <option value="ALL">All Passengers</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <button onClick={loadUsers} className="bg-slate-850 hover:bg-slate-800 p-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer">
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

      {/* Passengers list table */}
      <div className="overflow-x-auto bg-[#101726]/60 border border-slate-800/80 rounded-2xl backdrop-blur-md">
        <table className="w-full border-collapse text-left text-xs text-slate-300">
          <thead className="bg-slate-900/60 text-slate-400 uppercase font-bold tracking-wider">
            <tr>
              <th className="p-4 border-b border-slate-850">ID</th>
              <th className="p-4 border-b border-slate-850">Passenger Name</th>
              <th className="p-4 border-b border-slate-850">Email</th>
              <th className="p-4 border-b border-slate-850">Phone Number</th>
              <th className="p-4 border-b border-slate-850 text-center">Status</th>
              <th className="p-4 border-b border-slate-850">Rating</th>
              <th className="p-4 border-b border-slate-850 text-center">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {usersList.length > 0 ? (
              usersList.map((user) => {
                const isActive = user.status === 'ACTIVE';
                return (
                  <tr key={user.id} className="hover:bg-slate-900/15 transition-colors">
                    <td className="p-4 font-mono text-slate-500">{user.id}</td>
                    <td className="p-4 font-bold text-slate-200">{user.first_name} {user.last_name}</td>
                    <td className="p-4 font-mono">{user.email}</td>
                    <td className="p-4">{user.phone_number}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase leading-normal tracking-wide ${
                        isActive ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' : 'bg-amber-950 text-amber-400 border border-amber-900/40'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-amber-400 font-bold font-mono">
                        <Star size={13} fill="currentColor" /> {parseFloat(String(user.rating)).toFixed(2)}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => { clearMessages(); setSelectedUser(user); }}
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
                <td colSpan={7} className="p-8 text-center text-slate-500">No passenger records match filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      <div className="flex justify-between items-center text-xs text-slate-400 bg-slate-900/20 px-4 py-3 rounded-xl border border-slate-850/60">
        <span>Showing {usersList.length} of {total} entries</span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            Prev
          </button>
          <div className="flex items-center px-2 font-bold font-mono text-slate-200">
            {page} / {pages}
          </div>
          <button
            onClick={() => setPage(p => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>

      {/* USER DETAILS MODAL / DRAWER */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#101726] border border-slate-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl animate-scale-up">
            
            {/* Header */}
            <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-850 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-200 text-sm uppercase tracking-wider flex items-center gap-1.5">
                <Users size={16} className="text-sky-400" /> Passenger Details
              </h3>
              <button onClick={() => { setSelectedUser(null); setIsEditing(false); }} className="text-slate-400 hover:text-slate-200">
                <X size={18} />
              </button>
            </div>

            {/* Profile Content */}
            <div className="p-6 space-y-6">
              
              {!isEditing ? (
                <>
                  <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Full Name</span>
                      <span className="block text-sm font-bold text-slate-200">{selectedUser.first_name} {selectedUser.last_name}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Passenger ID</span>
                      <span className="block text-xs font-mono text-slate-400">{selectedUser.id}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Email Address</span>
                      <span className="block text-sm text-slate-300 font-mono truncate">{selectedUser.email}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Phone Number</span>
                      <span className="block text-sm text-slate-300">{selectedUser.phone_number}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Platform Rating</span>
                      <div className="flex items-center gap-1 text-sm text-amber-400 font-bold">
                        <Star size={14} fill="currentColor" /> {parseFloat(String(selectedUser.rating)).toFixed(2)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Registered At</span>
                      <span className="block text-xs text-slate-400">{new Date(selectedUser.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions Section */}
                  <div className="pt-4 border-t border-slate-850 flex justify-between items-center flex-wrap gap-2">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleSuspend(selectedUser)}
                        disabled={isReadOnly || isLoading}
                        className={`text-xs font-bold py-2 px-4 rounded-xl cursor-pointer border transition-colors ${
                          selectedUser.status === 'ACTIVE'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                        } disabled:opacity-30 disabled:cursor-not-allowed`}
                      >
                        {selectedUser.status === 'ACTIVE' ? 'Suspend Account' : 'Activate Account'}
                      </button>

                      <button
                        onClick={() => handleEditClick(selectedUser)}
                        disabled={isReadOnly}
                        className="bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold py-2 px-4 rounded-xl border border-slate-700 cursor-pointer flex items-center gap-1 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Edit size={12} /> Edit Details
                      </button>
                    </div>

                    <button
                      onClick={() => handleDeleteClick(selectedUser)}
                      disabled={isReadOnly || isLoading}
                      className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </>
              ) : (
                /* EDIT FORM DETAILS */
                <form onSubmit={handleEditSubmit} className="space-y-4">
                  {validationError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] rounded-lg">
                      {validationError}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">First Name</label>
                      <input
                        type="text"
                        value={editForm.first_name}
                        onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
                        className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Last Name</label>
                      <input
                        type="text"
                        value={editForm.last_name}
                        onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
                        className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500 rounded-xl py-2.5 px-3.5 text-xs text-slate-200 outline-none font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Phone Number</label>
                    <input
                      type="text"
                      value={editForm.phone_number}
                      onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                      className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500 rounded-xl py-2.5 px-3.5 text-xs text-slate-200 outline-none"
                      required
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-850 flex justify-end gap-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer border border-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UsersPage;
