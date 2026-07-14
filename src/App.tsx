import { useState, useEffect } from 'react';
import { LayoutDashboard, Shield, Users, Compass, ShieldAlert, UsersRound, LogOut, TrendingUp } from 'lucide-react';
import AdminLogin from './admin/pages/AdminLogin.tsx';
import Dashboard from './admin/pages/Dashboard.tsx';
import SettingsPage from './admin/pages/Settings.tsx';
import { refreshAccessToken } from './admin/services/adminApi.ts';

type PageTab = 'dashboard' | 'settings' | 'users' | 'drivers' | 'vehicles' | 'finance';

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

  // Render dummy table views for connected models to demonstrate access roles
  const renderGeneralTable = (title: string, headers: string[], rows: any[]) => {
    const isReadOnly = adminUser?.role === 'Read-only Admin';
    return (
      <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Users size={20} className="text-sky-400" /> {title} Management
          </h2>
          <div className="flex items-center gap-2">
            <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${isReadOnly ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' : 'bg-green-500/10 text-green-400 border border-green-500/25'}`}>
              {isReadOnly ? 'Read Only' : 'Write Access'}
            </span>
            {!isReadOnly && (
              <button 
                onClick={() => alert(`Creating new entry in ${title}...`)}
                className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all cursor-pointer shadow-lg shadow-sky-500/10"
              >
                Add {title.slice(0, -1)}
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-300">
            <thead className="bg-slate-900/60 text-slate-400 text-xs font-bold uppercase tracking-wider">
              <tr>
                {headers.map((h, i) => <th key={i} className="p-4 border-b border-slate-800">{h}</th>)}
                {!isReadOnly && <th className="p-4 border-b border-slate-800">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {rows.map((row, index) => (
                <tr key={index} className="hover:bg-slate-900/30 transition-colors">
                  {Object.values(row).map((val: any, cellIndex) => (
                    <td key={cellIndex} className="p-4">{val}</td>
                  ))}
                  {!isReadOnly && (
                    <td className="p-4 flex gap-2">
                      <button className="text-sky-400 hover:underline text-xs" onClick={() => alert('Editing item...')}>Edit</button>
                      <button className="text-red-400 hover:underline text-xs" onClick={() => alert('Deleting item...')}>Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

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
            <button
              onClick={() => setActiveTab('finance')}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'finance'
                  ? 'bg-gradient-to-r from-sky-500/10 to-indigo-500/5 border border-sky-500/20 text-sky-400'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <TrendingUp size={18} /> Finance / Revenue
            </button>
          )}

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

          {activeTab === 'users' && renderGeneralTable(
            'Passenger', 
            ['User ID', 'First Name', 'Last Name', 'Email', 'Active Rides', 'Ratings'],
            [
              { id: 'usr_101', fn: 'Kasun', ln: 'Perera', em: 'kasun@gmail.com', rides: 0, rat: '4.85 ★' },
              { id: 'usr_102', fn: 'Dilini', ln: 'Silva', em: 'dilini@gmail.com', rides: 1, rat: '4.90 ★' },
              { id: 'usr_103', fn: 'Nimal', ln: 'Fernando', em: 'nimal@gmail.com', rides: 0, rat: '4.70 ★' }
            ]
          )}

          {activeTab === 'drivers' && renderGeneralTable(
            'Driver', 
            ['Driver ID', 'Licence No', 'Driver Name', 'Online Status', 'Wallet Balance', 'Verification'],
            [
              { id: 'drv_401', lic: 'LK-B1028392', name: 'Amara Silva', online: '🟢 ONLINE', wallet: 'LKR 8,420.00', status: '✅ APPROVED' },
              { id: 'drv_402', lic: 'LK-B9302839', name: 'Sunil Cooray', online: '🔴 OFFLINE', wallet: 'LKR 12,300.00', status: '⏳ PENDING' },
              { id: 'drv_403', lic: 'LK-B2938491', name: 'Kanishka Silva', online: '🟢 ONLINE', wallet: 'LKR 1,500.00', status: '✅ APPROVED' }
            ]
          )}

          {activeTab === 'vehicles' && renderGeneralTable(
            'Vehicle', 
            ['Vehicle ID', 'Driver Owner', 'Licence Plate', 'Make & Model', 'Category', 'Vetting Status'],
            [
              { id: 'veh_901', owner: 'Amara Silva', plate: 'WP CAD-8921', mm: 'Toyota Axio (White)', cat: 'SEDAN', status: '✅ APPROVED' },
              { id: 'veh_902', owner: 'Sunil Cooray', plate: 'WP QB-2831', mm: 'Suzuki Alto (Red)', cat: 'MINI', status: '⏳ PENDING APPROVAL' },
              { id: 'veh_903', owner: 'Kanishka Silva', plate: 'WP KA-9382', mm: 'Bajaj RE (Blue)', cat: 'TUKTUK', status: '✅ APPROVED' }
            ]
          )}

          {activeTab === 'finance' && (
            <div className="bg-[#101726]/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-6">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <TrendingUp size={20} className="text-indigo-400" /> Revenue & Financial Ledger
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-850">
                  <span className="text-xs text-slate-500 font-medium">System Share Revenue</span>
                  <span className="block text-xl font-bold text-emerald-400 mt-1">LKR 975,400.00</span>
                </div>
                <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-850">
                  <span className="text-xs text-slate-500 font-medium">Pending Driver Payouts</span>
                  <span className="block text-xl font-bold text-amber-400 mt-1">LKR 142,300.00</span>
                </div>
                <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-850">
                  <span className="text-xs text-slate-500 font-medium">Completed Card Withdrawals</span>
                  <span className="block text-xl font-bold text-slate-300 mt-1">LKR 3,120,400.00</span>
                </div>
              </div>
              <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl flex items-center gap-3">
                <ShieldAlert size={18} className="text-sky-400 shrink-0" />
                <span className="text-xs text-slate-400 leading-normal">
                  All financials are audits log tracked automatically. Access to transfer gateways requires dual-approval by Super Admin.
                </span>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
