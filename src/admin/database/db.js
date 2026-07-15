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
      if (!mockData.users) {
        mockData.users = getInitialUsers();
        dirty = true;
      }
      if (!mockData.drivers) {
        mockData.drivers = getInitialDrivers();
        dirty = true;
      }
      if (!mockData.vehicles) {
        mockData.vehicles = getInitialVehicles();
        dirty = true;
      }
      if (dirty) {
        saveMockDb();
      }
    } else {
      mockData.users = getInitialUsers();
      mockData.drivers = getInitialDrivers();
      mockData.vehicles = getInitialVehicles();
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

