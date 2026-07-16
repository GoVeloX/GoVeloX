import { useState, useEffect } from 'react';
import { LayoutDashboard, Shield, Users, Compass, UsersRound, LogOut, TrendingUp, AlertCircle, LifeBuoy, Tag, Megaphone, BarChart2, FileText } from 'lucide-react';
import AdminLogin from './admin/pages/AdminLogin.tsx';
import Dashboard from './admin/pages/Dashboard.tsx';
import SettingsPage from './admin/pages/Settings.tsx';
import UsersPage from './admin/pages/Users.tsx';
import DriversPage from './admin/pages/Drivers.tsx';
import VehiclesPage from './admin/pages/Vehicles.tsx';
import ComplaintsPage from './admin/pages/Complaints.tsx';
import CustomerSupportPage from './admin/pages/CustomerSupport.tsx';
import CouponsPage from './admin/pages/Coupons.tsx';
import PromotionsPage from './admin/pages/Promotions.tsx';
import FinancePage from './admin/pages/Finance.tsx';
import AnalyticsPage from './admin/pages/Analytics.tsx';
import ReportsPage from './admin/pages/Reports.tsx';

import { refreshAccessToken } from './admin/services/adminApi.ts';

type PageTab = 'dashboard' | 'settings' | 'users' | 'drivers' | 'vehicles' | 'finance' | 'complaints' | 'support' | 'coupons' | 'promotions' | 'analytics' | 'reports';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<{ email: string; role: string; id: string | number; mfa_enabled: boolean; first_name: string; last_name: string } | null>(null);

  const [activeTab, setActiveTab] = useState<PageTab>('dashboard');

  // Load session from localStorage on initialization
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const userStr = localStorage.getItem('admin_user');
    if (token && userStr) {
      try {
        setAdminUser(JSON.parse(userStr));
        setIsAuthenticated(true);
      } catch (e) {
        clearAuthSession();
      }
    }
  }, []);

  // Background token refresh scheduler
  useEffect(() => {
    if (!isAuthenticated) return;

    // Refresh token every 12 minutes (since access tokens expire in 15 minutes)
    const interval = setInterval(async () => {
      const refreshToken = localStorage.getItem('admin_refresh_token');
      if (!refreshToken) return;

      try {
        const data = await refreshAccessToken(refreshToken);
        localStorage.setItem('admin_token', data.access_token);
        console.log('SESSION: Access token silently rotated.');
      } catch (err) {
        console.warn('SESSION: Failed to refresh token. Logged out.');
        clearAuthSession();
      }
    }, 12 * 60 * 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const clearAuthSession = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_refresh_token');
    localStorage.removeItem('admin_user');
    setAdminUser(null);
    setIsAuthenticated(false);
    setActiveTab('dashboard');
  };

  const handleLoginSuccess = (user: { email: string; role: string; id: string | number; mfa_enabled: boolean; first_name: string; last_name: string }, token: string, refreshToken: string) => {
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_refresh_token', refreshToken);
    localStorage.setItem('admin_user', JSON.stringify(user));
    setAdminUser(user);
    setIsAuthenticated(true);
  };


  const handleLogout = () => {
    clearAuthSession();
  };

  // RBAC Helper: Check if active user role can view a specific tab
  const canAccessTab = (tab: PageTab): boolean => {
    if (!adminUser) return false;
    const role = adminUser.role;

    switch (tab) {
      case 'dashboard':
      case 'users':
      case 'drivers':
      case 'vehicles':
        return true; // Accessible by all admins
      case 'settings':
        return role === 'Super Admin'; // Settings panel handles critical logs / admin configs
      case 'finance':
        return ['Super Admin', 'Administrator', 'Finance Manager'].includes(role);
      case 'analytics':
        return ['Super Admin', 'Administrator', 'Finance Manager'].includes(role);
      case 'reports':
        return ['Super Admin', 'Administrator', 'Finance Manager'].includes(role);
      case 'complaints':
      case 'support':
        return ['Super Admin', 'Administrator', 'Customer Support', 'Read-only Admin'].includes(role);
      case 'coupons':
      case 'promotions':
        return ['Super Admin', 'Administrator', 'Read-only Admin'].includes(role);
      default:
        return false;
    }
  };

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  // Handle access guards for active tab
  if (!canAccessTab(activeTab)) {
    setActiveTab('dashboard');
  }

  /* renderGeneralTable removed in favor of dedicated pages */

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-[#090d16] border-r border-slate-800/80 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-850 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-sky-400 to-indigo-600 flex items-center justify-center font-extrabold text-white shadow-lg">
            V
          </div>
          <div>
            <span className="font-extrabold text-slate-100 block leading-tight">GoVeloX</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Admin Panel</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-sky-500/10 to-indigo-500/5 border border-sky-500/20 text-sky-400'
                : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
            }`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>

          {canAccessTab('users') && (
            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-gradient-to-r from-sky-500/10 to-indigo-500/5 border border-sky-500/20 text-sky-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Users size={18} /> Passengers
            </button>
          )}

          {canAccessTab('drivers') && (
            <button
              onClick={() => setActiveTab('drivers')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'drivers'
                  ? 'bg-gradient-to-r from-sky-500/10 to-indigo-500/5 border border-sky-500/20 text-sky-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <UsersRound size={18} /> Drivers
            </button>
          )}

          {canAccessTab('vehicles') && (
            <button
              onClick={() => setActiveTab('vehicles')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'vehicles'
                  ? 'bg-gradient-to-r from-sky-500/10 to-indigo-500/5 border border-sky-500/20 text-sky-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Compass size={18} /> Vehicles
            </button>
          )}

          {canAccessTab('finance') && (
            <>
              <div className="pt-2 pb-1">
                <div className="h-px bg-slate-800/80 mb-2"></div>
                <span className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Finance & Analytics</span>
              </div>
              <button
                onClick={() => setActiveTab('finance')}
                className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'finance'
                    ? 'bg-gradient-to-r from-emerald-500/10 to-sky-500/5 border border-emerald-500/20 text-emerald-400'
                    : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
                }`}
              >
                <TrendingUp size={18} /> Finance / Revenue
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'analytics'
                    ? 'bg-gradient-to-r from-sky-500/10 to-indigo-500/5 border border-sky-500/20 text-sky-400'
                    : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
                }`}
              >
                <BarChart2 size={18} /> Analytics
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === 'reports'
                    ? 'bg-gradient-to-r from-purple-500/10 to-indigo-500/5 border border-purple-500/20 text-purple-400'
                    : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
                }`}
              >
                <FileText size={18} /> Reports
              </button>
            </>
          )}

          <div className="pt-2 pb-1">
             <div className="h-px bg-slate-800/80 mb-2"></div>
             <span className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Growth & Support</span>
          </div>

          {canAccessTab('complaints') && (
            <button
              onClick={() => setActiveTab('complaints')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'complaints'
                  ? 'bg-gradient-to-r from-rose-500/10 to-pink-500/5 border border-rose-500/20 text-rose-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <AlertCircle size={18} /> Complaints
            </button>
          )}

          {canAccessTab('support') && (
            <button
              onClick={() => setActiveTab('support')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'support'
                  ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/5 border border-indigo-500/20 text-indigo-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <LifeBuoy size={18} /> Support Hub
            </button>
          )}

          {canAccessTab('coupons') && (
            <button
              onClick={() => setActiveTab('coupons')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'coupons'
                  ? 'bg-gradient-to-r from-purple-500/10 to-pink-500/5 border border-purple-500/20 text-purple-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Tag size={18} /> Coupons
            </button>
          )}

          {canAccessTab('promotions') && (
            <button
              onClick={() => setActiveTab('promotions')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'promotions'
                  ? 'bg-gradient-to-r from-pink-500/10 to-rose-500/5 border border-pink-500/20 text-pink-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Megaphone size={18} /> Promotions
            </button>
          )}

          <div className="pt-2 pb-1">
             <div className="h-px bg-slate-800/80 mb-2"></div>
             <span className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">System</span>
          </div>

          {canAccessTab('settings') && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-gradient-to-r from-sky-500/10 to-indigo-500/5 border border-sky-500/20 text-sky-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Shield size={18} /> System Settings (RBAC)
            </button>
          )}
        </nav>

        {/* LOGGED IN USER WIDGET */}
        <div className="p-4 border-t border-slate-850 bg-slate-950/40">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-sky-400 border border-slate-700">
              {adminUser?.first_name ? adminUser.first_name[0] : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-200 block truncate">{adminUser?.first_name} {adminUser?.last_name}</span>
              <span className="text-[10px] text-slate-500 block truncate">{adminUser?.email}</span>
            </div>
          </div>
          <div className="flex gap-2 justify-between items-center">
            <span className="text-[9px] bg-sky-950 text-sky-400 border border-sky-900 font-bold px-2 py-0.5 rounded-full uppercase leading-normal">
              {adminUser?.role}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <LogOut size={13} /> Exit
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN VIEW AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* HEADER BAR */}
        <header className="h-16 border-b border-slate-850 px-6 flex items-center justify-between bg-[#090d16]/30 backdrop-blur-md">
          <div className="flex items-center gap-2 text-sm text-slate-400 font-medium">
            <span className="capitalize">{activeTab}</span>
            <span>/</span>
            <span className="text-slate-200">Overview</span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-950/20 border border-emerald-800/20 text-emerald-400 px-3 py-1.5 rounded-xl font-medium">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Security Channel Active</span>
            </div>
            
            {adminUser?.mfa_enabled ? (
              <span className="bg-sky-950/50 text-sky-400 border border-sky-850 px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider flex items-center gap-1.5">
                🔒 MFA Secured
              </span>
            ) : (
              <span className="bg-amber-950/50 text-amber-400 border border-amber-850 px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider flex items-center gap-1.5">
                ⚠️ MFA Disabled
              </span>
            )}
          </div>
        </header>

        {/* CONTAINER PAGE CONTENT */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6">
          {activeTab === 'dashboard' && (
            <Dashboard adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'settings' && (
            <SettingsPage 
              adminUser={adminUser}
              onMfaUpdated={(mfaEnabled) => {
                if (adminUser) {
                  const updatedUser = { ...adminUser, mfa_enabled: mfaEnabled };
                  setAdminUser(updatedUser);
                  localStorage.setItem('admin_user', JSON.stringify(updatedUser));
                }
              }}
            />
          )}

          {activeTab === 'users' && (
            <UsersPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'drivers' && (
            <DriversPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'vehicles' && (
            <VehiclesPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'finance' && (
            <FinancePage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'reports' && (
            <ReportsPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'complaints' && (
            <ComplaintsPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'support' && (
            <CustomerSupportPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'coupons' && (
            <CouponsPage adminRole={adminUser?.role || ''} />
          )}

          {activeTab === 'promotions' && (
            <PromotionsPage adminRole={adminUser?.role || ''} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
