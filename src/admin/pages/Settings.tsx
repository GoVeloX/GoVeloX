import React, { useState, useEffect } from 'react';
import { Shield, Key, FileText, UserPlus, Trash2, ShieldAlert, RefreshCw, KeyRound, CheckCircle } from 'lucide-react';
import { 
  setupMfa, 
  verifyMfa, 
  disableMfa, 
  fetchAuditLogs, 
  fetchLoginHistory, 
  fetchAdminAccounts, 
  createAdminAccount, 
  updateAdminAccountRole, 
  deleteAdminAccount,
  AdminUser,
  AuditLog,
  LoginHistory
} from '../services/adminApi.ts';

interface SettingsProps {
  adminUser: { email: string; role: string; id: string | number; mfa_enabled: boolean } | null;
  onMfaUpdated: (enabled: boolean) => void;
}

const SettingsPage: React.FC<SettingsProps> = ({ adminUser, onMfaUpdated }) => {
  const isSuperAdmin = adminUser?.role === 'Super Admin';
  
  // MFA States
  const [mfaQrUrl, setMfaQrUrl] = useState('');
  const [mfaSecret, setMfaSecret] = useState('');
  const [mfaOtp, setMfaOtp] = useState('');
  const [isSettingUpMfa, setIsSettingUpMfa] = useState(false);
  
  // Accounts Management States
  const [accounts, setAccounts] = useState<AdminUser[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    role: 'Administrator'
  });
  
  // Log Tables
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loginHistory, setLoginHistory] = useState<LoginHistory[]>([]);
  
  // UI states
  const [activeSettingsTab, setActiveSettingsTab] = useState<'mfa' | 'rbac' | 'audit' | 'loginHistory'>('mfa');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const clearMessages = () => {
    setError('');
    setMessage('');
  };

  useEffect(() => {
    if (activeSettingsTab === 'rbac' && isSuperAdmin) {
      loadAccounts();
    } else if (activeSettingsTab === 'audit' && isSuperAdmin) {
      loadAuditLogs();
    } else if (activeSettingsTab === 'loginHistory') {
      loadLoginHistory();
    }
  }, [activeSettingsTab]);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAdminAccounts();
      setAccounts(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve accounts.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAuditLogs = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAuditLogs();
      setAuditLogs(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve audit logs.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadLoginHistory = async () => {
    setIsLoading(true);
    try {
      const data = await fetchLoginHistory();
      setLoginHistory(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve login history.');
    } finally {
      setIsLoading(false);
    }
  };

  // MFA Flow Handlers
  const handleInitiateMfa = async () => {
    clearMessages();
    setIsLoading(true);
    try {
      const data = await setupMfa();
      setMfaQrUrl(data.qr_code_url);
      setMfaSecret(data.secret);
      setIsSettingUpMfa(true);
    } catch (err: any) {
      setError(err.message || 'Failed to initiate MFA setup.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAndEnableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);
    try {
      await verifyMfa(mfaOtp);
      setMessage('Multi-Factor Authentication is successfully activated for your account.');
      onMfaUpdated(true);
      setIsSettingUpMfa(false);
      setMfaOtp('');
    } catch (err: any) {
      setError(err.message || 'Invalid MFA OTP verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);
    try {
      await disableMfa(mfaOtp);
      setMessage('Multi-Factor Authentication disabled.');
      onMfaUpdated(false);
      setMfaOtp('');
    } catch (err: any) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  // RBAC Admin Creation
  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);
    try {
      await createAdminAccount(newAdmin);
      setMessage(`Successfully registered administrator: ${newAdmin.email}`);
      setShowAddForm(false);
      setNewAdmin({ first_name: '', last_name: '', email: '', password: '', role: 'Administrator' });
      loadAccounts();
    } catch (err: any) {
      setError(err.message || 'Failed to create administrator profile.');
    } finally {
      setIsLoading(false);
    }
  };

  // RBAC Role Update
  const handleRoleChange = async (id: number | string, newRole: string) => {
    clearMessages();
    try {
      await updateAdminAccountRole(id, newRole);
      setMessage('Role updated successfully.');
      loadAccounts();
    } catch (err: any) {
      setError(err.message || 'Failed to update user role.');
    }
  };

  // RBAC Delete Account
  const handleDeleteAccount = async (id: number | string) => {
    if (!confirm('Are you absolutely sure you want to delete this administrator account? This action is audited.')) return;
    clearMessages();
    try {
      await deleteAdminAccount(id);
      setMessage('Administrator account deleted successfully.');
      loadAccounts();
    } catch (err: any) {
      setError(err.message || 'Failed to delete account.');
    }
  };

  return (
    <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-md space-y-6">
      
      {/* Settings Navigation Tabs */}
      <div className="flex border-b border-slate-800 pb-px overflow-x-auto gap-4">
        <button
          onClick={() => { clearMessages(); setActiveSettingsTab('mfa'); }}
          className={`py-3 px-1 text-sm font-semibold border-b-2 transition-all shrink-0 cursor-pointer ${
            activeSettingsTab === 'mfa' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          🔑 Security & MFA
        </button>

        {isSuperAdmin && (
          <button
            onClick={() => { clearMessages(); setActiveSettingsTab('rbac'); }}
            className={`py-3 px-1 text-sm font-semibold border-b-2 transition-all shrink-0 cursor-pointer ${
              activeSettingsTab === 'rbac' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            👥 RBAC Accounts
          </button>
        )}

        {isSuperAdmin && (
          <button
            onClick={() => { clearMessages(); setActiveSettingsTab('audit'); }}
            className={`py-3 px-1 text-sm font-semibold border-b-2 transition-all shrink-0 cursor-pointer ${
              activeSettingsTab === 'audit' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📋 Security Audit Logs
          </button>
        )}

        <button
          onClick={() => { clearMessages(); setActiveSettingsTab('loginHistory'); }}
          className={`py-3 px-1 text-sm font-semibold border-b-2 transition-all shrink-0 cursor-pointer ${
            activeSettingsTab === 'loginHistory' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          🕒 Login History
        </button>
      </div>

      {/* Alert Notices */}
      {error && (
        <div className="p-4 bg-red-500/5 border border-red-500/25 text-red-400 text-xs rounded-xl flex items-center gap-2">
          <ShieldAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="p-4 bg-emerald-500/5 border border-emerald-500/25 text-emerald-400 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle size={16} />
          <span>{message}</span>
        </div>
      )}

      {/* Loading overlay indicator */}
      {isLoading && (
        <div className="text-xs text-sky-400 flex items-center gap-1.5 font-medium">
          <RefreshCw className="animate-spin" size={13} /> Synchronizing database state...
        </div>
      )}

      {/* TAB 1: MFA SETUP & STATUS */}
      {activeSettingsTab === 'mfa' && (
        <div className="space-y-6 max-w-xl">
          <div className="flex items-center gap-3">
            <Shield className="text-sky-400" size={24} />
            <div>
              <h3 className="text-lg font-bold text-slate-100">Multi-Factor Authentication (MFA)</h3>
              <p className="text-xs text-slate-400">Secure your console account using time-based one-time passwords (TOTP).</p>
            </div>
          </div>

          <div className="p-5 bg-slate-950/40 border border-slate-850 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status</span>
              {adminUser?.mfa_enabled ? (
                <span className="bg-emerald-950/40 text-emerald-400 border border-emerald-850/50 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full leading-normal">
                  🛡️ Active & Enforced
                </span>
              ) : (
                <span className="bg-amber-950/40 text-amber-400 border border-amber-850/50 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full leading-normal">
                  ⚠️ Deactivated
                </span>
              )}
            </div>

            {!adminUser?.mfa_enabled ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-normal">
                  MFA adds an extra layer of protection to your account. When enabled, you will be prompted for a 6-digit verification code from Google Authenticator, Authy, or Microsoft Authenticator in addition to your standard credentials.
                </p>
                
                {!isSettingUpMfa ? (
                  <button
                    onClick={handleInitiateMfa}
                    disabled={isLoading}
                    className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer shadow-lg shadow-sky-500/10 transition-colors"
                  >
                    Setup MFA Key
                  </button>
                ) : (
                  <div className="pt-4 border-t border-slate-900 space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-900/60 p-4 rounded-xl border border-slate-850">
                      <div className="bg-white p-2 rounded-lg shrink-0">
                        <img src={mfaQrUrl} alt="MFA QR Code" className="w-36 h-36" />
                      </div>
                      <div className="space-y-2 min-w-0">
                        <span className="text-xs text-slate-200 font-bold block">1. Scan QR Code</span>
                        <p className="text-[11px] text-slate-400 leading-normal">Scan the code in your authenticator app. If you cannot scan QR codes, copy the secret key below:</p>
                        <code className="text-xs bg-black/30 p-1.5 rounded block text-indigo-300 font-bold tracking-widest select-all uppercase">{mfaSecret}</code>
                      </div>
                    </div>

                    <form onSubmit={handleVerifyAndEnableMfa} className="space-y-3">
                      <label className="text-xs text-slate-400 font-bold block">2. Verify 6-digit Authenticator Code</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={mfaOtp}
                          onChange={(e) => setMfaOtp(e.target.value.replace(/\D/g, ''))}
                          placeholder="123456"
                          className="bg-[#090d16] border border-slate-800 rounded-xl py-2.5 px-4 text-sm font-mono tracking-widest text-slate-100 outline-none w-36 text-center"
                          required
                        />
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-5 rounded-xl cursor-pointer transition-colors"
                        >
                          Verify & Activate
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsSettingUpMfa(false); clearMessages(); }}
                          className="text-xs text-slate-400 hover:text-slate-300 underline font-medium px-2"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 pt-2 border-t border-slate-900/60">
                <span className="text-xs font-bold text-slate-300 block">Deactivate Multi-Factor Authentication</span>
                <p className="text-xs text-slate-400 leading-normal">
                  To disable MFA protection, you must input a valid 6-digit OTP code below to confirm authorization.
                </p>
                <form onSubmit={handleDisableMfa} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={mfaOtp}
                    onChange={(e) => setMfaOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="bg-[#090d16] border border-slate-800 rounded-xl py-2.5 px-4 text-sm font-mono tracking-widest text-slate-100 outline-none w-36 text-center"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold py-2.5 px-5 rounded-xl cursor-pointer transition-colors"
                  >
                    Deactivate MFA
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: RBAC ACCOUNTS (SUPER ADMIN ONLY) */}
      {activeSettingsTab === 'rbac' && isSuperAdmin && (
        <div className="space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Key className="text-sky-400" size={24} />
              <div>
                <h3 className="text-lg font-bold text-slate-100">Role-Based Access Control (RBAC)</h3>
                <p className="text-xs text-slate-400">Configure administrative access permissions and role groups.</p>
              </div>
            </div>
            
            <button
              onClick={() => { clearMessages(); setShowAddForm(!showAddForm); }}
              className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer shadow-lg shadow-sky-500/10 flex items-center gap-1.5 transition-colors"
            >
              <UserPlus size={14} /> Add Administrator
            </button>
          </div>

          {/* Add admin form */}
          {showAddForm && (
            <form onSubmit={handleAddAdminSubmit} className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
              <h4 className="text-xs font-bold text-sky-400 uppercase tracking-widest md:col-span-2 mb-1">New Profile Credentials</h4>
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">First Name</label>
                <input
                  type="text"
                  value={newAdmin.first_name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, first_name: e.target.value })}
                  placeholder="e.g. Kasun"
                  className="w-full bg-[#090d16] border border-slate-850 focus:border-sky-500 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Last Name</label>
                <input
                  type="text"
                  value={newAdmin.last_name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, last_name: e.target.value })}
                  placeholder="e.g. Perera"
                  className="w-full bg-[#090d16] border border-slate-850 focus:border-sky-500 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  placeholder="name@govelox.com"
                  className="w-full bg-[#090d16] border border-slate-850 focus:border-sky-500 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Temp Password</label>
                <input
                  type="password"
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-[#090d16] border border-slate-850 focus:border-sky-500 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Role Group</label>
                <select
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                  className="w-full bg-[#090d16] border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 outline-none"
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Customer Support">Customer Support</option>
                  <option value="Finance Manager">Finance Manager</option>
                  <option value="Read-only Admin">Read-only Admin</option>
                </select>
              </div>

              <div className="md:col-span-2 pt-2 flex gap-2 justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                >
                  Register Account
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Accounts list table */}
          <div className="overflow-x-auto bg-[#101726]/40 border border-slate-800/80 rounded-2xl">
            <table className="w-full border-collapse text-left text-xs text-slate-300">
              <thead className="bg-slate-900/60 text-slate-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4 border-b border-slate-850">User Profile</th>
                  <th className="p-4 border-b border-slate-850">Email</th>
                  <th className="p-4 border-b border-slate-850">MFA status</th>
                  <th className="p-4 border-b border-slate-850">Role Group</th>
                  <th className="p-4 border-b border-slate-850 text-center">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-900/10 transition-colors">
                    <td className="p-4 font-bold text-slate-200">{acc.first_name} {acc.last_name}</td>
                    <td className="p-4 font-mono">{acc.email}</td>
                    <td className="p-4">
                      {acc.mfa_enabled ? (
                        <span className="text-emerald-400 text-[10px] font-bold">🟢 ACTIVE</span>
                      ) : (
                        <span className="text-slate-500 text-[10px] font-bold">🔴 INACTIVE</span>
                      )}
                    </td>
                    <td className="p-4">
                      {/* Check so we cannot update our own role on settings page */}
                      {acc.email === adminUser?.email ? (
                        <span className="bg-slate-900 border border-slate-800 font-bold px-2.5 py-0.5 rounded text-slate-400 font-mono">
                          {acc.role} (Current)
                        </span>
                      ) : (
                        <select
                          value={acc.role}
                          onChange={(e) => handleRoleChange(acc.id, e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-xs text-slate-200 outline-none"
                        >
                          <option value="Super Admin">Super Admin</option>
                          <option value="Administrator">Administrator</option>
                          <option value="Customer Support">Customer Support</option>
                          <option value="Finance Manager">Finance Manager</option>
                          <option value="Read-only Admin">Read-only Admin</option>
                        </select>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDeleteAccount(acc.id)}
                        disabled={acc.email === adminUser?.email}
                        className="text-red-400 hover:text-red-300 disabled:text-slate-650 cursor-pointer disabled:cursor-not-allowed inline-flex items-center"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SYSTEM AUDIT LOGS (SUPER ADMIN ONLY) */}
      {activeSettingsTab === 'audit' && isSuperAdmin && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <FileText className="text-sky-400" size={24} />
            <div>
              <h3 className="text-lg font-bold text-slate-100">Security Audit Logs</h3>
              <p className="text-xs text-slate-400">System changes, access events, and actions are tracked chronologically.</p>
            </div>
          </div>

          <div className="overflow-x-auto bg-[#101726]/40 border border-slate-800/80 rounded-2xl max-h-96 overflow-y-auto">
            <table className="w-full border-collapse text-left text-[11px] text-slate-300">
              <thead className="bg-slate-900/60 text-slate-400 uppercase font-bold tracking-wider sticky top-0">
                <tr>
                  <th className="p-3 border-b border-slate-850">Timestamp</th>
                  <th className="p-3 border-b border-slate-850">Operator</th>
                  <th className="p-3 border-b border-slate-850">Action</th>
                  <th className="p-3 border-b border-slate-850">Details</th>
                  <th className="p-3 border-b border-slate-850">IP address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/10 transition-colors">
                    <td className="p-3 text-slate-400 truncate max-w-[150px]">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="p-3 font-bold text-slate-200">{log.admin_email || 'System'}</td>
                    <td className="p-3">
                      <span className="bg-sky-950 text-sky-400 border border-sky-900/40 px-2 py-0.5 rounded text-[9px] uppercase font-bold">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300 normal-case font-sans">{log.details}</td>
                    <td className="p-3 text-slate-400">{log.ip_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LOGIN HISTORY */}
      {activeSettingsTab === 'loginHistory' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <KeyRound className="text-sky-400" size={24} />
            <div>
              <h3 className="text-lg font-bold text-slate-100">Session Access History</h3>
              <p className="text-xs text-slate-400">Reviews authentication logs and attempts for this platform console.</p>
            </div>
          </div>

          <div className="overflow-x-auto bg-[#101726]/40 border border-slate-800/80 rounded-2xl max-h-96 overflow-y-auto">
            <table className="w-full border-collapse text-left text-[11px] text-slate-300">
              <thead className="bg-slate-900/60 text-slate-400 uppercase font-bold tracking-wider sticky top-0">
                <tr>
                  <th className="p-3 border-b border-slate-850">Attempt Time</th>
                  <th className="p-3 border-b border-slate-850">Attempt Email</th>
                  <th className="p-3 border-b border-slate-850">Status</th>
                  <th className="p-3 border-b border-slate-850">IP Address</th>
                  <th className="p-3 border-b border-slate-850">User Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 font-mono">
                {loginHistory.map((hist) => {
                  const isSuccess = hist.status === 'SUCCESS';
                  return (
                    <tr key={hist.id} className="hover:bg-slate-900/10 transition-colors">
                      <td className="p-3 text-slate-400">{new Date(hist.attempt_time).toLocaleString()}</td>
                      <td className="p-3 text-slate-200 font-bold">{hist.email}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${isSuccess ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' : 'bg-red-950 text-red-400 border border-red-900/40'}`}>
                          {hist.status}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400">{hist.ip_address}</td>
                      <td className="p-3 text-slate-500 font-sans truncate max-w-xs">{hist.user_agent}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default SettingsPage;
