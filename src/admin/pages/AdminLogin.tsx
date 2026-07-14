import React, { useState } from 'react';
import { Mail, Lock, ShieldAlert, KeyRound, ArrowRight, RefreshCw, Key, ShieldCheck } from 'lucide-react';
import { loginAdmin, forgotPassword, resetPassword } from '../services/adminApi.ts';

interface AdminLoginProps {
  onLoginSuccess: (user: { email: string; role: string; id: string | number; mfa_enabled: boolean; first_name: string; last_name: string }, token: string, refreshToken: string) => void;
}


type ViewState = 'login' | 'mfa' | 'forgot' | 'reset';

const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [viewState, setViewState] = useState<ViewState>('login');
  
  // Credentials Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // MFA Form States
  const [otpCode, setOtpCode] = useState('');
  
  // Forgot Password Form States
  const [forgotEmail, setForgotEmail] = useState('');
  const [recoveryToken, setRecoveryToken] = useState(''); // Dev helper to show generated token
  
  // Reset Password Form States
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // UI States
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const clearMessages = () => {
    setError('');
    setMessage('');
    setRecoveryToken('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    try {
      const data = await loginAdmin(email, password, viewState === 'mfa' ? otpCode : undefined);

      if (data.mfa_required) {
        setViewState('mfa');
        setMessage('Multi-Factor Authentication required. Please check your authenticator app.');
      } else if (data.access_token && data.refresh_token && data.user) {
        onLoginSuccess(
          { 
            email: data.user.email, 
            role: data.user.role, 
            id: data.user.id, 
            mfa_enabled: data.user.mfa_enabled,
            first_name: data.user.first_name,
            last_name: data.user.last_name
          }, 
          data.access_token, 
          data.refresh_token
        );
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    try {
      const data = await forgotPassword(forgotEmail);
      setMessage(data.message);
      if (data.dev_token) {
        setRecoveryToken(data.dev_token);
        setResetToken(data.dev_token); // Pre-fill token to make testing super smooth
      }
      setViewState('reset');
    } catch (err: any) {
      setError(err.message || 'Error executing forgot password request.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    try {
      const data = await resetPassword(resetToken, newPassword);
      setMessage(data.message + ' Please sign in with your new password.');
      setViewState('login');
      // Reset form fields
      setPassword('');
      setResetToken('');
      setNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Error resetting password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#070a13] p-4 text-slate-100 overflow-hidden font-sans">
      {/* Background Radial Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(56,189,248,0.08)_0%,rgba(79,70,229,0.05)_50%,rgba(0,0,0,0)_100%)] pointer-events-none" />
      
      {/* Absolute Decorative Glow Circles */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

      {/* Main Glass Login Card */}
      <div className="relative z-10 w-full max-w-md p-8 md:p-10 rounded-2xl glass-premium border border-slate-800">
        
        {/* Header Logo section */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-600 flex items-center justify-center text-3xl font-extrabold text-white shadow-[0_0_25px_rgba(56,189,248,0.25)] mb-4 select-none">
            V
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100">
            GoVeloX Console
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1.5">
            {viewState === 'login' && 'Administrative Secure Access'}
            {viewState === 'mfa' && 'Multi-Factor Verification'}
            {viewState === 'forgot' && 'Account Recovery Utility'}
            {viewState === 'reset' && 'Establish New Security Password'}
          </p>
        </div>

        {/* Messaging Area */}
        {error && (
          <div className="flex items-center gap-3 p-3.5 mb-6 text-sm text-red-400 bg-red-500/5 border border-red-500/25 rounded-xl">
            <ShieldAlert size={18} className="shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="flex items-center gap-3 p-3.5 mb-6 text-sm text-sky-400 bg-sky-500/5 border border-sky-500/25 rounded-xl">
            <ShieldCheck size={18} className="shrink-0 text-sky-400" />
            <span>{message}</span>
          </div>
        )}

        {recoveryToken && (
          <div className="p-3.5 mb-6 text-xs text-indigo-300 bg-indigo-500/10 border border-indigo-500/35 rounded-xl break-all">
            <p className="font-semibold mb-1 text-indigo-200">🔧 Dev Recovery Token generated:</p>
            <code className="select-all font-mono font-bold bg-black/30 p-1 rounded block mt-1">{recoveryToken}</code>
          </div>
        )}

        {/* View State Rendering */}
        {viewState === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Administrative Email
              </label>
              <div className="relative flex items-center">
                <Mail size={18} className="absolute left-4 text-slate-500" />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500/70 focus:ring-1 focus:ring-sky-500/30 rounded-xl py-3.5 pl-12 pr-4 text-sm text-slate-200 outline-none transition-all placeholder:text-slate-600"
                  placeholder="admin@govelox.com"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Security Password
                </label>
                <button
                  type="button"
                  onClick={() => { clearMessages(); setViewState('forgot'); }}
                  className="text-xs text-sky-400 hover:text-sky-300 transition-colors"
                  disabled={isLoading}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative flex items-center">
                <Lock size={18} className="absolute left-4 text-slate-500" />
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500/70 focus:ring-1 focus:ring-sky-500/30 rounded-xl py-3.5 pl-12 pr-4 text-sm text-slate-200 outline-none transition-all placeholder:text-slate-600"
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-gradient-to-r from-sky-500 to-indigo-600 text-white cursor-pointer hover:shadow-[0_4px_20px_rgba(79,70,229,0.3)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <RefreshCw className="animate-spin" size={16} />
              ) : (
                <>Sign In to Console <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>

            {/* Quick Testing Info Banner */}
            <div className="p-3 text-xs bg-slate-900/60 rounded-xl border border-slate-800 text-slate-400">
              <span className="font-semibold text-slate-300 block mb-0.5">💡 Demo Accounts:</span>
              <ul className="list-disc pl-4 space-y-0.5 font-mono text-[10px]">
                <li>Super Admin: <span className="text-slate-300">admin@govelox.com</span> (pass: <span className="text-slate-300">admin123</span>)</li>
                <li>Finance Mgr: <span className="text-slate-300">finance@govelox.com</span> (pass: <span className="text-slate-300">finance123</span>)</li>
              </ul>
            </div>
          </form>
        )}

        {viewState === 'mfa' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="otpCode" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                6-Digit Authenticator OTP
              </label>
              <div className="relative flex items-center">
                <KeyRound size={18} className="absolute left-4 text-slate-500" />
                <input
                  type="text"
                  id="otpCode"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500/70 focus:ring-1 focus:ring-sky-500/30 rounded-xl py-3.5 pl-12 pr-4 text-center text-lg font-mono tracking-widest text-slate-200 outline-none transition-all placeholder:text-slate-700"
                  placeholder="123456"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-gradient-to-r from-sky-500 to-indigo-600 text-white cursor-pointer hover:shadow-[0_4px_20px_rgba(79,70,229,0.3)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <RefreshCw className="animate-spin" size={16} />
              ) : (
                <>Verify & Authorize Session <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>

            <button
              type="button"
              onClick={() => { clearMessages(); setViewState('login'); }}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-300 underline font-medium mt-2"
              disabled={isLoading}
            >
              Back to Credentials Login
            </button>
          </form>
        )}

        {viewState === 'forgot' && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="forgotEmail" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Account Email Address
              </label>
              <div className="relative flex items-center">
                <Mail size={18} className="absolute left-4 text-slate-500" />
                <input
                  type="email"
                  id="forgotEmail"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500/70 focus:ring-1 focus:ring-sky-500/30 rounded-xl py-3.5 pl-12 pr-4 text-sm text-slate-200 outline-none transition-all placeholder:text-slate-600"
                  placeholder="admin@govelox.com"
                  required
                  disabled={isLoading}
                />
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                Submit your registered email. In dev mode, the generated recovery reset token will be outputted on the console and right here in this card.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-gradient-to-r from-sky-500 to-indigo-600 text-white cursor-pointer hover:shadow-[0_4px_20px_rgba(79,70,229,0.3)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="animate-spin" size={16} />
              ) : (
                <>Generate Recovery Token <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>

            <button
              type="button"
              onClick={() => { clearMessages(); setViewState('login'); }}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-300 underline font-medium mt-2"
              disabled={isLoading}
            >
              Cancel and Return
            </button>
          </form>
        )}

        {viewState === 'reset' && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="resetToken" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Reset Secret Token
              </label>
              <div className="relative flex items-center">
                <Key size={18} className="absolute left-4 text-slate-500" />
                <input
                  type="text"
                  id="resetToken"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500/70 focus:ring-1 focus:ring-sky-500/30 rounded-xl py-3.5 pl-12 pr-4 text-xs text-indigo-300 outline-none transition-all placeholder:text-slate-650"
                  placeholder="Recovery token string"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="newPassword" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                New Security Password
              </label>
              <div className="relative flex items-center">
                <Lock size={18} className="absolute left-4 text-slate-500" />
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-sky-500/70 focus:ring-1 focus:ring-sky-500/30 rounded-xl py-3.5 pl-12 pr-4 text-sm text-slate-200 outline-none transition-all placeholder:text-slate-600"
                  placeholder="Minimum 8 characters"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-gradient-to-r from-sky-500 to-indigo-600 text-white cursor-pointer hover:shadow-[0_4px_20px_rgba(79,70,229,0.3)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isLoading ? (
                <RefreshCw className="animate-spin" size={16} />
              ) : (
                <>Change Password & Login <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>

            <button
              type="button"
              onClick={() => { clearMessages(); setViewState('login'); }}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-300 underline font-medium mt-2"
              disabled={isLoading}
            >
              Return to Login Screen
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminLogin;