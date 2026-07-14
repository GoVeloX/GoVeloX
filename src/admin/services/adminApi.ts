export interface AdminUser {
  id: number | string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  mfa_enabled: boolean;
}

export interface LoginResponse {
  mfa_required?: boolean;
  access_token?: string;
  refresh_token?: string;
  user?: AdminUser;
  message?: string;
}

export interface MfaSetupResponse {
  secret: string;
  otpauth_url: string;
  qr_code_url: string;
}

export interface DashboardStats {
  total_users: number;
  total_drivers: number;
  total_vehicles: number;
  todays_rides: number;
  revenue_summary: {
    today: number;
    weekly: number;
    monthly: number;
    currency: string;
  };
  active_drivers: number;
  pending_vehicle_approvals: number;
  recent_activities: Array<{ id: number; type: string; text: string; time: string }>;
}

export interface AuditLog {
  id: number | string;
  admin_id: number | string;
  admin_email: string;
  action: string;
  details: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

export interface LoginHistory {
  id: number | string;
  email: string;
  ip_address: string;
  user_agent: string;
  status: string;
  attempt_time: string;
}

const API_BASE = '/api/admin';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('admin_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
}

// Helper to handle response checks
async function handleResponse(response: Response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Server request failed.');
  }
  return data;
}

export async function loginAdmin(email: string, password: string, otpCode?: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, otp_code: otpCode }),
  });
  return handleResponse(response);
}

export async function forgotPassword(email: string): Promise<{ message: string; dev_token?: string }> {
  const response = await fetch(`${API_BASE}/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return handleResponse(response);
}

export async function resetPassword(token: string, new_password: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, new_password }),
  });
  return handleResponse(response);
}

export async function logoutAdmin(refreshToken?: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  return handleResponse(response);
}

export async function refreshAccessToken(refreshToken: string): Promise<{ access_token: string }> {
  const response = await fetch(`${API_BASE}/token/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  return handleResponse(response);
}

export async function fetchAdminProfile(): Promise<AdminUser> {
  const response = await fetch(`${API_BASE}/me`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE}/dashboard/stats`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const response = await fetch(`${API_BASE}/audit-logs`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function fetchLoginHistory(): Promise<LoginHistory[]> {
  const response = await fetch(`${API_BASE}/login-history`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function fetchAdminAccounts(): Promise<AdminUser[]> {
  const response = await fetch(`${API_BASE}/accounts`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createAdminAccount(adminData: Omit<AdminUser, 'id' | 'mfa_enabled'> & { password?: string }): Promise<AdminUser> {
  const response = await fetch(`${API_BASE}/accounts`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(adminData),
  });
  return handleResponse(response);
}

export async function updateAdminAccountRole(id: number | string, role: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/accounts/${id}/role`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ role }),
  });
  return handleResponse(response);
}

export async function deleteAdminAccount(id: number | string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/accounts/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function setupMfa(): Promise<MfaSetupResponse> {
  const response = await fetch(`${API_BASE}/mfa/setup`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function verifyMfa(otp_code: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/mfa/verify`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ otp_code }),
  });
  return handleResponse(response);
}

export async function disableMfa(otp_code: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/mfa/disable`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ otp_code }),
  });
  return handleResponse(response);
}
