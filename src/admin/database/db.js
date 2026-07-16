import mongoose from 'mongoose';
import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOCK_DB_PATH = path.join(__dirname, 'mock_db.json');

// Initialize environment configuration
import dotenv from 'dotenv';
dotenv.config();

let dbType = 'mock'; // 'mongo' | 'postgres' | 'mock'
let dbClient = null; // for postgres
let mongooseConnection = null; // for mongo

// MongoDB Mongoose Models
let MongoAdmin, MongoAuditLog, MongoLoginHistory, MongoUserPassenger, MongoDriver, MongoVehicle;


// Mock database initial state
let mockData = {
  admins: [
    {
      id: 1,
      first_name: 'Super',
      last_name: 'Admin',
      email: 'admin@govelox.com',
      // bcrypt hash for 'admin123'
      password_hash: '$2a$10$tjgurByKuxvZke8KPcYFvumEAV5oj12eT9JaP.wquLUbJYM7zRLVm',
      role: 'Super Admin',
      mfa_secret: 'KVKVE43VJYZE2KDE', // Example MFA base32 secret
      mfa_enabled: false,
      reset_token: null,
      reset_token_expiry: null
    },
    {
      id: 2,
      first_name: 'Jane',
      last_name: 'Finance',
      email: 'finance@govelox.com',
      // bcrypt hash for 'finance123'
      password_hash: '$2a$10$Bz6RkWcdvodpdplp89l3suOJSk2v1mFFF6Rp5uN2kw90YxnbHQCty',
      role: 'Finance Manager',
      mfa_secret: null,
      mfa_enabled: false,
      reset_token: null,
      reset_token_expiry: null
    },
    {
      id: 3,
      first_name: 'Mark',
      last_name: 'Support',
      email: 'support@govelox.com',
      // bcrypt hash for 'support123'
      password_hash: '$2a$10$d3tCGNKW1jpS.4bGhCF35.igBNNoltY8ImG/ex8Ad87ZcYVTBIqrS',
      role: 'Customer Support',
      mfa_secret: null,
      mfa_enabled: false,
      reset_token: null,
      reset_token_expiry: null
    },
    {
      id: 4,
      first_name: 'Robert',
      last_name: 'Reader',
      email: 'readonly@govelox.com',
      // bcrypt hash for 'read123'
      password_hash: '$2a$10$21U8UKuqPlMOIz7LeQ73gulxa5ETYJXJ98urdYb/y6Lznc7pKOlAq',
      role: 'Read-only Admin',
      mfa_secret: null,
      mfa_enabled: false,
      reset_token: null,
      reset_token_expiry: null
    }
  ],
  audit_logs: [
    {
      id: 1,
      admin_id: 1,
      admin_email: 'admin@govelox.com',
      action: 'SYSTEM_INIT',
      details: 'Mock database initialized with default administrative accounts.',
      ip_address: '127.0.0.1',
      user_agent: 'System',
      created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString()
    }
  ],
  login_history: [],
  // Dashboard mock stats
  dashboard: {
    total_users: 12450,
    total_drivers: 1840,
    total_vehicles: 1620,
    todays_rides: 342,
    revenue_summary: {
      today: 124500,
      weekly: 845000,
      monthly: 3250000,
      currency: 'LKR'
    },
    active_drivers: 18,
    pending_vehicle_approvals: 3,
    recent_activities: [
      { id: 1, type: 'driver_approval', text: 'Driver Amara Silva registered vehicle WP CAD-8921', time: '10 mins ago' },
      { id: 2, type: 'support_ticket', text: 'Support Staff Mark resolved ticket #982', time: '25 mins ago' },
      { id: 3, type: 'security_alert', text: 'Super Admin enabled MFA secret', time: '1 hour ago' },
      { id: 4, type: 'ride_alert', text: 'Surge pricing multiplier adjusted to 1.4x (High demand)', time: '2 hours ago' }
    ]
  }
};

// ─── Customer Support Module: initial data generators ────────────────────────

function getInitialComplaints() {
  return [
    { id: 1001, ticket_no: 'CMP-1001', user_id: 101, user_name: 'Kasun Perera', driver_id: 401, driver_name: 'Amara Silva', category: 'Driver Behaviour', subject: 'Driver was rude and used inappropriate language', description: 'The driver was very rude throughout the trip and used inappropriate language when I asked him to change the route. I felt unsafe and uncomfortable during the entire journey.', status: 'OPEN', priority: 'HIGH', assigned_to: null, replies: [], created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
    { id: 1002, ticket_no: 'CMP-1002', user_id: 102, user_name: 'Dilini Silva', driver_id: 402, driver_name: 'Sunil Cooray', category: 'Overcharging', subject: 'Charged more than the fare estimate shown', description: 'The app showed a fare estimate of LKR 450 but I was charged LKR 780 at the end of the trip. The driver claimed there was traffic surcharge but no surge was shown on the app.', status: 'ASSIGNED', priority: 'MEDIUM', assigned_to: 'Mark Support', replies: [{ id: 1, admin_name: 'Mark Support', message: 'Thank you for reaching out. We are investigating this fare discrepancy. Please provide your trip receipt screenshot.', created_at: new Date(Date.now() - 3600000 * 1).toISOString() }], created_at: new Date(Date.now() - 3600000 * 5).toISOString() },
    { id: 1003, ticket_no: 'CMP-1003', user_id: 103, user_name: 'Nimal Fernando', driver_id: null, driver_name: null, category: 'App Issue', subject: 'App crashes when booking a ride', description: 'Every time I try to book a ride, the app crashes immediately after selecting the vehicle type. This has been happening for 3 days now.', status: 'IN_PROGRESS', priority: 'HIGH', assigned_to: 'Mark Support', replies: [{ id: 1, admin_name: 'Mark Support', message: 'We have identified the issue with the booking flow on Android 14. Our tech team is working on a fix. Expected release: 48 hours.', created_at: new Date(Date.now() - 3600000 * 3).toISOString() }], created_at: new Date(Date.now() - 3600000 * 24).toISOString() },
    { id: 1004, ticket_no: 'CMP-1004', user_id: 104, user_name: 'Tharindu Alwis', driver_id: 403, driver_name: 'Kanishka Silva', category: 'Lost Item', subject: 'Left my laptop bag in the vehicle', description: 'I accidentally left my laptop bag (black Lenovo bag) in the tuk-tuk after my ride from Colombo Fort to Nugegoda. The driver was Kanishka. Trip ended around 6:45 PM.', status: 'RESOLVED', priority: 'MEDIUM', assigned_to: 'Mark Support', replies: [{ id: 1, admin_name: 'Mark Support', message: 'We have contacted the driver. He has confirmed finding the bag. Please coordinate with him at +94752222222 for pickup.', created_at: new Date(Date.now() - 3600000 * 10).toISOString() }], created_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString() },
    { id: 1005, ticket_no: 'CMP-1005', user_id: 101, user_name: 'Kasun Perera', driver_id: 404, driver_name: 'Ruwan Perera', category: 'Safety Concern', subject: 'Driver was speeding dangerously', description: 'The driver was driving at extremely high speeds and refused to slow down even after repeated requests. I had to ask him to stop the vehicle and got out mid-route.', status: 'CLOSED', priority: 'CRITICAL', assigned_to: 'Super Admin', replies: [{ id: 1, admin_name: 'Super Admin', message: 'This has been escalated to our safety team. The driver has been suspended pending investigation. We apologize for the frightening experience.', created_at: new Date(Date.now() - 3600000 * 22).toISOString() }], created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString() },
    { id: 1006, ticket_no: 'CMP-1006', user_id: 102, user_name: 'Dilini Silva', driver_id: null, driver_name: null, category: 'Payment Issue', subject: 'Double charged for a single trip', description: 'My credit card was charged twice for the same trip ID #GVX-88291. I can see two transactions on my bank statement for LKR 620 each.', status: 'OPEN', priority: 'HIGH', assigned_to: null, replies: [], created_at: new Date(Date.now() - 3600000 * 0.5).toISOString() },
  ];
}

function getInitialSupportTickets() {
  return [
    { id: 2001, ticket_no: 'TKT-2001', user_id: 101, user_name: 'Kasun Perera', user_email: 'kasun@gmail.com', category: 'Account', subject: 'Cannot reset my password', message: 'I have been trying to reset my password for 2 days but the reset email never arrives in my inbox.', status: 'OPEN', assigned_to: null, created_at: new Date(Date.now() - 3600000 * 1).toISOString() },
    { id: 2002, ticket_no: 'TKT-2002', user_id: 102, user_name: 'Dilini Silva', user_email: 'dilini@gmail.com', category: 'Billing', subject: 'Request for trip receipt', message: 'I need an official receipt for my trip on July 10th for my company expense claim. Trip ID: GVX-77123.', status: 'RESOLVED', assigned_to: 'Mark Support', created_at: new Date(Date.now() - 3600000 * 8).toISOString() },
    { id: 2003, ticket_no: 'TKT-2003', user_id: 104, user_name: 'Tharindu Alwis', user_email: 'tharindu@gmail.com', category: 'Technical', subject: 'GPS location not accurate', message: 'The pickup location on the map keeps drifting to a different street, making it hard for drivers to find me.', status: 'IN_PROGRESS', assigned_to: 'Mark Support', created_at: new Date(Date.now() - 3600000 * 15).toISOString() },
    { id: 2004, ticket_no: 'TKT-2004', user_id: 103, user_name: 'Nimal Fernando', user_email: 'nimal@gmail.com', category: 'General', subject: 'How do I add multiple stops?', message: 'I want to book a ride with multiple stops but cannot figure out how to do it in the app. Please guide me.', status: 'CLOSED', assigned_to: 'Mark Support', created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString() },
    { id: 2005, ticket_no: 'TKT-2005', user_id: 101, user_name: 'Kasun Perera', user_email: 'kasun@gmail.com', category: 'Promo', subject: 'Coupon code not working', message: 'I received a promo code SAVE20 via email but when I enter it, it says invalid code.', status: 'OPEN', assigned_to: null, created_at: new Date(Date.now() - 3600000 * 0.25).toISOString() },
  ];
}

function getInitialFaqs() {
  return [
    { id: 3001, question: 'How do I book a ride?', answer: 'Open the GoVeloX app, enter your destination in the search bar, select your preferred vehicle type (Mini, Sedan, Luxury, or TukTuk), confirm your pickup location, and tap "Book Ride". The nearest available driver will be assigned to you.', category: 'Getting Started', is_published: true, order: 1, created_at: new Date(Date.now() - 3600000 * 24 * 30).toISOString() },
    { id: 3002, question: 'What payment methods are accepted?', answer: 'GoVeloX accepts cash payments, credit/debit cards (Visa, Mastercard), and GoVeloX wallet credits. You can manage your payment methods in the app under Profile > Payment Methods.', category: 'Payments', is_published: true, order: 2, created_at: new Date(Date.now() - 3600000 * 24 * 29).toISOString() },
    { id: 3003, question: 'How is the fare calculated?', answer: 'Fares are calculated based on base fare + distance rate + time rate. During peak hours or high demand periods, a surge multiplier may be applied. You will always see the estimated fare before confirming your booking.', category: 'Pricing', is_published: true, order: 3, created_at: new Date(Date.now() - 3600000 * 24 * 28).toISOString() },
    { id: 3004, question: 'How do I cancel a ride?', answer: 'You can cancel a ride within 2 minutes of booking for free. After 2 minutes, a small cancellation fee may apply. Go to your active booking screen and tap "Cancel Ride".', category: 'Bookings', is_published: true, order: 4, created_at: new Date(Date.now() - 3600000 * 24 * 27).toISOString() },
    { id: 3005, question: 'What if I left something in the vehicle?', answer: 'If you left an item in a GoVeloX vehicle, go to your trip history, select the trip, and tap "Report Lost Item". We will contact the driver immediately. For urgent matters, call our 24/7 support line.', category: 'Safety', is_published: true, order: 5, created_at: new Date(Date.now() - 3600000 * 24 * 26).toISOString() },
    { id: 3006, question: 'How do I become a GoVeloX driver?', answer: 'To become a driver, download the GoVeloX Driver app, complete the registration form, upload your driving license, vehicle insurance, and revenue license documents. Our team will verify your documents within 2-3 business days.', category: 'Drivers', is_published: true, order: 6, created_at: new Date(Date.now() - 3600000 * 24 * 25).toISOString() },
    { id: 3007, question: 'Are rides available 24/7?', answer: 'Yes, GoVeloX operates 24 hours a day, 7 days a week. Driver availability may vary by area and time of day, but we always strive to have drivers available when you need them.', category: 'General', is_published: false, order: 7, created_at: new Date(Date.now() - 3600000 * 24 * 10).toISOString() },
  ];
}

function getInitialNotifications() {
  return [
    { id: 4001, title: 'System Maintenance Notice', message: 'Scheduled maintenance on July 16 from 2:00 AM to 4:00 AM IST. Services may be briefly interrupted.', type: 'SYSTEM', is_read: false, user_id: null, target: 'ALL', created_at: new Date(Date.now() - 3600000 * 1).toISOString() },
    { id: 4002, title: 'New Complaint Received', message: 'Complaint CMP-1006 has been filed by Dilini Silva regarding a double charge. Priority: HIGH.', type: 'COMPLAINT', is_read: false, user_id: null, target: 'SUPPORT', created_at: new Date(Date.now() - 3600000 * 0.5).toISOString() },
    { id: 4003, title: 'Driver Verification Pending', message: '3 driver documents are awaiting verification review. Please process within 24 hours.', type: 'ALERT', is_read: true, user_id: null, target: 'ADMIN', created_at: new Date(Date.now() - 3600000 * 3).toISOString() },
    { id: 4004, title: 'Monthly Revenue Report Ready', message: 'The June 2026 financial report has been generated and is available for download in the Finance section.', type: 'INFO', is_read: true, user_id: null, target: 'FINANCE', created_at: new Date(Date.now() - 3600000 * 24).toISOString() },
    { id: 4005, title: 'Coupon SAVE20 Expiring Soon', message: 'Promotional coupon SAVE20 expires in 48 hours. 142 uses remaining out of 500 quota.', type: 'WARNING', is_read: false, user_id: null, target: 'ADMIN', created_at: new Date(Date.now() - 3600000 * 6).toISOString() },
  ];
}

function getInitialCoupons() {
  return [
    { id: 5001, code: 'WELCOME50', type: 'PERCENTAGE', discount_value: 50, min_order_value: 200, max_discount: 300, usage_limit: 1000, used_count: 347, is_active: true, is_expired: false, valid_from: new Date(Date.now() - 3600000 * 24 * 30).toISOString(), valid_until: new Date(Date.now() + 3600000 * 24 * 30).toISOString(), description: 'Welcome discount for new users — 50% off first ride', created_at: new Date(Date.now() - 3600000 * 24 * 30).toISOString() },
    { id: 5002, code: 'SAVE20', type: 'PERCENTAGE', discount_value: 20, min_order_value: 150, max_discount: 200, usage_limit: 500, used_count: 358, is_active: true, is_expired: false, valid_from: new Date(Date.now() - 3600000 * 24 * 10).toISOString(), valid_until: new Date(Date.now() + 3600000 * 48).toISOString(), description: 'Seasonal 20% discount promotion', created_at: new Date(Date.now() - 3600000 * 24 * 10).toISOString() },
    { id: 5003, code: 'FLAT100', type: 'FIXED', discount_value: 100, min_order_value: 500, max_discount: 100, usage_limit: 200, used_count: 200, is_active: false, is_expired: true, valid_from: new Date(Date.now() - 3600000 * 24 * 60).toISOString(), valid_until: new Date(Date.now() - 3600000 * 24 * 5).toISOString(), description: 'LKR 100 flat off on rides above LKR 500', created_at: new Date(Date.now() - 3600000 * 24 * 60).toISOString() },
    { id: 5004, code: 'LUXURY30', type: 'PERCENTAGE', discount_value: 30, min_order_value: 800, max_discount: 500, usage_limit: 100, used_count: 12, is_active: true, is_expired: false, valid_from: new Date(Date.now() - 3600000 * 24 * 2).toISOString(), valid_until: new Date(Date.now() + 3600000 * 24 * 15).toISOString(), description: '30% off all Luxury category rides', created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString() },
    { id: 5005, code: 'RAINY50', type: 'FIXED', discount_value: 50, min_order_value: 0, max_discount: 50, usage_limit: 2000, used_count: 1043, is_active: false, is_expired: false, valid_from: new Date(Date.now() - 3600000 * 24 * 5).toISOString(), valid_until: new Date(Date.now() + 3600000 * 24 * 10).toISOString(), description: 'Rainy season LKR 50 discount — currently deactivated', created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString() },
  ];
}

function getInitialPromotions() {
  return {
    banners: [
      { id: 6001, title: 'Monsoon Madness Sale', subtitle: 'Up to 50% off all rides this monsoon season!', image_url: 'https://images.unsplash.com/photo-1618606786792-34ea1fa72bf3?w=800', link_url: '/promotions/monsoon', is_active: true, position: 'HOME_TOP', created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString() },
      { id: 6002, title: 'GoVeloX Luxury Experience', subtitle: 'Ride in style — Luxury vehicles available now', image_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800', link_url: '/vehicles/luxury', is_active: true, position: 'HOME_MIDDLE', created_at: new Date(Date.now() - 3600000 * 24 * 10).toISOString() },
      { id: 6003, title: 'Refer & Earn', subtitle: 'Invite friends and earn LKR 200 wallet credit', image_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800', link_url: '/referral', is_active: false, position: 'HOME_BOTTOM', created_at: new Date(Date.now() - 3600000 * 24 * 20).toISOString() },
    ],
    campaigns: [
      { id: 7001, name: 'Colombo Night Rides Q3', description: 'Targeted campaign for late-night riders in Colombo city area. Offers 15% discount on rides after 10 PM.', budget: 250000, spent: 87400, target_audience: 'Active users in Colombo district', status: 'ACTIVE', start_date: new Date(Date.now() - 3600000 * 24 * 7).toISOString(), end_date: new Date(Date.now() + 3600000 * 24 * 23).toISOString(), impressions: 14200, conversions: 892, created_at: new Date(Date.now() - 3600000 * 24 * 7).toISOString() },
      { id: 7002, name: 'Driver Appreciation Week', description: 'Promotional campaign highlighting top-rated drivers and rewarding loyal passengers.', budget: 100000, spent: 100000, target_audience: 'All platform users', status: 'COMPLETED', start_date: new Date(Date.now() - 3600000 * 24 * 30).toISOString(), end_date: new Date(Date.now() - 3600000 * 24 * 23).toISOString(), impressions: 28900, conversions: 2104, created_at: new Date(Date.now() - 3600000 * 24 * 30).toISOString() },
      { id: 7003, name: 'Back to School Special', description: 'Student discount campaign targeting university areas with 25% off on weekday mornings.', budget: 150000, spent: 0, target_audience: 'Students near university campuses', status: 'DRAFT', start_date: new Date(Date.now() + 3600000 * 24 * 5).toISOString(), end_date: new Date(Date.now() + 3600000 * 24 * 35).toISOString(), impressions: 0, conversions: 0, created_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString() },
    ],
    push_notifications: [
      { id: 8001, title: 'Your ride is 2 minutes away!', body: 'Driver Amara is approaching your pickup location. Please be ready.', target: 'SPECIFIC_USER', status: 'SENT', sent_count: 1, created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
      { id: 8002, title: '🎉 Weekend Special — 20% Off!', body: 'This weekend only: enjoy 20% off all rides. Use code WEEKEND20. Valid Sat & Sun only.', target: 'ALL_USERS', status: 'SENT', sent_count: 12450, created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString() },
      { id: 8003, title: '⚡ Surge Alert: High Demand Area', body: 'High demand in your area right now. Fares may be higher than usual. Book quickly!', target: 'ALL_USERS', status: 'SENT', sent_count: 8234, created_at: new Date(Date.now() - 3600000 * 6).toISOString() },
      { id: 8004, title: 'Complete your profile for 10% off', body: 'Add your profile photo and earn LKR 50 wallet credit plus 10% off your next ride!', target: 'INACTIVE_USERS', status: 'SCHEDULED', sent_count: 0, created_at: new Date(Date.now() - 3600000 * 1).toISOString() },
    ],
    offers: [
      { id: 9001, title: 'First Ride Free', description: 'New users get their first ride completely free up to LKR 400', discount_type: 'PERCENTAGE', discount_value: 100, max_discount: 400, applicable_to: 'NEW_USERS', is_active: true, valid_until: new Date(Date.now() + 3600000 * 24 * 60).toISOString(), created_at: new Date(Date.now() - 3600000 * 24 * 45).toISOString() },
      { id: 9002, title: 'Loyalty Reward — Gold Tier', description: 'Gold tier members earn 2x GoVeloX points on every ride this month', discount_type: 'POINTS_MULTIPLIER', discount_value: 2, max_discount: null, applicable_to: 'GOLD_MEMBERS', is_active: true, valid_until: new Date(Date.now() + 3600000 * 24 * 15).toISOString(), created_at: new Date(Date.now() - 3600000 * 24 * 15).toISOString() },
      { id: 9003, title: 'Corporate Ride Package', description: 'Corporate accounts get flat 15% off on all weekday business rides', discount_type: 'PERCENTAGE', discount_value: 15, max_discount: 500, applicable_to: 'CORPORATE', is_active: false, valid_until: new Date(Date.now() + 3600000 * 24 * 90).toISOString(), created_at: new Date(Date.now() - 3600000 * 24 * 20).toISOString() },
    ]
  };
}

function getInitialUsers() {
  return [
    { id: 101, first_name: 'Kasun', last_name: 'Perera', email: 'kasun@gmail.com', phone_number: '+94771234567', role: 'PASSENGER', status: 'ACTIVE', rating: 4.85, created_at: new Date(Date.now() - 3600000 * 24 * 30).toISOString() },
    { id: 102, first_name: 'Dilini', last_name: 'Silva', email: 'dilini@gmail.com', phone_number: '+94777654321', role: 'PASSENGER', status: 'ACTIVE', rating: 4.90, created_at: new Date(Date.now() - 3600000 * 24 * 15).toISOString() },
    { id: 103, first_name: 'Nimal', last_name: 'Fernando', email: 'nimal@gmail.com', phone_number: '+94711122334', role: 'PASSENGER', status: 'SUSPENDED', rating: 4.70, created_at: new Date(Date.now() - 3600000 * 24 * 60).toISOString() },
    { id: 104, first_name: 'Tharindu', last_name: 'Alwis', email: 'tharindu@gmail.com', phone_number: '+94755556666', role: 'PASSENGER', status: 'ACTIVE', rating: 4.95, created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString() },
    { id: 401, first_name: 'Amara', last_name: 'Silva', email: 'amara@driver.govelox.com', phone_number: '+94778888888', role: 'DRIVER', status: 'ACTIVE', rating: 4.80, created_at: new Date(Date.now() - 3600000 * 24 * 45).toISOString() },
    { id: 402, first_name: 'Sunil', last_name: 'Cooray', email: 'sunil@driver.govelox.com', phone_number: '+94719999999', role: 'DRIVER', status: 'ACTIVE', rating: 4.50, created_at: new Date(Date.now() - 3600000 * 24 * 10).toISOString() },
    { id: 403, first_name: 'Kanishka', last_name: 'Silva', email: 'kanishka@driver.govelox.com', phone_number: '+94752222222', role: 'DRIVER', status: 'ACTIVE', rating: 4.90, created_at: new Date(Date.now() - 3600000 * 24 * 20).toISOString() },
    { id: 404, first_name: 'Ruwan', last_name: 'Perera', email: 'ruwan@driver.govelox.com', phone_number: '+94723333333', role: 'DRIVER', status: 'SUSPENDED', rating: 4.20, created_at: new Date(Date.now() - 3600000 * 24 * 90).toISOString() }
  ];
}

function getInitialDrivers() {
  return [
    {
      driver_id: 401,
      license_number: 'LK-B1028392',
      is_online: true,
      verification_status: 'APPROVED',
      rating: 4.80,
      documents: {
        license_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500',
        insurance_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=500',
        revenue_lic_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500'
      }
    },
    {
      driver_id: 402,
      license_number: 'LK-B9302839',
      is_online: false,
      verification_status: 'PENDING',
      rating: 4.50,
      documents: {
        license_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500',
        insurance_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=500',
        revenue_lic_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500'
      }
    },
    {
      driver_id: 403,
      license_number: 'LK-B2938491',
      is_online: true,
      verification_status: 'APPROVED',
      rating: 4.90,
      documents: {
        license_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500',
        insurance_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=500',
        revenue_lic_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500'
      }
    },
    {
      driver_id: 404,
      license_number: 'LK-B2938221',
      is_online: false,
      verification_status: 'SUSPENDED',
      rating: 4.20,
      documents: {
        license_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500',
        insurance_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=500',
        revenue_lic_url: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500'
      }
    }
  ];
}

function getInitialVehicles() {
  return [
    {
      id: 901,
      driver_id: 401,
      license_plate: 'WP CAD-8921',
      make: 'Toyota',
      model: 'Axio',
      year: 2018,
      color: 'White',
      category: 'SEDAN',
      status: 'APPROVED',
      rejection_reason: null,
      images: {
        interior_url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500',
        exterior_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500'
      }
    },
    {
      id: 902,
      driver_id: 402,
      license_plate: 'WP QB-2831',
      make: 'Suzuki',
      model: 'Alto',
      year: 2017,
      color: 'Red',
      category: 'MINI',
      status: 'PENDING',
      rejection_reason: null,
      images: {
        interior_url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500',
        exterior_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500'
      }
    },
    {
      id: 903,
      driver_id: 403,
      license_plate: 'WP KA-9382',
      make: 'Bajaj',
      model: 'RE Pulsar',
      year: 2019,
      color: 'Blue',
      category: 'TUKTUK',
      status: 'APPROVED',
      rejection_reason: null,
      images: {
        interior_url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500',
        exterior_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500'
      }
    },
    {
      id: 904,
      driver_id: 404,
      license_plate: 'WP KB-2212',
      make: 'Toyota',
      model: 'Prius',
      year: 2015,
      color: 'Black',
      category: 'SEDAN',
      status: 'REJECTED',
      rejection_reason: 'Invalid Revenue License Document, expired in 2024.',
      images: {
        interior_url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500',
        exterior_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500'
      }
    }
  ];
}

// Load or initialize mock database from JSON file
function loadMockDb() {
  try {
    if (fs.existsSync(MOCK_DB_PATH)) {
      const raw = fs.readFileSync(MOCK_DB_PATH, 'utf8');
      mockData = JSON.parse(raw);
      console.log('INFO: Loaded mock database state from mock_db.json');
      
      let dirty = false;
      if (!mockData.users) { mockData.users = getInitialUsers(); dirty = true; }
      if (!mockData.drivers) { mockData.drivers = getInitialDrivers(); dirty = true; }
      if (!mockData.vehicles) { mockData.vehicles = getInitialVehicles(); dirty = true; }
      // Customer Support Module collections
      if (!mockData.complaints) { mockData.complaints = getInitialComplaints(); dirty = true; }
      if (!mockData.support_tickets) { mockData.support_tickets = getInitialSupportTickets(); dirty = true; }
      if (!mockData.faqs) { mockData.faqs = getInitialFaqs(); dirty = true; }
      if (!mockData.notifications) { mockData.notifications = getInitialNotifications(); dirty = true; }
      if (!mockData.coupons) { mockData.coupons = getInitialCoupons(); dirty = true; }
      if (!mockData.promotions) { mockData.promotions = getInitialPromotions(); dirty = true; }
      if (dirty) { saveMockDb(); }
    } else {
      mockData.users = getInitialUsers();
      mockData.drivers = getInitialDrivers();
      mockData.vehicles = getInitialVehicles();
      mockData.complaints = getInitialComplaints();
      mockData.support_tickets = getInitialSupportTickets();
      mockData.faqs = getInitialFaqs();
      mockData.notifications = getInitialNotifications();
      mockData.coupons = getInitialCoupons();
      mockData.promotions = getInitialPromotions();
      saveMockDb();
    }
  } catch (err) {
    console.error('Failed to load mock DB:', err.message);
  }
}

function saveMockDb() {
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(mockData, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save mock DB:', err.message);
  }
}

export async function initDatabase() {
  const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URL;
  const POSTGRES_URI = process.env.DATABASE_URL || process.env.PGHOST;

  if (MONGO_URI) {
    try {
      console.log('INFO: Attempting connection to MongoDB...');
      mongooseConnection = await mongoose.connect(MONGO_URI);
      dbType = 'mongo';
      console.log('CONNECTED: Connected to MongoDB database successfully via Mongoose.');
      initMongoModels();
    } catch (err) {
      console.warn('WARNING: Failed to connect to MongoDB. Falling back to Postgres/Mock check.');
      console.warn(err.message);
    }
  }

  if (dbType === 'mock' && POSTGRES_URI) {
    try {
      console.log('INFO: Attempting connection to PostgreSQL...');
      const client = new pg.Client({
        connectionString: POSTGRES_URI
      });
      await client.connect();
      dbClient = client;
      dbType = 'postgres';
      console.log('CONNECTED: Connected to PostgreSQL database successfully.');
      await initPostgresSchema();
    } catch (err) {
      console.warn('WARNING: Failed to connect to PostgreSQL. Falling back to Mock DB.');
      console.warn(err.message);
    }
  }

  if (dbType === 'mock') {
    console.log('INFO: Running database in local JSON MOCK mode.');
    loadMockDb();
  }
}

function initMongoModels() {
  const adminSchema = new mongoose.Schema({
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    role: { type: String, required: true, default: 'Administrator' },
    mfa_secret: { type: String, default: null },
    mfa_enabled: { type: Boolean, default: false },
    reset_token: { type: String, default: null },
    reset_token_expiry: { type: Date, default: null }
  }, { timestamps: true });

  const auditLogSchema = new mongoose.Schema({
    admin_id: { type: String, default: null },
    admin_email: { type: String, default: null },
    action: { type: String, required: true },
    details: { type: String },
    ip_address: { type: String },
    user_agent: { type: String },
    created_at: { type: Date, default: Date.now }
  });

  const loginHistorySchema = new mongoose.Schema({
    email: { type: String, required: true },
    ip_address: { type: String },
    user_agent: { type: String },
    status: { type: String, required: true },
    attempt_time: { type: Date, default: Date.now }
  });

  const passengerSchema = new mongoose.Schema({
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone_number: { type: String, required: true, unique: true },
    role: { type: String, enum: ['PASSENGER', 'DRIVER'], default: 'PASSENGER' },
    status: { type: String, enum: ['ACTIVE', 'SUSPENDED', 'DELETED'], default: 'ACTIVE' },
    rating: { type: Number, default: 5.0 }
  }, { timestamps: true });

  const driverSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'UserPassenger', required: true },
    license_number: { type: String, required: true, unique: true },
    is_online: { type: Boolean, default: false },
    verification_status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'BLOCKED'], default: 'PENDING' },
    rating: { type: Number, default: 5.0 },
    documents: {
      license_url: { type: String },
      insurance_url: { type: String },
      revenue_lic_url: { type: String }
    }
  }, { timestamps: true });

  const vehicleSchema = new mongoose.Schema({
    driver_id: { type: mongoose.Schema.Types.ObjectId, ref: 'UserPassenger', required: true },
    license_plate: { type: String, required: true, unique: true },
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    color: { type: String, required: true },
    category: { type: String, enum: ['MINI', 'SEDAN', 'LUXURY', 'TUKTUK'], default: 'SEDAN' },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    rejection_reason: { type: String, default: null },
    images: {
      interior_url: { type: String },
      exterior_url: { type: String }
    }
  }, { timestamps: true });

  MongoAdmin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
  MongoAuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
  MongoLoginHistory = mongoose.models.LoginHistory || mongoose.model('LoginHistory', loginHistorySchema);
  MongoUserPassenger = mongoose.models.UserPassenger || mongoose.model('UserPassenger', passengerSchema);
  MongoDriver = mongoose.models.DriverProfile || mongoose.model('DriverProfile', driverSchema);
  MongoVehicle = mongoose.models.VehicleProfile || mongoose.model('VehicleProfile', vehicleSchema);

  // Seed Admin in Mongo if none exists
  MongoAdmin.findOne({ email: 'admin@govelox.com' }).then(async (exists) => {
    if (!exists) {
      await MongoAdmin.create({
        first_name: 'Super',
        last_name: 'Admin',
        email: 'admin@govelox.com',
        // 'admin123' hash
        password_hash: '$2a$10$tjgurByKuxvZke8KPcYFvumEAV5oj12eT9JaP.wquLUbJYM7zRLVm',
        role: 'Super Admin',
        mfa_enabled: false
      });
      console.log('INFO: Seeded Super Admin into MongoDB.');
    }
  });
}

async function initPostgresSchema() {
  // Ensure tables exist in PostgreSQL
  await dbClient.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'Administrator',
      mfa_secret VARCHAR(128),
      mfa_enabled BOOLEAN DEFAULT FALSE,
      reset_token VARCHAR(255) DEFAULT NULL,
      reset_token_expiry TIMESTAMP WITH TIME ZONE DEFAULT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await dbClient.query(`
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id SERIAL PRIMARY KEY,
      admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
      action VARCHAR(255) NOT NULL,
      details TEXT,
      ip_address VARCHAR(45),
      user_agent TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await dbClient.query(`
    CREATE TABLE IF NOT EXISTS admin_login_history (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      ip_address VARCHAR(45),
      user_agent TEXT,
      status VARCHAR(50) NOT NULL,
      attempt_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await dbClient.query(`
    CREATE TABLE IF NOT EXISTS platform_users (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      phone_number VARCHAR(20) UNIQUE NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'PASSENGER',
      status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
      rating NUMERIC(3,2) DEFAULT 5.00,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await dbClient.query(`
    CREATE TABLE IF NOT EXISTS platform_drivers (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES platform_users(id) ON DELETE CASCADE,
      license_number VARCHAR(50) UNIQUE NOT NULL,
      is_online BOOLEAN DEFAULT FALSE,
      verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      rating NUMERIC(3,2) DEFAULT 5.00,
      license_url VARCHAR(512),
      insurance_url VARCHAR(512),
      revenue_lic_url VARCHAR(512)
    );
  `);

  await dbClient.query(`
    CREATE TABLE IF NOT EXISTS platform_vehicles (
      id SERIAL PRIMARY KEY,
      driver_id INTEGER REFERENCES platform_users(id) ON DELETE CASCADE,
      license_plate VARCHAR(30) UNIQUE NOT NULL,
      make VARCHAR(50) NOT NULL,
      model VARCHAR(50) NOT NULL,
      year INTEGER NOT NULL,
      color VARCHAR(30) NOT NULL,
      category VARCHAR(20) NOT NULL DEFAULT 'SEDAN',
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      rejection_reason TEXT DEFAULT NULL,
      interior_url VARCHAR(512),
      exterior_url VARCHAR(512)
    );
  `);

  // Indexing for lookup speed
  await dbClient.query(`CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);`);
  await dbClient.query(`CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON admin_audit_logs(admin_id);`);

  // Seed default admin in PG
  await dbClient.query(`
    INSERT INTO admins (first_name, last_name, email, password_hash, role, mfa_enabled)
    VALUES ('Super', 'Admin', 'admin@govelox.com', '$2a$10$tjgurByKuxvZke8KPcYFvumEAV5oj12eT9JaP.wquLUbJYM7zRLVm', 'Super Admin', FALSE)
    ON CONFLICT (email) DO NOTHING;
  `);
}

// Database Interfaces
export async function findAdminByEmail(email) {
  if (dbType === 'mongo') {
    return await MongoAdmin.findOne({ email: email.toLowerCase() });
  } else if (dbType === 'postgres') {
    const res = await dbClient.query('SELECT * FROM admins WHERE LOWER(email) = LOWER($1)', [email]);
    return res.rows[0] || null;
  } else {
    return mockData.admins.find(a => a.email.toLowerCase() === email.toLowerCase()) || null;
  }
}

export async function findAdminById(id) {
  if (dbType === 'mongo') {
    return await MongoAdmin.findById(id);
  } else if (dbType === 'postgres') {
    const res = await dbClient.query('SELECT * FROM admins WHERE id = $1', [id]);
    return res.rows[0] || null;
  } else {
    return mockData.admins.find(a => a.id === Number(id)) || null;
  }
}

export async function createAdmin(adminData) {
  if (dbType === 'mongo') {
    return await MongoAdmin.create(adminData);
  } else if (dbType === 'postgres') {
    const { first_name, last_name, email, password_hash, role, mfa_enabled } = adminData;
    const res = await dbClient.query(
      `INSERT INTO admins (first_name, last_name, email, password_hash, role, mfa_enabled) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [first_name, last_name, email, password_hash, role, mfa_enabled || false]
    );
    return res.rows[0];
  } else {
    const newAdmin = {
      id: mockData.admins.length + 1,
      first_name: adminData.first_name,
      last_name: adminData.last_name,
      email: adminData.email,
      password_hash: adminData.password_hash,
      role: adminData.role || 'Administrator',
      mfa_secret: adminData.mfa_secret || null,
      mfa_enabled: adminData.mfa_enabled || false,
      reset_token: null,
      reset_token_expiry: null
    };
    mockData.admins.push(newAdmin);
    saveMockDb();
    return newAdmin;
  }
}

export async function saveAdminResetToken(email, token, expiry) {
  if (dbType === 'mongo') {
    await MongoAdmin.updateOne(
      { email: email.toLowerCase() },
      { $set: { reset_token: token, reset_token_expiry: expiry } }
    );
  } else if (dbType === 'postgres') {
    await dbClient.query(
      'UPDATE admins SET reset_token = $1, reset_token_expiry = $2 WHERE LOWER(email) = LOWER($3)',
      [token, expiry, email]
    );
  } else {
    const admin = mockData.admins.find(a => a.email.toLowerCase() === email.toLowerCase());
    if (admin) {
      admin.reset_token = token;
      admin.reset_token_expiry = expiry.toISOString();
      saveMockDb();
    }
  }
}

export async function updateAdminPassword(email, newPasswordHash) {
  if (dbType === 'mongo') {
    await MongoAdmin.updateOne(
      { email: email.toLowerCase() },
      { $set: { password_hash: newPasswordHash, reset_token: null, reset_token_expiry: null } }
    );
  } else if (dbType === 'postgres') {
    await dbClient.query(
      'UPDATE admins SET password_hash = $1, reset_token = NULL, reset_token_expiry = NULL WHERE LOWER(email) = LOWER($2)',
      [newPasswordHash, email]
    );
  } else {
    const admin = mockData.admins.find(a => a.email.toLowerCase() === email.toLowerCase());
    if (admin) {
      admin.password_hash = newPasswordHash;
      admin.reset_token = null;
      admin.reset_token_expiry = null;
      saveMockDb();
    }
  }
}

export async function updateAdminMfa(adminId, mfaSecret, mfaEnabled) {
  if (dbType === 'mongo') {
    await MongoAdmin.updateOne(
      { _id: adminId },
      { $set: { mfa_secret: mfaSecret, mfa_enabled: mfaEnabled } }
    );
  } else if (dbType === 'postgres') {
    await dbClient.query(
      'UPDATE admins SET mfa_secret = $1, mfa_enabled = $2 WHERE id = $3',
      [mfaSecret, mfaEnabled, adminId]
    );
  } else {
    const admin = mockData.admins.find(a => a.id === Number(adminId));
    if (admin) {
      admin.mfa_secret = mfaSecret;
      admin.mfa_enabled = mfaEnabled;
      saveMockDb();
    }
  }
}

export async function createAuditLog(adminId, adminEmail, action, details, ipAddress, userAgent) {
  if (dbType === 'mongo') {
    await MongoAuditLog.create({
      admin_id: adminId,
      admin_email: adminEmail,
      action,
      details,
      ip_address: ipAddress,
      user_agent: userAgent
    });
  } else if (dbType === 'postgres') {
    await dbClient.query(
      `INSERT INTO admin_audit_logs (admin_id, action, details, ip_address, user_agent) 
       VALUES ($1, $2, $3, $4, $5)`,
      [adminId || null, action, details, ipAddress, userAgent]
    );
  } else {
    const log = {
      id: mockData.audit_logs.length + 1,
      admin_id: adminId,
      admin_email: adminEmail,
      action,
      details,
      ip_address: ipAddress,
      user_agent: userAgent,
      created_at: new Date().toISOString()
    };
    mockData.audit_logs.push(log);
    saveMockDb();
  }
}

export async function fetchAuditLogs() {
  if (dbType === 'mongo') {
    return await MongoAuditLog.find().sort({ created_at: -1 }).limit(100);
  } else if (dbType === 'postgres') {
    const res = await dbClient.query(`
      SELECT l.*, a.email as admin_email 
      FROM admin_audit_logs l 
      LEFT JOIN admins a ON l.admin_id = a.id 
      ORDER BY l.created_at DESC 
      LIMIT 100
    `);
    return res.rows;
  } else {
    return [...mockData.audit_logs].reverse();
  }
}

export async function createLoginHistory(email, ipAddress, userAgent, status) {
  if (dbType === 'mongo') {
    await MongoLoginHistory.create({
      email,
      ip_address: ipAddress,
      user_agent: userAgent,
      status
    });
  } else if (dbType === 'postgres') {
    await dbClient.query(
      `INSERT INTO admin_login_history (email, ip_address, user_agent, status) 
       VALUES ($1, $2, $3, $4)`,
      [email, ipAddress, userAgent, status]
    );
  } else {
    const hist = {
      id: mockData.login_history.length + 1,
      email,
      ip_address: ipAddress,
      user_agent: userAgent,
      status,
      attempt_time: new Date().toISOString()
    };
    mockData.login_history.push(hist);
    saveMockDb();
  }
}

export async function fetchLoginHistory() {
  if (dbType === 'mongo') {
    return await MongoLoginHistory.find().sort({ attempt_time: -1 }).limit(100);
  } else if (dbType === 'postgres') {
    const res = await dbClient.query(`
      SELECT * FROM admin_login_history 
      ORDER BY attempt_time DESC 
      LIMIT 100
    `);
    return res.rows;
  } else {
    return [...mockData.login_history].reverse();
  }
}

export async function fetchAdmins() {
  if (dbType === 'mongo') {
    return await MongoAdmin.find({}, { password_hash: 0 });
  } else if (dbType === 'postgres') {
    const res = await dbClient.query('SELECT id, first_name, last_name, email, role, mfa_enabled, created_at FROM admins');
    return res.rows;
  } else {
    return mockData.admins.map(({ password_hash, ...rest }) => rest);
  }
}

export async function updateAdminRole(adminId, newRole) {
  if (dbType === 'mongo') {
    await MongoAdmin.updateOne({ _id: adminId }, { $set: { role: newRole } });
  } else if (dbType === 'postgres') {
    await dbClient.query('UPDATE admins SET role = $1 WHERE id = $2', [newRole, adminId]);
  } else {
    const admin = mockData.admins.find(a => a.id === Number(adminId));
    if (admin) {
      admin.role = newRole;
      saveMockDb();
    }
  }
}

export async function deleteAdmin(adminId) {
  if (dbType === 'mongo') {
    await MongoAdmin.deleteOne({ _id: adminId });
  } else if (dbType === 'postgres') {
    await dbClient.query('DELETE FROM admins WHERE id = $1', [adminId]);
  } else {
    mockData.admins = mockData.admins.filter(a => a.id !== Number(adminId));
    saveMockDb();
  }
}

export async function fetchDashboardStats() {
  if (dbType === 'postgres') {
    try {
      const usersRes = await dbClient.query("SELECT COUNT(*) FROM platform_users WHERE role = 'PASSENGER'").catch(() => ({ rows: [{ count: 12450 }] }));
      const driversRes = await dbClient.query("SELECT COUNT(*) FROM platform_drivers").catch(() => ({ rows: [{ count: 1840 }] }));
      const vehiclesRes = await dbClient.query("SELECT COUNT(*) FROM platform_vehicles").catch(() => ({ rows: [{ count: 1620 }] }));
      
      return {
        total_users: parseInt(usersRes.rows[0].count),
        total_drivers: parseInt(driversRes.rows[0].count),
        total_vehicles: parseInt(vehiclesRes.rows[0].count),
        todays_rides: 342,
        revenue_summary: {
          today: 124500,
          weekly: 845000,
          monthly: 3250000,
          currency: 'LKR'
        },
        active_drivers: mockData.dashboard.active_drivers,
        pending_vehicle_approvals: mockData.dashboard.pending_vehicle_approvals,
        recent_activities: mockData.dashboard.recent_activities
      };
    } catch (e) {
      return mockData.dashboard;
    }
  } else if (dbType === 'mongo') {
    try {
      const usersCount = await MongoUserPassenger.countDocuments({ role: 'PASSENGER' });
      const driversCount = await MongoDriver.countDocuments();
      const vehiclesCount = await MongoVehicle.countDocuments();
      return {
        ...mockData.dashboard,
        total_users: usersCount || 12450,
        total_drivers: driversCount || 1840,
        total_vehicles: vehiclesCount || 1620
      };
    } catch (e) {
      return mockData.dashboard;
    }
  }
  
  // For mock mode, count dynamically
  const passengers = mockData.users.filter(u => u.role === 'PASSENGER' && u.status !== 'DELETED');
  const drivers = mockData.drivers.filter(d => d.verification_status !== 'BLOCKED');
  const pendingVehicles = mockData.vehicles.filter(v => v.status === 'PENDING');
  return {
    ...mockData.dashboard,
    total_users: passengers.length,
    total_drivers: drivers.length,
    total_vehicles: mockData.vehicles.length,
    pending_vehicle_approvals: pendingVehicles.length
  };
}

// User (Passenger) Management Queries
export async function fetchPassengers(search = '', status = 'ALL', page = 1, limit = 10) {
  if (dbType === 'mongo') {
    const query = { role: 'PASSENGER', status: { $ne: 'DELETED' } };
    if (status !== 'ALL') query.status = status;
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { first_name: searchRegex },
        { last_name: searchRegex },
        { email: searchRegex },
        { phone_number: searchRegex }
      ];
    }
    const total = await MongoUserPassenger.countDocuments(query);
    const passengers = await MongoUserPassenger.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });
    return { passengers, total, pages: Math.ceil(total / limit) };
  } else if (dbType === 'postgres') {
    let queryStr = "SELECT * FROM platform_users WHERE role = 'PASSENGER' AND status != 'DELETED'";
    const params = [];
    let paramIndex = 1;

    if (status !== 'ALL') {
      queryStr += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    if (search) {
      queryStr += ` AND (first_name ILIKE $${paramIndex} OR last_name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR phone_number ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    const countRes = await dbClient.query(`SELECT COUNT(*) FROM (${queryStr}) as cnt`, params);
    const total = parseInt(countRes.rows[0].count);

    queryStr += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, (page - 1) * limit);

    const res = await dbClient.query(queryStr, params);
    return { passengers: res.rows, total, pages: Math.ceil(total / limit) };
  } else {
    // Mock database logic
    let list = mockData.users.filter(u => u.role === 'PASSENGER' && u.status !== 'DELETED');

    if (status !== 'ALL') {
      list = list.filter(u => u.status === status);
    }
    if (search) {
      const term = search.toLowerCase();
      list = list.filter(
        u =>
          u.first_name.toLowerCase().includes(term) ||
          u.last_name.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term) ||
          u.phone_number.toLowerCase().includes(term)
      );
    }

    const total = list.length;
    const offset = (page - 1) * limit;
    const paginated = list.slice(offset, offset + limit);
    return { passengers: paginated, total, pages: Math.ceil(total / limit) };
  }
}

export async function findPassengerById(id) {
  if (dbType === 'mongo') {
    return await MongoUserPassenger.findById(id);
  } else if (dbType === 'postgres') {
    const res = await dbClient.query('SELECT * FROM platform_users WHERE id = $1', [id]);
    return res.rows[0] || null;
  } else {
    return mockData.users.find(u => u.id === Number(id)) || null;
  }
}

export async function updatePassenger(id, data) {
  if (dbType === 'mongo') {
    return await MongoUserPassenger.findByIdAndUpdate(id, { $set: data }, { new: true });
  } else if (dbType === 'postgres') {
    const { first_name, last_name, email, phone_number } = data;
    const res = await dbClient.query(
      'UPDATE platform_users SET first_name = $1, last_name = $2, email = $3, phone_number = $4 WHERE id = $5 RETURNING *',
      [first_name, last_name, email, phone_number, id]
    );
    return res.rows[0];
  } else {
    const user = mockData.users.find(u => u.id === Number(id));
    if (user) {
      user.first_name = data.first_name;
      user.last_name = data.last_name;
      user.email = data.email;
      user.phone_number = data.phone_number;
      saveMockDb();
    }
    return user;
  }
}

export async function suspendPassenger(id) {
  if (dbType === 'mongo') {
    const passenger = await MongoUserPassenger.findById(id);
    if (!passenger) return null;
    passenger.status = passenger.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    await passenger.save();
    return passenger;
  } else if (dbType === 'postgres') {
    const passengerRes = await dbClient.query('SELECT status FROM platform_users WHERE id = $1', [id]);
    if (passengerRes.rows.length === 0) return null;
    const newStatus = passengerRes.rows[0].status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const res = await dbClient.query('UPDATE platform_users SET status = $1 WHERE id = $2 RETURNING *', [newStatus, id]);
    return res.rows[0];
  } else {
    const user = mockData.users.find(u => u.id === Number(id));
    if (user) {
      user.status = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      saveMockDb();
    }
    return user;
  }
}

export async function deletePassenger(id) {
  if (dbType === 'mongo') {
    return await MongoUserPassenger.findByIdAndUpdate(id, { $set: { status: 'DELETED' } }, { new: true });
  } else if (dbType === 'postgres') {
    const res = await dbClient.query("UPDATE platform_users SET status = 'DELETED' WHERE id = $1 RETURNING *", [id]);
    return res.rows[0];
  } else {
    const user = mockData.users.find(u => u.id === Number(id));
    if (user) {
      user.status = 'DELETED';
      saveMockDb();
    }
    return user;
  }
}

// Driver Management Queries
export async function fetchDrivers(search = '', onlineStatus = 'ALL', verificationStatus = 'ALL', page = 1, limit = 10) {
  if (dbType === 'mongo') {
    const userQuery = { role: 'DRIVER', status: { $ne: 'DELETED' } };
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      userQuery.$or = [
        { first_name: searchRegex },
        { last_name: searchRegex },
        { email: searchRegex },
        { phone_number: searchRegex }
      ];
    }
    const driversUsers = await MongoUserPassenger.find(userQuery);
    const userIds = driversUsers.map(u => u._id);

    const driverQuery = { user_id: { $in: userIds } };
    if (onlineStatus !== 'ALL') driverQuery.is_online = onlineStatus === 'ONLINE';
    if (verificationStatus !== 'ALL') driverQuery.verification_status = verificationStatus;

    const total = await MongoDriver.countDocuments(driverQuery);
    const driverProfiles = await MongoDriver.find(driverQuery)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('user_id');

    const list = driverProfiles.map(dp => {
      const u = dp.user_id;
      return {
        id: dp.driver_id || dp._id,
        user_id: u?._id,
        first_name: u?.first_name || 'Deleted',
        last_name: u?.last_name || 'User',
        email: u?.email || '',
        phone_number: u?.phone_number || '',
        license_number: dp.license_number,
        is_online: dp.is_online,
        verification_status: dp.verification_status,
        rating: dp.rating
      };
    });

    return { drivers: list, total, pages: Math.ceil(total / limit) };
  } else if (dbType === 'postgres') {
    let queryStr = `
      SELECT pd.*, pu.first_name, pu.last_name, pu.email, pu.phone_number 
      FROM platform_drivers pd 
      JOIN platform_users pu ON pd.user_id = pu.id 
      WHERE pu.status != 'DELETED'
    `;
    const params = [];
    let paramIndex = 1;

    if (onlineStatus !== 'ALL') {
      queryStr += ` AND pd.is_online = $${paramIndex}`;
      params.push(onlineStatus === 'ONLINE');
      paramIndex++;
    }
    if (verificationStatus !== 'ALL') {
      queryStr += ` AND pd.verification_status = $${paramIndex}`;
      params.push(verificationStatus);
      paramIndex++;
    }
    if (search) {
      queryStr += ` AND (pu.first_name ILIKE $${paramIndex} OR pu.last_name ILIKE $${paramIndex} OR pu.email ILIKE $${paramIndex} OR pu.phone_number ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    const countRes = await dbClient.query(`SELECT COUNT(*) FROM (${queryStr}) as cnt`, params);
    const total = parseInt(countRes.rows[0].count);

    queryStr += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, (page - 1) * limit);

    const res = await dbClient.query(queryStr, params);
    return { drivers: res.rows, total, pages: Math.ceil(total / limit) };
  } else {
    // Mock database logic
    let driverUsers = mockData.users.filter(u => u.role === 'DRIVER' && u.status !== 'DELETED');
    
    let list = driverUsers.map(u => {
      const profile = mockData.drivers.find(d => d.driver_id === u.id) || {
        license_number: 'PENDING',
        is_online: false,
        verification_status: 'PENDING',
        rating: 5.0,
        documents: { license_url: '', insurance_url: '', revenue_lic_url: '' }
      };

      return {
        id: u.id,
        user_id: u.id,
        first_name: u.first_name,
        last_name: u.last_name,
        email: u.email,
        phone_number: u.phone_number,
        license_number: profile.license_number,
        is_online: profile.is_online,
        verification_status: profile.verification_status,
        rating: profile.rating
      };
    });

    if (onlineStatus !== 'ALL') {
      const wantOnline = onlineStatus === 'ONLINE';
      list = list.filter(d => d.is_online === wantOnline);
    }
    if (verificationStatus !== 'ALL') {
      list = list.filter(d => d.verification_status === verificationStatus);
    }
    if (search) {
      const term = search.toLowerCase();
      list = list.filter(
        d =>
          d.first_name.toLowerCase().includes(term) ||
          d.last_name.toLowerCase().includes(term) ||
          d.email.toLowerCase().includes(term) ||
          d.phone_number.toLowerCase().includes(term)
      );
    }

    const total = list.length;
    const offset = (page - 1) * limit;
    const paginated = list.slice(offset, offset + limit);
    return { drivers: paginated, total, pages: Math.ceil(total / limit) };
  }
}

export async function findDriverById(id) {
  if (dbType === 'mongo') {
    const dp = await MongoDriver.findOne({ $or: [{ driver_id: id }, { _id: id }] }).populate('user_id');
    if (!dp) return null;
    const vehicle = await MongoVehicle.findOne({ driver_id: dp.user_id });
    const u = dp.user_id;
    return {
      id: dp.driver_id || dp._id,
      first_name: u?.first_name || '',
      last_name: u?.last_name || '',
      email: u?.email || '',
      phone_number: u?.phone_number || '',
      license_number: dp.license_number,
      is_online: dp.is_online,
      verification_status: dp.verification_status,
      rating: dp.rating,
      documents: dp.documents,
      vehicle: vehicle || null
    };
  } else if (dbType === 'postgres') {
    const driverRes = await dbClient.query(`
      SELECT pd.*, pu.first_name, pu.last_name, pu.email, pu.phone_number 
      FROM platform_drivers pd 
      JOIN platform_users pu ON pd.user_id = pu.id 
      WHERE pd.id = $1 OR pd.user_id = $1
    `, [id]);
    if (driverRes.rows.length === 0) return null;
    
    const driver = driverRes.rows[0];
    const vehicleRes = await dbClient.query('SELECT * FROM platform_vehicles WHERE driver_id = $1', [driver.user_id]);
    
    return {
      id: driver.id,
      first_name: driver.first_name,
      last_name: driver.last_name,
      email: driver.email,
      phone_number: driver.phone_number,
      license_number: driver.license_number,
      is_online: driver.is_online,
      verification_status: driver.verification_status,
      rating: parseFloat(driver.rating),
      documents: {
        license_url: driver.license_url,
        insurance_url: driver.insurance_url,
        revenue_lic_url: driver.revenue_lic_url
      },
      vehicle: vehicleRes.rows[0] || null
    };
  } else {
    // Mock
    const user = mockData.users.find(u => u.id === Number(id));
    if (!user) return null;
    
    const profile = mockData.drivers.find(d => d.driver_id === user.id) || {
      driver_id: user.id,
      license_number: 'N/A',
      is_online: false,
      verification_status: 'PENDING',
      rating: 5.0,
      documents: { license_url: '', insurance_url: '', revenue_lic_url: '' }
    };

    const vehicle = mockData.vehicles.find(v => v.driver_id === user.id) || null;

    return {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone_number: user.phone_number,
      license_number: profile.license_number,
      is_online: profile.is_online,
      verification_status: profile.verification_status,
      rating: profile.rating,
      documents: profile.documents,
      vehicle
    };
  }
}

export async function verifyDriver(id, status) {
  if (dbType === 'mongo') {
    const dp = await MongoDriver.findOneAndUpdate(
      { $or: [{ driver_id: id }, { _id: id }] },
      { $set: { verification_status: status } },
      { new: true }
    );
    return dp;
  } else if (dbType === 'postgres') {
    const res = await dbClient.query(
      'UPDATE platform_drivers SET verification_status = $1 WHERE id = $2 OR user_id = $2 RETURNING *',
      [status, id]
    );
    return res.rows[0];
  } else {
    const profile = mockData.drivers.find(d => d.driver_id === Number(id));
    if (profile) {
      profile.verification_status = status;
      saveMockDb();
    }
    return profile;
  }
}

export async function updateDriverStatus(id, status) {
  // Sets suspended or blocked
  if (dbType === 'mongo') {
    const dp = await MongoDriver.findOneAndUpdate(
      { $or: [{ driver_id: id }, { _id: id }] },
      { $set: { verification_status: status } },
      { new: true }
    );
    if (dp && (status === 'SUSPENDED' || status === 'BLOCKED')) {
      await MongoUserPassenger.findByIdAndUpdate(dp.user_id, { $set: { status: 'SUSPENDED' } });
    } else if (dp && status === 'APPROVED') {
      await MongoUserPassenger.findByIdAndUpdate(dp.user_id, { $set: { status: 'ACTIVE' } });
    }
    return dp;
  } else if (dbType === 'postgres') {
    const res = await dbClient.query(
      'UPDATE platform_drivers SET verification_status = $1 WHERE id = $2 OR user_id = $2 RETURNING *',
      [status, id]
    );
    if (res.rows.length > 0) {
      const driver = res.rows[0];
      const userStatus = (status === 'SUSPENDED' || status === 'BLOCKED') ? 'SUSPENDED' : 'ACTIVE';
      await dbClient.query('UPDATE platform_users SET status = $1 WHERE id = $2', [userStatus, driver.user_id]);
    }
    return res.rows[0];
  } else {
    const profile = mockData.drivers.find(d => d.driver_id === Number(id));
    if (profile) {
      profile.verification_status = status;
      const user = mockData.users.find(u => u.id === Number(id));
      if (user) {
        user.status = (status === 'SUSPENDED' || status === 'BLOCKED') ? 'SUSPENDED' : 'ACTIVE';
      }
      saveMockDb();
    }
    return profile;
  }
}

// Vehicle Vetting Queries
export async function fetchVehicles(status = 'ALL', page = 1, limit = 10) {
  if (dbType === 'mongo') {
    const query = {};
    if (status !== 'ALL') query.status = status;
    const total = await MongoVehicle.countDocuments(query);
    
    // In mongo, populate from passenger/driver schemas
    const vehiclesList = await MongoVehicle.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    const list = [];
    for (const v of vehiclesList) {
      const driverUser = await MongoUserPassenger.findById(v.driver_id);
      list.push({
        id: v._id,
        driver_id: v.driver_id,
        driver_name: driverUser ? `${driverUser.first_name} ${driverUser.last_name}` : 'Unknown Owner',
        license_plate: v.license_plate,
        make: v.make,
        model: v.model,
        year: v.year,
        color: v.color,
        category: v.category,
        status: v.status,
        rejection_reason: v.rejection_reason,
        images: v.images
      });
    }
    return { vehicles: list, total, pages: Math.ceil(total / limit) };
  } else if (dbType === 'postgres') {
    let queryStr = `
      SELECT pv.*, CONCAT(pu.first_name, ' ', pu.last_name) as driver_name 
      FROM platform_vehicles pv
      JOIN platform_users pu ON pv.driver_id = pu.id
    `;
    const params = [];
    let paramIndex = 1;
    if (status !== 'ALL') {
      queryStr += ` WHERE pv.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    const countRes = await dbClient.query(`SELECT COUNT(*) FROM (${queryStr}) as cnt`, params);
    const total = parseInt(countRes.rows[0].count);

    queryStr += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, (page - 1) * limit);

    const res = await dbClient.query(queryStr, params);
    const formatted = res.rows.map(r => ({
      id: r.id,
      driver_id: r.driver_id,
      driver_name: r.driver_name,
      license_plate: r.license_plate,
      make: r.make,
      model: r.model,
      year: r.year,
      color: r.color,
      category: r.category,
      status: r.status,
      rejection_reason: r.rejection_reason,
      images: {
        interior_url: r.interior_url,
        exterior_url: r.exterior_url
      }
    }));
    return { vehicles: formatted, total, pages: Math.ceil(total / limit) };
  } else {
    // Mock
    let list = [...mockData.vehicles];
    if (status !== 'ALL') {
      list = list.filter(v => v.status === status);
    }

    const formatted = list.map(v => {
      const driver = mockData.users.find(u => u.id === v.driver_id);
      return {
        ...v,
        driver_name: driver ? `${driver.first_name} ${driver.last_name}` : 'Unknown Owner'
      };
    });

    const total = formatted.length;
    const offset = (page - 1) * limit;
    const paginated = formatted.slice(offset, offset + limit);
    return { vehicles: paginated, total, pages: Math.ceil(total / limit) };
  }
}

export async function approveVehicle(id) {
  if (dbType === 'mongo') {
    const vehicle = await MongoVehicle.findByIdAndUpdate(id, { $set: { status: 'APPROVED', rejection_reason: null } }, { new: true });
    if (vehicle) {
      // Approve driver profile too
      await MongoDriver.findOneAndUpdate({ user_id: vehicle.driver_id }, { $set: { verification_status: 'APPROVED' } });
    }
    return vehicle;
  } else if (dbType === 'postgres') {
    const res = await dbClient.query("UPDATE platform_vehicles SET status = 'APPROVED', rejection_reason = NULL WHERE id = $1 RETURNING *", [id]);
    if (res.rows.length > 0) {
      const vehicle = res.rows[0];
      await dbClient.query("UPDATE platform_drivers SET verification_status = 'APPROVED' WHERE user_id = $1", [vehicle.driver_id]);
    }
    return res.rows[0];
  } else {
    const vehicle = mockData.vehicles.find(v => v.id === Number(id));
    if (vehicle) {
      vehicle.status = 'APPROVED';
      vehicle.rejection_reason = null;
      // Approve driver profile
      const driver = mockData.drivers.find(d => d.driver_id === vehicle.driver_id);
      if (driver) {
        driver.verification_status = 'APPROVED';
      }
      saveMockDb();
    }
    return vehicle;
  }
}

// ─── Customer Support Module: CRUD Functions ─────────────────────────────────

// --- Complaints ---
export async function fetchComplaints(search = '', status = 'ALL', priority = 'ALL', page = 1, limit = 10) {
  let list = [...(mockData.complaints || [])];
  if (status !== 'ALL') list = list.filter(c => c.status === status);
  if (priority !== 'ALL') list = list.filter(c => c.priority === priority);
  if (search) {
    const term = search.toLowerCase();
    list = list.filter(c =>
      c.ticket_no.toLowerCase().includes(term) ||
      c.user_name.toLowerCase().includes(term) ||
      c.subject.toLowerCase().includes(term) ||
      c.category.toLowerCase().includes(term)
    );
  }
  list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const total = list.length;
  const paginated = list.slice((page - 1) * limit, page * limit);
  return { complaints: paginated, total, pages: Math.ceil(total / limit) || 1 };
}

export async function findComplaintById(id) {
  return (mockData.complaints || []).find(c => c.id === Number(id)) || null;
}

export async function assignComplaint(id, assigned_to) {
  const complaint = (mockData.complaints || []).find(c => c.id === Number(id));
  if (complaint) {
    complaint.assigned_to = assigned_to;
    complaint.status = 'ASSIGNED';
    saveMockDb();
  }
  return complaint;
}

export async function updateComplaintStatus(id, status) {
  const complaint = (mockData.complaints || []).find(c => c.id === Number(id));
  if (complaint) {
    complaint.status = status;
    saveMockDb();
  }
  return complaint;
}

export async function addComplaintReply(id, admin_name, message) {
  const complaint = (mockData.complaints || []).find(c => c.id === Number(id));
  if (complaint) {
    const reply = { id: Date.now(), admin_name, message, created_at: new Date().toISOString() };
    complaint.replies = complaint.replies || [];
    complaint.replies.push(reply);
    if (complaint.status === 'OPEN') complaint.status = 'IN_PROGRESS';
    saveMockDb();
  }
  return complaint;
}

export async function closeComplaint(id) {
  const complaint = (mockData.complaints || []).find(c => c.id === Number(id));
  if (complaint) {
    complaint.status = 'CLOSED';
    saveMockDb();
  }
  return complaint;
}

// --- Support Tickets ---
export async function fetchSupportTickets(search = '', status = 'ALL', category = 'ALL', page = 1, limit = 10) {
  let list = [...(mockData.support_tickets || [])];
  if (status !== 'ALL') list = list.filter(t => t.status === status);
  if (category !== 'ALL') list = list.filter(t => t.category === category);
  if (search) {
    const term = search.toLowerCase();
    list = list.filter(t =>
      t.ticket_no.toLowerCase().includes(term) ||
      t.user_name.toLowerCase().includes(term) ||
      t.subject.toLowerCase().includes(term)
    );
  }
  list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const total = list.length;
  const paginated = list.slice((page - 1) * limit, page * limit);
  return { tickets: paginated, total, pages: Math.ceil(total / limit) || 1 };
}

export async function findSupportTicketById(id) {
  return (mockData.support_tickets || []).find(t => t.id === Number(id)) || null;
}

export async function updateSupportTicketStatus(id, status) {
  const ticket = (mockData.support_tickets || []).find(t => t.id === Number(id));
  if (ticket) {
    ticket.status = status;
    saveMockDb();
  }
  return ticket;
}

// --- FAQs ---
export async function fetchFaqs(search = '', category = 'ALL', is_published = 'ALL') {
  let list = [...(mockData.faqs || [])];
  if (category !== 'ALL') list = list.filter(f => f.category === category);
  if (is_published !== 'ALL') list = list.filter(f => f.is_published === (is_published === 'true'));
  if (search) {
    const term = search.toLowerCase();
    list = list.filter(f => f.question.toLowerCase().includes(term) || f.answer.toLowerCase().includes(term));
  }
  list.sort((a, b) => a.order - b.order);
  return list;
}

export async function createFaq(data) {
  const maxId = Math.max(0, ...(mockData.faqs || []).map(f => f.id));
  const maxOrder = Math.max(0, ...(mockData.faqs || []).map(f => f.order));
  const faq = { id: maxId + 1, ...data, order: data.order || maxOrder + 1, created_at: new Date().toISOString() };
  mockData.faqs = mockData.faqs || [];
  mockData.faqs.push(faq);
  saveMockDb();
  return faq;
}

export async function updateFaq(id, data) {
  const faq = (mockData.faqs || []).find(f => f.id === Number(id));
  if (faq) {
    Object.assign(faq, data);
    saveMockDb();
  }
  return faq;
}

export async function deleteFaq(id) {
  const idx = (mockData.faqs || []).findIndex(f => f.id === Number(id));
  if (idx !== -1) {
    const removed = mockData.faqs.splice(idx, 1)[0];
    saveMockDb();
    return removed;
  }
  return null;
}

// --- Notifications ---
export async function fetchNotifications() {
  const list = [...(mockData.notifications || [])];
  return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function createNotification(data) {
  const maxId = Math.max(0, ...(mockData.notifications || []).map(n => n.id));
  const notification = { id: maxId + 1, ...data, is_read: false, created_at: new Date().toISOString() };
  mockData.notifications = mockData.notifications || [];
  mockData.notifications.unshift(notification);
  saveMockDb();
  return notification;
}

export async function markNotificationRead(id) {
  const notification = (mockData.notifications || []).find(n => n.id === Number(id));
  if (notification) {
    notification.is_read = true;
    saveMockDb();
  }
  return notification;
}

// --- Coupons ---
export async function fetchCoupons(search = '', status = 'ALL', type = 'ALL', page = 1, limit = 10) {
  let list = [...(mockData.coupons || [])];
  if (status === 'ACTIVE') list = list.filter(c => c.is_active && !c.is_expired);
  else if (status === 'INACTIVE') list = list.filter(c => !c.is_active && !c.is_expired);
  else if (status === 'EXPIRED') list = list.filter(c => c.is_expired);
  if (type !== 'ALL') list = list.filter(c => c.type === type);
  if (search) {
    const term = search.toLowerCase();
    list = list.filter(c => c.code.toLowerCase().includes(term) || (c.description && c.description.toLowerCase().includes(term)));
  }
  list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const total = list.length;
  const paginated = list.slice((page - 1) * limit, page * limit);
  return { coupons: paginated, total, pages: Math.ceil(total / limit) || 1 };
}

export async function createCoupon(data) {
  const existing = (mockData.coupons || []).find(c => c.code === data.code.toUpperCase());
  if (existing) throw new Error('Coupon code already exists.');
  const maxId = Math.max(0, ...(mockData.coupons || []).map(c => c.id));
  const coupon = { id: maxId + 1, ...data, code: data.code.toUpperCase(), used_count: 0, is_active: true, is_expired: false, created_at: new Date().toISOString() };
  mockData.coupons = mockData.coupons || [];
  mockData.coupons.push(coupon);
  saveMockDb();
  return coupon;
}

export async function updateCoupon(id, data) {
  const coupon = (mockData.coupons || []).find(c => c.id === Number(id));
  if (coupon) {
    if (data.code) data.code = data.code.toUpperCase();
    Object.assign(coupon, data);
    saveMockDb();
  }
  return coupon;
}

export async function deleteCoupon(id) {
  const idx = (mockData.coupons || []).findIndex(c => c.id === Number(id));
  if (idx !== -1) {
    const removed = mockData.coupons.splice(idx, 1)[0];
    saveMockDb();
    return removed;
  }
  return null;
}

export async function activateCoupon(id) {
  const coupon = (mockData.coupons || []).find(c => c.id === Number(id));
  if (coupon) { coupon.is_active = true; coupon.is_expired = false; saveMockDb(); }
  return coupon;
}

export async function expireCoupon(id) {
  const coupon = (mockData.coupons || []).find(c => c.id === Number(id));
  if (coupon) { coupon.is_active = false; coupon.is_expired = true; saveMockDb(); }
  return coupon;
}

// --- Promotions ---
export async function fetchBanners() { return mockData.promotions?.banners || []; }
export async function createBanner(data) {
  const maxId = Math.max(0, ...(mockData.promotions.banners || []).map(b => b.id));
  const banner = { id: maxId + 1, ...data, is_active: true, created_at: new Date().toISOString() };
  mockData.promotions.banners.push(banner); saveMockDb(); return banner;
}
export async function updateBanner(id, data) {
  const banner = (mockData.promotions?.banners || []).find(b => b.id === Number(id));
  if (banner) { Object.assign(banner, data); saveMockDb(); } return banner;
}
export async function deleteBanner(id) {
  const idx = (mockData.promotions?.banners || []).findIndex(b => b.id === Number(id));
  if (idx !== -1) { const r = mockData.promotions.banners.splice(idx, 1)[0]; saveMockDb(); return r; } return null;
}

export async function fetchCampaigns() { return mockData.promotions?.campaigns || []; }
export async function createCampaign(data) {
  const maxId = Math.max(0, ...(mockData.promotions.campaigns || []).map(c => c.id));
  const campaign = { id: maxId + 1, ...data, spent: 0, impressions: 0, conversions: 0, created_at: new Date().toISOString() };
  mockData.promotions.campaigns.push(campaign); saveMockDb(); return campaign;
}
export async function updateCampaign(id, data) {
  const campaign = (mockData.promotions?.campaigns || []).find(c => c.id === Number(id));
  if (campaign) { Object.assign(campaign, data); saveMockDb(); } return campaign;
}
export async function deleteCampaign(id) {
  const idx = (mockData.promotions?.campaigns || []).findIndex(c => c.id === Number(id));
  if (idx !== -1) { const r = mockData.promotions.campaigns.splice(idx, 1)[0]; saveMockDb(); return r; } return null;
}

export async function fetchPushNotifications() { return mockData.promotions?.push_notifications || []; }
export async function createPushNotification(data) {
  const maxId = Math.max(0, ...(mockData.promotions.push_notifications || []).map(n => n.id));
  const notif = { id: maxId + 1, ...data, status: 'SENT', sent_count: data.target === 'ALL_USERS' ? 12450 : 0, created_at: new Date().toISOString() };
  mockData.promotions.push_notifications.unshift(notif); saveMockDb(); return notif;
}
export async function deletePushNotification(id) {
  const idx = (mockData.promotions?.push_notifications || []).findIndex(n => n.id === Number(id));
  if (idx !== -1) { const r = mockData.promotions.push_notifications.splice(idx, 1)[0]; saveMockDb(); return r; } return null;
}

export async function fetchOffers() { return mockData.promotions?.offers || []; }
export async function createOffer(data) {
  const maxId = Math.max(0, ...(mockData.promotions.offers || []).map(o => o.id));
  const offer = { id: maxId + 1, ...data, created_at: new Date().toISOString() };
  mockData.promotions.offers.push(offer); saveMockDb(); return offer;
}
export async function updateOffer(id, data) {
  const offer = (mockData.promotions?.offers || []).find(o => o.id === Number(id));
  if (offer) { Object.assign(offer, data); saveMockDb(); } return offer;
}
export async function deleteOffer(id) {
  const idx = (mockData.promotions?.offers || []).findIndex(o => o.id === Number(id));
  if (idx !== -1) { const r = mockData.promotions.offers.splice(idx, 1)[0]; saveMockDb(); return r; } return null;
}

export async function rejectVehicle(id, reason) {
  if (dbType === 'mongo') {
    const vehicle = await MongoVehicle.findByIdAndUpdate(id, { $set: { status: 'REJECTED', rejection_reason: reason } }, { new: true });
    if (vehicle) {
      await MongoDriver.findOneAndUpdate({ user_id: vehicle.driver_id }, { $set: { verification_status: 'REJECTED' } });
    }
    return vehicle;
  } else if (dbType === 'postgres') {
    const res = await dbClient.query(
      "UPDATE platform_vehicles SET status = 'REJECTED', rejection_reason = $1 WHERE id = $2 RETURNING *",
      [reason, id]
    );
    if (res.rows.length > 0) {
      const vehicle = res.rows[0];
      await dbClient.query("UPDATE platform_drivers SET verification_status = 'REJECTED' WHERE user_id = $1", [vehicle.driver_id]);
    }
    return res.rows[0];
  } else {
    const vehicle = mockData.vehicles.find(v => v.id === Number(id));
    if (vehicle) {
      vehicle.status = 'REJECTED';
      vehicle.rejection_reason = reason;
      const driver = mockData.drivers.find(d => d.driver_id === vehicle.driver_id);
      if (driver) {
        driver.verification_status = 'REJECTED';
      }
      saveMockDb();
    }
    return vehicle;
  }
}

// ─── Finance & Analytics Module ────────────────────────

export async function fetchFinancialStats() {
  return mockData.finance_stats || {
    totalRevenue: 3450000,
    platformCommission: 690000,
    driverEarnings: 2760000,
    pendingPayouts: 142300,
    walletTransactions: 3120400
  };
}

export async function fetchTransactions(filters = {}) {
  return mockData.transactions || [
    { id: 'TXN-1001', date: new Date().toISOString(), type: 'WALLET_TOPUP', amount: 5000, status: 'COMPLETED', user: 'Kasun Perera', commission: 0 },
    { id: 'TXN-1002', date: new Date(Date.now() - 86400000).toISOString(), type: 'RIDE_PAYMENT', amount: 850, status: 'COMPLETED', user: 'Dilini Silva', commission: 170 },
    { id: 'TXN-1003', date: new Date(Date.now() - 86400000*2).toISOString(), type: 'DRIVER_PAYOUT', amount: 15000, status: 'PENDING', driver: 'Amara Silva', commission: 0 },
    { id: 'TXN-1004', date: new Date(Date.now() - 86400000*3).toISOString(), type: 'REFUND', amount: 450, status: 'COMPLETED', user: 'Nimal Fernando', commission: 0 },
  ];
}

export async function processRefund(transactionId) {
  return { success: true, transactionId, status: 'REFUNDED' };
}

export async function fetchAnalyticsData(timeframe = 'monthly') {
  return mockData.analytics || {
    revenue: [
      { name: 'Jan', value: 400000 },
      { name: 'Feb', value: 300000 },
      { name: 'Mar', value: 200000 },
      { name: 'Apr', value: 278000 },
      { name: 'May', value: 189000 },
      { name: 'Jun', value: 239000 },
      { name: 'Jul', value: 349000 },
    ],
    rideAnalytics: [
      { name: 'Mini', rides: 400 },
      { name: 'Sedan', rides: 300 },
      { name: 'Luxury', rides: 200 },
      { name: 'TukTuk', rides: 800 },
    ],
    userGrowth: [
      { name: 'Jan', users: 1000 },
      { name: 'Feb', users: 1500 },
      { name: 'Mar', users: 2000 },
      { name: 'Apr', users: 2800 },
      { name: 'May', users: 3500 },
      { name: 'Jun', users: 4200 },
      { name: 'Jul', users: 5000 },
    ]
  };
}

export async function fetchReportData(type) {
  if (type === 'driver') {
    return [
      { Driver: 'Amara Silva', Rides: 120, Earnings: 85000, Rating: 4.8 },
      { Driver: 'Sunil Cooray', Rides: 95, Earnings: 60000, Rating: 4.5 },
    ];
  }
  return [
    { Date: '2026-07-01', Revenue: 15000, Rides: 45, ActiveDrivers: 12 },
    { Date: '2026-07-02', Revenue: 18000, Rides: 50, ActiveDrivers: 15 },
    { Date: '2026-07-03', Revenue: 12000, Rides: 35, ActiveDrivers: 10 },
    { Date: '2026-07-04', Revenue: 22000, Rides: 65, ActiveDrivers: 18 },
  ];
}
