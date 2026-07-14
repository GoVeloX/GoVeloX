-- Schema for GoVeloX Admin Operations

CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Administrator', -- 'Super Admin', 'Administrator', 'Customer Support', 'Finance Manager'
    mfa_secret VARCHAR(128),
    mfa_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for lookup speed
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON admin_audit_logs(admin_id);

-- Seed an admin account (email: admin@govelox.com, password: admin123, role: Super Admin)
-- Password hash generated using bcrypt with salt factor 10 for 'admin123'
INSERT INTO admins (first_name, last_name, email, password_hash, role, mfa_enabled)
VALUES ('Super', 'Admin', 'admin@govelox.com', '$2a$10$tjgurByKuxvZke8KPcYFvumEAV5oj12eT9JaP.wquLUbJYM7zRLVm', 'Super Admin', FALSE)
ON CONFLICT (email) DO NOTHING;
