import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

import {
    initDatabase,
    findAdminByEmail,
    findAdminById,
    createAdmin,
    saveAdminResetToken,
    updateAdminPassword,
    updateAdminMfa,
    createAuditLog,
    fetchAuditLogs,
    createLoginHistory,
    fetchLoginHistory,
    fetchAdmins,
    updateAdminRole,
    deleteAdmin,
    fetchDashboardStats
} from './database/db.js';

import {
    comparePassword,
    hashPassword,
    generateAccessToken,
    generateRefreshToken,
    authenticateToken,
    verifyTOTP,
    generateMfaSecret,
    blacklistRefreshToken,
    isRefreshTokenBlacklisted
} from './security/auth.js';

import {
    requireRole,
    requirePermission,
    ROLES,
    PERMISSIONS
} from './security/rbac.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet());
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Friendly root endpoint for the backend API
app.get('/', (req, res) => {
    res.json({
        status: 'active',
        message: 'GoVeloX Administrative Security Gateway is operational.',
        frontend_url: 'http://localhost:5173'
    });
});


// Global Rate Limiter
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { error_code: 'SEC_ERR_429', message: 'Too many requests. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api/', generalLimiter);

// Stricter Rate Limiter for Authentication routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 login/auth requests per windowMs
    message: { error_code: 'SEC_ERR_401', message: 'Too many login attempts. Please retry in 15 minutes.' },
    standardHeaders: true,
    legacyHeaders: false
});

// Admin login route
app.post('/api/admin/login', authLimiter, async (req, res) => {
    const { email, password, otp_code } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Unknown';

    if (!email || !password) {
        return res.status(400).json({ error_code: 'VAL_ERR_001', message: 'Email and password are required.' });
    }

    try {
        const admin = await findAdminByEmail(email);

        if (!admin) {
            await createLoginHistory(email, ipAddress, userAgent, 'FAILED_USER_NOT_FOUND');
            return res.status(401).json({ error_code: 'AUTH_ERR_003', message: 'Invalid email or password.' });
        }

        const isMatch = await comparePassword(password, admin.password_hash);
        if (!isMatch) {
            await createLoginHistory(email, ipAddress, userAgent, 'FAILED_INVALID_PASSWORD');
            return res.status(401).json({ error_code: 'AUTH_ERR_003', message: 'Invalid email or password.' });
        }

        // MFA check
        if (admin.mfa_enabled) {
            if (!otp_code) {
                return res.status(200).json({
                    mfa_required: true,
                    message: 'MFA verification required to complete login.'
                });
            }

            const isMfaValid = verifyTOTP(otp_code, admin.mfa_secret);
            if (!isMfaValid) {
                await createLoginHistory(email, ipAddress, userAgent, 'FAILED_INVALID_MFA');
                return res.status(401).json({ error_code: 'AUTH_ERR_004', message: 'Invalid MFA verification code.' });
            }
        }

        // Generate tokens
        const accessToken = generateAccessToken(admin);
        const refreshToken = generateRefreshToken(admin);

        // Record successful login
        await createLoginHistory(email, ipAddress, userAgent, 'SUCCESS');
        await createAuditLog(
            admin.id || admin._id,
            admin.email,
            'LOGIN',
            'Admin authenticated successfully' + (admin.mfa_enabled ? ' with MFA' : ''),
            ipAddress,
            userAgent
        );

        return res.status(200).json({
            access_token: accessToken,
            refresh_token: refreshToken,
            user: {
                id: admin.id || admin._id,
                first_name: admin.first_name,
                last_name: admin.last_name,
                email: admin.email,
                role: admin.role,
                mfa_enabled: admin.mfa_enabled
            }
        });

    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Internal system error during login.' });
    }
});

// Refresh token route
app.post('/api/admin/token/refresh', async (req, res) => {
    const { refresh_token } = req.body;

    if (!refresh_token) {
        return res.status(400).json({ error_code: 'VAL_ERR_002', message: 'Refresh token is required.' });
    }

    if (isRefreshTokenBlacklisted(refresh_token)) {
        return res.status(403).json({ error_code: 'AUTH_ERR_006', message: 'Token is blacklisted.' });
    }

    try {
        const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET || 'govelox_admin_refresh_secret_key_456');
        
        // Fetch fresh user record
        const admin = await findAdminById(decoded.id);
        if (!admin) {
            return res.status(403).json({ error_code: 'AUTH_ERR_007', message: 'User session no longer valid.' });
        }

        const accessToken = generateAccessToken(admin);
        return res.status(200).json({ access_token: accessToken });
    } catch (err) {
        return res.status(403).json({ error_code: 'AUTH_ERR_005', message: 'Refresh token is invalid or expired.' });
    }
});

// Admin logout
app.post('/api/admin/logout', async (req, res) => {
    const { refresh_token } = req.body;
    if (refresh_token) {
        blacklistRefreshToken(refresh_token);
    }
    return res.status(200).json({ message: 'Logged out successfully.' });
});

// Forgot password route
app.post('/api/admin/forgot-password', authLimiter, async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error_code: 'VAL_ERR_003', message: 'Email address is required.' });
    }

    try {
        const admin = await findAdminByEmail(email);
        if (!admin) {
            // Mitigate user enumeration attacks: return generic success even if user not found
            return res.status(200).json({ message: 'If the email matches a registered administrator account, a recovery token has been sent.' });
        }

        // Generate reset token and 1-hour expiry
        const token = crypto.randomBytes(32).toString('hex');
        const expiry = new Date(Date.now() + 3600000); // 1 hour

        await saveAdminResetToken(admin.email, token, expiry);
        
        // Log auditing details
        await createAuditLog(
            admin.id || admin._id,
            admin.email,
            'PASSWORD_RESET_REQUEST',
            `Password reset token generated. Expiry: ${expiry.toISOString()}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        // Under production, send email. For development, we return token to client for ease of testing
        console.log(`[RECOVERY EMAIL] Password reset token for ${email}: ${token}`);
        console.log(`[RECOVERY URL] http://localhost:5173/reset-password?token=${token}`);

        return res.status(200).json({
            message: 'If the email matches a registered administrator account, a recovery token has been sent.',
            // Return token in dev mock mode to enable direct testing
            dev_token: token
        });
    } catch (err) {
        console.error('Forgot password error:', err);
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Internal error handling reset request.' });
    }
});

// Reset password route
app.post('/api/admin/reset-password', authLimiter, async (req, res) => {
    const { token, new_password } = req.body;
    if (!token || !new_password) {
        return res.status(400).json({ error_code: 'VAL_ERR_004', message: 'Token and new password are required.' });
    }

    if (new_password.length < 8) {
        return res.status(400).json({ error_code: 'VAL_ERR_005', message: 'Password must be at least 8 characters long.' });
    }

    try {
        // Find admin with this token. Since we don't have token index in custom mocks, we find all admins and match
        const admins = await fetchAdmins();
        let matchedAdmin = null;

        for (const a of admins) {
            // Fetch detailed record (including secret tokens)
            const fullAdmin = await findAdminById(a.id);
            if (fullAdmin && fullAdmin.reset_token === token) {
                matchedAdmin = fullAdmin;
                break;
            }
        }

        if (!matchedAdmin) {
            return res.status(400).json({ error_code: 'AUTH_ERR_008', message: 'Reset token is invalid or has already been used.' });
        }

        const expiry = new Date(matchedAdmin.reset_token_expiry);
        if (expiry < new Date()) {
            return res.status(400).json({ error_code: 'AUTH_ERR_009', message: 'Reset token has expired.' });
        }

        const newHash = await hashPassword(new_password);
        await updateAdminPassword(matchedAdmin.email, newHash);

        await createAuditLog(
            matchedAdmin.id || matchedAdmin._id,
            matchedAdmin.email,
            'PASSWORD_RESET_SUCCESS',
            'Password successfully updated using reset token.',
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.status(200).json({ message: 'Password has been reset successfully.' });
    } catch (err) {
        console.error('Reset password error:', err);
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Internal error resetting password.' });
    }
});

// Setup MFA endpoints (Auth required)
app.post('/api/admin/mfa/setup', authenticateToken, async (req, res) => {
    try {
        const adminId = req.admin.id;
        const admin = await findAdminById(adminId);

        if (!admin) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Admin not found.' });
        }

        // Generate base32 secret
        const secret = generateMfaSecret();
        const otpauthUrl = `otpauth://totp/GoVeloX:${admin.email}?secret=${secret}&issuer=GoVeloX`;

        // Temporarily store secret on the session/DB. We don't enable mfa_enabled until verified.
        await updateAdminMfa(adminId, secret, false);

        await createAuditLog(
            adminId,
            admin.email,
            'MFA_SETUP_INIT',
            'Initiated MFA configuration setup.',
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        // We return secret and URI. The frontend can use a public QR renderer or display the secret
        return res.status(200).json({
            secret,
            otpauth_url: otpauthUrl,
            qr_code_url: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpauthUrl)}`
        });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Internal error generating MFA secrets.' });
    }
});

// Verify & Activate MFA
app.post('/api/admin/mfa/verify', authenticateToken, async (req, res) => {
    const { otp_code } = req.body;
    if (!otp_code) {
        return res.status(400).json({ error_code: 'VAL_ERR_006', message: 'MFA OTP verification code is required.' });
    }

    try {
        const adminId = req.admin.id;
        const admin = await findAdminById(adminId);

        if (!admin || !admin.mfa_secret) {
            return res.status(400).json({ error_code: 'MFA_ERR_001', message: 'MFA is not initiated for this account.' });
        }

        const isVerified = verifyTOTP(otp_code, admin.mfa_secret);
        if (!isVerified) {
            return res.status(400).json({ error_code: 'MFA_ERR_002', message: 'Invalid verification code.' });
        }

        // Enable MFA
        await updateAdminMfa(adminId, admin.mfa_secret, true);

        await createAuditLog(
            adminId,
            admin.email,
            'MFA_ENABLED',
            'Multi-Factor Authentication enabled successfully.',
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.status(200).json({ message: 'Multi-Factor Authentication activated.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Internal error verifying MFA.' });
    }
});

// Disable MFA
app.post('/api/admin/mfa/disable', authenticateToken, async (req, res) => {
    const { otp_code } = req.body;
    if (!otp_code) {
        return res.status(400).json({ error_code: 'VAL_ERR_006', message: 'MFA OTP verification code is required to disable.' });
    }

    try {
        const adminId = req.admin.id;
        const admin = await findAdminById(adminId);

        if (!admin || !admin.mfa_enabled) {
            return res.status(400).json({ error_code: 'MFA_ERR_003', message: 'MFA is not enabled.' });
        }

        const isVerified = verifyTOTP(otp_code, admin.mfa_secret);
        if (!isVerified) {
            return res.status(400).json({ error_code: 'MFA_ERR_002', message: 'Invalid verification code.' });
        }

        await updateAdminMfa(adminId, null, false);

        await createAuditLog(
            adminId,
            admin.email,
            'MFA_DISABLED',
            'Multi-Factor Authentication disabled.',
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.status(200).json({ message: 'Multi-Factor Authentication disabled successfully.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Internal error disabling MFA.' });
    }
});

// Get active profile endpoint
app.get('/api/admin/me', authenticateToken, async (req, res) => {
    try {
        const admin = await findAdminById(req.admin.id);
        if (!admin) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Administrator profile not found.' });
        }

        return res.json({
            id: admin.id || admin._id,
            first_name: admin.first_name,
            last_name: admin.last_name,
            email: admin.email,
            role: admin.role,
            mfa_enabled: admin.mfa_enabled
        });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Internal error retrieving profile.' });
    }
});

// Dashboard Stats endpoint (RBAC Guarded)
app.get('/api/admin/dashboard/stats', authenticateToken, requirePermission(PERMISSIONS.VIEW_DASHBOARD), async (req, res) => {
    try {
        const stats = await fetchDashboardStats();
        return res.json(stats);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve operational metrics.' });
    }
});

// Audit Logs (RBAC Super Admin guarded)
app.get('/api/admin/audit-logs', authenticateToken, requirePermission(PERMISSIONS.VIEW_AUDIT_LOGS), async (req, res) => {
    try {
        const logs = await fetchAuditLogs();
        return res.json(logs);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve audit logs.' });
    }
});

// Login History
app.get('/api/admin/login-history', authenticateToken, async (req, res) => {
    try {
        const history = await fetchLoginHistory();
        return res.json(history);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve login history.' });
    }
});

// Manage Admin accounts (Super Admin ONLY)
app.get('/api/admin/accounts', authenticateToken, requireRole([ROLES.SUPER_ADMIN]), async (req, res) => {
    try {
        const admins = await fetchAdmins();
        return res.json(admins);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to list administrators.' });
    }
});

app.post('/api/admin/accounts', authenticateToken, requireRole([ROLES.SUPER_ADMIN]), async (req, res) => {
    const { first_name, last_name, email, password, role } = req.body;
    if (!first_name || !last_name || !email || !password || !role) {
        return res.status(400).json({ error_code: 'VAL_ERR_007', message: 'All registration parameters are required.' });
    }

    try {
        const exists = await findAdminByEmail(email);
        if (exists) {
            return res.status(400).json({ error_code: 'VAL_ERR_008', message: 'Email address already registered.' });
        }

        const hashed = await hashPassword(password);
        const newAdmin = await createAdmin({
            first_name,
            last_name,
            email,
            password_hash: hashed,
            role,
            mfa_enabled: false
        });

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'ADMIN_CREATION',
            `Created administrator account: ${email} with role: ${role}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.status(201).json({
            id: newAdmin.id || newAdmin._id,
            first_name: newAdmin.first_name,
            last_name: newAdmin.last_name,
            email: newAdmin.email,
            role: newAdmin.role
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to register administrator.' });
    }
});

app.put('/api/admin/accounts/:id/role', authenticateToken, requireRole([ROLES.SUPER_ADMIN]), async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !Object.values(ROLES).includes(role)) {
        return res.status(400).json({ error_code: 'VAL_ERR_009', message: 'A valid role is required.' });
    }

    try {
        const admin = await findAdminById(id);
        if (!admin) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Administrator not found.' });
        }

        await updateAdminRole(id, role);

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'ADMIN_ROLE_CHANGE',
            `Updated administrator ${admin.email} role to: ${role}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json({ message: `Administrator role updated to ${role}` });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update role.' });
    }
});

app.delete('/api/admin/accounts/:id', authenticateToken, requireRole([ROLES.SUPER_ADMIN]), async (req, res) => {
    const { id } = req.params;

    if (Number(id) === Number(req.admin.id) || id === req.admin.id) {
        return res.status(400).json({ error_code: 'VAL_ERR_010', message: 'Cannot delete your own active administrator account.' });
    }

    try {
        const admin = await findAdminById(id);
        if (!admin) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Administrator not found.' });
        }

        await deleteAdmin(id);

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'ADMIN_DELETION',
            `Deleted administrator account: ${admin.email}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json({ message: 'Administrator account deleted.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete account.' });
    }
});

// Start server
app.listen(PORT, async () => {
    await initDatabase();
    console.log(`Server is running on http://localhost:${PORT}`);
});
