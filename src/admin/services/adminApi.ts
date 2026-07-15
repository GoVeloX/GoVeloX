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

// User, Driver, and Vehicle Management Typings & APIs
export interface PassengerUser {
  id: number | string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  rating: number;
  created_at: string;
}

export interface DriverUser {
  id: number | string;
  user_id: number | string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  license_number: string;
  is_online: boolean;
  verification_status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED' | 'BLOCKED';
  rating: number;
  documents: {
    license_url: string;
    insurance_url: string;
    revenue_lic_url: string;
  };
  vehicle: Vehicle | null;
}

export interface Vehicle {
  id: number | string;
  driver_id: number | string;
  driver_name?: string;
  license_plate: string;
  make: string;
  model: string;
  year: number;
  color: string;
  category: 'MINI' | 'SEDAN' | 'LUXURY' | 'TUKTUK';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejection_reason?: string | null;
  images: {
    interior_url: string;
    exterior_url: string;
  };
}

export async function fetchPassengers(search = '', status = 'ALL', page = 1, limit = 10): Promise<{ passengers: PassengerUser[], total: number, pages: number }> {
  const response = await fetch(`${API_BASE}/users?search=${encodeURIComponent(search)}&status=${status}&page=${page}&limit=${limit}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

export async function fetchPassengerById(id: number | string): Promise<PassengerUser> {
  const response = await fetch(`${API_BASE}/users/${id}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

export async function updatePassenger(id: number | string, data: Partial<PassengerUser>): Promise<PassengerUser> {
  const response = await fetch(`${API_BASE}/users/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(response);
}

export async function suspendPassenger(id: number | string): Promise<PassengerUser> {
  const response = await fetch(`${API_BASE}/users/${id}/suspend`, {
    method: 'POST',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

export async function deletePassenger(id: number | string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/users/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

export async function fetchDrivers(search = '', onlineStatus = 'ALL', verificationStatus = 'ALL', page = 1, limit = 10): Promise<{ drivers: DriverUser[], total: number, pages: number }> {
  const response = await fetch(
    `${API_BASE}/drivers?search=${encodeURIComponent(search)}&online_status=${onlineStatus}&verification_status=${verificationStatus}&page=${page}&limit=${limit}`,
    {
      method: 'GET',
      headers: getAuthHeaders()
    }
  );
  return handleResponse(response);
}

export async function fetchDriverById(id: number | string): Promise<DriverUser> {
  const response = await fetch(`${API_BASE}/drivers/${id}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

export async function verifyDriver(id: number | string, status: 'APPROVED' | 'REJECTED'): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/drivers/${id}/verify`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  return handleResponse(response);
}

export async function updateDriverStatus(id: number | string, status: 'APPROVED' | 'SUSPENDED' | 'BLOCKED'): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/drivers/${id}/status`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  return handleResponse(response);
}

export async function fetchVehicles(status = 'ALL', page = 1, limit = 10): Promise<{ vehicles: Vehicle[], total: number, pages: number }> {
  const response = await fetch(`${API_BASE}/vehicles?status=${status}&page=${page}&limit=${limit}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

export async function approveVehicle(id: number | string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/vehicles/${id}/approve`, {
    method: 'POST',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

export async function rejectVehicle(id: number | string, reason: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/vehicles/${id}/reject`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ reason })
  });
  return handleResponse(response);
}

export async function fetchVehicleHistory(): Promise<Vehicle[]> {
  const response = await fetch(`${API_BASE}/vehicles/history`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
}

// ============================================================================
// CUSTOMER SUPPORT MODULE
// ============================================================================

// --- Complaints ---
export interface ComplaintReply {
  id: number | string;
  admin_name: string;
  message: string;
  created_at: string;
}

export interface Complaint {
  id: number | string;
  ticket_no: string;
  user_id: number | string;
  user_name: string;
  driver_id: number | string | null;
  driver_name: string | null;
  category: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assigned_to: string | null;
  replies: ComplaintReply[];
  created_at: string;
}

export async function fetchComplaints(search = '', status = 'ALL', priority = 'ALL', page = 1, limit = 10): Promise<{ complaints: Complaint[], total: number, pages: number }> {
  const res = await fetch(`${API_BASE}/complaints?search=${encodeURIComponent(search)}&status=${status}&priority=${priority}&page=${page}&limit=${limit}`, { headers: getAuthHeaders() });
  return handleResponse(res);
}
export async function assignComplaint(id: number | string, assigned_to: string): Promise<{ message: string, complaint: Complaint }> {
  const res = await fetch(`${API_BASE}/complaints/${id}/assign`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ assigned_to }) });
  return handleResponse(res);
}
export async function updateComplaintStatus(id: number | string, status: string): Promise<{ message: string, complaint: Complaint }> {
  const res = await fetch(`${API_BASE}/complaints/${id}/status`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ status }) });
  return handleResponse(res);
}
export async function addComplaintReply(id: number | string, message: string): Promise<{ message: string, complaint: Complaint }> {
  const res = await fetch(`${API_BASE}/complaints/${id}/reply`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ message }) });
  return handleResponse(res);
}
export async function closeComplaint(id: number | string): Promise<{ message: string, complaint: Complaint }> {
  const res = await fetch(`${API_BASE}/complaints/${id}/close`, { method: 'POST', headers: getAuthHeaders() });
  return handleResponse(res);
}

// --- Support Tickets ---
export interface SupportTicket {
  id: number | string;
  ticket_no: string;
  user_id: number | string;
  user_name: string;
  user_email: string;
  category: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  assigned_to: string | null;
  created_at: string;
}
export async function fetchSupportTickets(search = '', status = 'ALL', category = 'ALL', page = 1, limit = 10): Promise<{ tickets: SupportTicket[], total: number, pages: number }> {
  const res = await fetch(`${API_BASE}/support/tickets?search=${encodeURIComponent(search)}&status=${status}&category=${category}&page=${page}&limit=${limit}`, { headers: getAuthHeaders() });
  return handleResponse(res);
}
export async function updateSupportTicketStatus(id: number | string, status: string): Promise<{ message: string, ticket: SupportTicket }> {
  const res = await fetch(`${API_BASE}/support/tickets/${id}/status`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ status }) });
  return handleResponse(res);
}

// --- FAQs ---
export interface Faq {
  id: number | string;
  question: string;
  answer: string;
  category: string;
  is_published: boolean;
  order: number;
  created_at: string;
}
export async function fetchFaqs(search = '', category = 'ALL', is_published = 'ALL'): Promise<Faq[]> {
  const res = await fetch(`${API_BASE}/support/faqs?search=${encodeURIComponent(search)}&category=${category}&is_published=${is_published}`, { headers: getAuthHeaders() });
  return handleResponse(res);
}
export async function createFaq(data: Partial<Faq>): Promise<Faq> {
  const res = await fetch(`${API_BASE}/support/faqs`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}
export async function updateFaq(id: number | string, data: Partial<Faq>): Promise<Faq> {
  const res = await fetch(`${API_BASE}/support/faqs/${id}`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}
export async function deleteFaq(id: number | string): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/support/faqs/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
  return handleResponse(res);
}

// --- Notifications ---
export interface Notification {
  id: number | string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  target: string;
  created_at: string;
}
export async function fetchNotifications(): Promise<Notification[]> {
  const res = await fetch(`${API_BASE}/support/notifications`, { headers: getAuthHeaders() });
  return handleResponse(res);
}
export async function createNotification(data: Partial<Notification>): Promise<Notification> {
  const res = await fetch(`${API_BASE}/support/notifications`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}
export async function markNotificationRead(id: number | string): Promise<{ message: string, notification: Notification }> {
  const res = await fetch(`${API_BASE}/support/notifications/${id}/read`, { method: 'PUT', headers: getAuthHeaders() });
  return handleResponse(res);
}

// --- Coupons ---
export interface Coupon {
  id: number | string;
  code: string;
  type: 'PERCENTAGE' | 'FIXED';
  discount_value: number;
  min_order_value: number;
  max_discount: number;
  usage_limit: number;
  used_count: number;
  is_active: boolean;
  is_expired: boolean;
  valid_from: string;
  valid_until: string;
  description: string;
  created_at: string;
}
export async function fetchCoupons(search = '', status = 'ALL', type = 'ALL', page = 1, limit = 10): Promise<{ coupons: Coupon[], total: number, pages: number }> {
  const res = await fetch(`${API_BASE}/coupons?search=${encodeURIComponent(search)}&status=${status}&type=${type}&page=${page}&limit=${limit}`, { headers: getAuthHeaders() });
  return handleResponse(res);
}
export async function createCoupon(data: Partial<Coupon>): Promise<Coupon> {
  const res = await fetch(`${API_BASE}/coupons`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}
export async function updateCoupon(id: number | string, data: Partial<Coupon>): Promise<Coupon> {
  const res = await fetch(`${API_BASE}/coupons/${id}`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data) });
  return handleResponse(res);
}
export async function deleteCoupon(id: number | string): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/coupons/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
  return handleResponse(res);
}
export async function activateCoupon(id: number | string): Promise<{ message: string, coupon: Coupon }> {
  const res = await fetch(`${API_BASE}/coupons/${id}/activate`, { method: 'POST', headers: getAuthHeaders() });
  return handleResponse(res);
}
export async function expireCoupon(id: number | string): Promise<{ message: string, coupon: Coupon }> {
  const res = await fetch(`${API_BASE}/coupons/${id}/expire`, { method: 'POST', headers: getAuthHeaders() });
  return handleResponse(res);
}

// --- Promotions ---
export interface Banner {
  id: number | string;
  title: string;
  subtitle: string;
  image_url: string;
  link_url: string;
  is_active: boolean;
  position: string;
  created_at: string;
}
export interface Campaign {
  id: number | string;
  name: string;
  description: string;
  budget: number;
  spent: number;
  target_audience: string;
  status: string;
  start_date: string;
  end_date: string;
  impressions: number;
  conversions: number;
  created_at: string;
}
export interface PushNotification {
  id: number | string;
  title: string;
  body: string;
  target: string;
  status: string;
  sent_count: number;
  created_at: string;
}
export interface Offer {
  id: number | string;
  title: string;
  description: string;
  discount_type: string;
  discount_value: number;
  max_discount: number | null;
  applicable_to: string;
  is_active: boolean;
  valid_until: string;
  created_at: string;
}
export async function fetchBanners(): Promise<Banner[]> { return handleResponse(await fetch(`${API_BASE}/promotions/banners`, { headers: getAuthHeaders() })); }
export async function createBanner(data: Partial<Banner>): Promise<Banner> { return handleResponse(await fetch(`${API_BASE}/promotions/banners`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })); }
export async function updateBanner(id: number | string, data: Partial<Banner>): Promise<Banner> { return handleResponse(await fetch(`${API_BASE}/promotions/banners/${id}`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data) })); }
export async function deleteBanner(id: number | string): Promise<{ message: string }> { return handleResponse(await fetch(`${API_BASE}/promotions/banners/${id}`, { method: 'DELETE', headers: getAuthHeaders() })); }

export async function fetchCampaigns(): Promise<Campaign[]> { return handleResponse(await fetch(`${API_BASE}/promotions/campaigns`, { headers: getAuthHeaders() })); }
export async function createCampaign(data: Partial<Campaign>): Promise<Campaign> { return handleResponse(await fetch(`${API_BASE}/promotions/campaigns`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })); }
export async function updateCampaign(id: number | string, data: Partial<Campaign>): Promise<Campaign> { return handleResponse(await fetch(`${API_BASE}/promotions/campaigns/${id}`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data) })); }
export async function deleteCampaign(id: number | string): Promise<{ message: string }> { return handleResponse(await fetch(`${API_BASE}/promotions/campaigns/${id}`, { method: 'DELETE', headers: getAuthHeaders() })); }

export async function fetchPushNotifications(): Promise<PushNotification[]> { return handleResponse(await fetch(`${API_BASE}/promotions/push-notifications`, { headers: getAuthHeaders() })); }
export async function createPushNotification(data: Partial<PushNotification>): Promise<PushNotification> { return handleResponse(await fetch(`${API_BASE}/promotions/push-notifications`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })); }
export async function deletePushNotification(id: number | string): Promise<{ message: string }> { return handleResponse(await fetch(`${API_BASE}/promotions/push-notifications/${id}`, { method: 'DELETE', headers: getAuthHeaders() })); }

export async function fetchOffers(): Promise<Offer[]> { return handleResponse(await fetch(`${API_BASE}/promotions/offers`, { headers: getAuthHeaders() })); }
export async function createOffer(data: Partial<Offer>): Promise<Offer> { return handleResponse(await fetch(`${API_BASE}/promotions/offers`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) })); }
export async function updateOffer(id: number | string, data: Partial<Offer>): Promise<Offer> { return handleResponse(await fetch(`${API_BASE}/promotions/offers/${id}`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data) })); }
export async function deleteOffer(id: number | string): Promise<{ message: string }> { return handleResponse(await fetch(`${API_BASE}/promotions/offers/${id}`, { method: 'DELETE', headers: getAuthHeaders() })); }

