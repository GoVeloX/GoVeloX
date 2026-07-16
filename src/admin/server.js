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
    fetchDashboardStats,
    fetchPassengers,
    findPassengerById,
    updatePassenger,
    suspendPassenger,
    deletePassenger,
    fetchDrivers,
    findDriverById,
    verifyDriver,
    updateDriverStatus,
    fetchVehicles,
    approveVehicle,
    rejectVehicle,
    // Customer Support Module
    fetchComplaints,
    findComplaintById,
    assignComplaint,
    updateComplaintStatus,
    addComplaintReply,
    closeComplaint,
    fetchSupportTickets,
    findSupportTicketById,
    updateSupportTicketStatus,
    fetchFaqs,
    createFaq,
    updateFaq,
    deleteFaq,
    fetchNotifications,
    createNotification,
    markNotificationRead,
    fetchCoupons,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    activateCoupon,
    expireCoupon,
    fetchBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    fetchCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    fetchPushNotifications,
    createPushNotification,
    deletePushNotification,
    fetchOffers,
    createOffer,
    updateOffer,
    deleteOffer,
    fetchFinancialStats,
    fetchTransactions,
    processRefund,
    fetchAnalyticsData,
    fetchReportData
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

// ==========================================
// USER (PASSENGER) MANAGEMENT ENDPOINTS
// ==========================================

app.get('/api/admin/users', authenticateToken, async (req, res) => {
    try {
        const search = req.query.search || '';
        const status = req.query.status || 'ALL';
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const result = await fetchPassengers(search, status, page, limit);
        return res.json(result);
    } catch (err) {
        console.error('Fetch users error:', err);
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve passenger records.' });
    }
});

app.get('/api/admin/users/:id', authenticateToken, async (req, res) => {
    try {
        const user = await findPassengerById(req.params.id);
        if (!user) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Passenger not found.' });
        }
        return res.json(user);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve passenger profile.' });
    }
});

app.put('/api/admin/users/:id', authenticateToken, async (req, res) => {
    // Read-only admin check
    if (req.admin.role === ROLES.READ_ONLY_ADMIN) {
        return res.status(403).json({ error_code: 'RBAC_ERR_003', message: 'Forbidden. Read-only Admin cannot modify records.' });
    }

    const { first_name, last_name, email, phone_number } = req.body;
    if (!first_name || !last_name || !email || !phone_number) {
        return res.status(400).json({ error_code: 'VAL_ERR_007', message: 'All profile parameters are required.' });
    }

    try {
        const updated = await updatePassenger(req.params.id, { first_name, last_name, email, phone_number });
        if (!updated) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Passenger not found.' });
        }

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'USER_UPDATE',
            `Updated profile for passenger ${email} (${first_name} ${last_name})`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json(updated);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update passenger record.' });
    }
});

app.post('/api/admin/users/:id/suspend', authenticateToken, async (req, res) => {
    if (req.admin.role === ROLES.READ_ONLY_ADMIN) {
        return res.status(403).json({ error_code: 'RBAC_ERR_003', message: 'Forbidden. Read-only Admin cannot suspend accounts.' });
    }

    try {
        const updated = await suspendPassenger(req.params.id);
        if (!updated) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Passenger not found.' });
        }

        const actionText = updated.status === 'SUSPENDED' ? 'SUSPEND' : 'UNSUSPEND';

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            `USER_${actionText}`,
            `${actionText === 'SUSPEND' ? 'Suspended' : 'Unsuspended'} passenger account ${updated.email}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json(updated);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to alter suspension status.' });
    }
});

app.delete('/api/admin/users/:id', authenticateToken, async (req, res) => {
    if (req.admin.role === ROLES.READ_ONLY_ADMIN) {
        return res.status(403).json({ error_code: 'RBAC_ERR_003', message: 'Forbidden. Read-only Admin cannot delete accounts.' });
    }

    try {
        const deleted = await deletePassenger(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error_code: 'USER_ERR_001', message: 'Passenger not found.' });
        }

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'USER_DELETION',
            `Soft deleted passenger account ${deleted.email}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json({ message: 'Passenger record soft-deleted successfully.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete passenger.' });
    }
});


// ==========================================
// DRIVER MANAGEMENT ENDPOINTS
// ==========================================

app.get('/api/admin/drivers', authenticateToken, async (req, res) => {
    try {
        const search = req.query.search || '';
        const onlineStatus = req.query.online_status || 'ALL';
        const verificationStatus = req.query.verification_status || 'ALL';
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const result = await fetchDrivers(search, onlineStatus, verificationStatus, page, limit);
        return res.json(result);
    } catch (err) {
        console.error('Fetch drivers error:', err);
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve driver records.' });
    }
});

app.get('/api/admin/drivers/:id', authenticateToken, async (req, res) => {
    try {
        const driver = await findDriverById(req.params.id);
        if (!driver) {
            return res.status(404).json({ error_code: 'USER_ERR_002', message: 'Driver not found.' });
        }
        return res.json(driver);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve driver profile.' });
    }
});

app.post('/api/admin/drivers/:id/verify', authenticateToken, async (req, res) => {
    if (req.admin.role === ROLES.READ_ONLY_ADMIN) {
        return res.status(403).json({ error_code: 'RBAC_ERR_003', message: 'Forbidden. Read-only Admin cannot verify drivers.' });
    }

    const { status } = req.body; // 'APPROVED' or 'REJECTED'
    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
        return res.status(400).json({ error_code: 'VAL_ERR_009', message: 'A valid verification status is required.' });
    }

    try {
        const verified = await verifyDriver(req.params.id, status);
        if (!verified) {
            return res.status(404).json({ error_code: 'USER_ERR_002', message: 'Driver profile not found.' });
        }

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'DRIVER_VERIFICATION',
            `Set verification status for driver ID ${req.params.id} to: ${status}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json({ message: `Driver verification status set to ${status}.` });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to submit verification status.' });
    }
});

app.post('/api/admin/drivers/:id/status', authenticateToken, async (req, res) => {
    if (req.admin.role === ROLES.READ_ONLY_ADMIN) {
        return res.status(403).json({ error_code: 'RBAC_ERR_003', message: 'Forbidden. Read-only Admin cannot modify driver status.' });
    }

    const { status } = req.body; // 'SUSPENDED' or 'BLOCKED' or 'APPROVED' (Unblock)
    if (!status || !['APPROVED', 'SUSPENDED', 'BLOCKED'].includes(status)) {
        return res.status(400).json({ error_code: 'VAL_ERR_009', message: 'A valid status is required.' });
    }

    try {
        const updated = await updateDriverStatus(req.params.id, status);
        if (!updated) {
            return res.status(404).json({ error_code: 'USER_ERR_002', message: 'Driver profile not found.' });
        }

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            `DRIVER_${status}`,
            `Set status for driver ID ${req.params.id} to: ${status}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json({ message: `Driver status updated to ${status}.` });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update driver status.' });
    }
});


// ==========================================
// VEHICLE VETTING & APPROVAL ENDPOINTS
// ==========================================

app.get('/api/admin/vehicles', authenticateToken, async (req, res) => {
    try {
        const status = req.query.status || 'ALL';
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const result = await fetchVehicles(status, page, limit);
        return res.json(result);
    } catch (err) {
        console.error('Fetch vehicles error:', err);
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve vehicle records.' });
    }
});

app.post('/api/admin/vehicles/:id/approve', authenticateToken, async (req, res) => {
    if (req.admin.role === ROLES.READ_ONLY_ADMIN) {
        return res.status(403).json({ error_code: 'RBAC_ERR_003', message: 'Forbidden. Read-only Admin cannot approve vehicles.' });
    }

    try {
        const approved = await approveVehicle(req.params.id);
        if (!approved) {
            return res.status(404).json({ error_code: 'USER_ERR_003', message: 'Vehicle not found.' });
        }

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'VEHICLE_APPROVAL',
            `Approved vehicle plate: ${approved.license_plate} for driver ID ${approved.driver_id}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json({ message: 'Vehicle approved and active on platform.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to approve vehicle.' });
    }
});

app.post('/api/admin/vehicles/:id/reject', authenticateToken, async (req, res) => {
    if (req.admin.role === ROLES.READ_ONLY_ADMIN) {
        return res.status(403).json({ error_code: 'RBAC_ERR_003', message: 'Forbidden. Read-only Admin cannot reject vehicles.' });
    }

    const { reason } = req.body;
    if (!reason) {
        return res.status(400).json({ error_code: 'VAL_ERR_011', message: 'A rejection reason explanation is required.' });
    }

    try {
        const rejected = await rejectVehicle(req.params.id, reason);
        if (!rejected) {
            return res.status(404).json({ error_code: 'USER_ERR_003', message: 'Vehicle not found.' });
        }

        await createAuditLog(
            req.admin.id,
            req.admin.email,
            'VEHICLE_REJECTION',
            `Rejected vehicle plate: ${rejected.license_plate} for driver ID ${rejected.driver_id}. Reason: ${reason}`,
            req.ip || '127.0.0.1',
            req.headers['user-agent'] || 'Unknown'
        );

        return res.json({ message: 'Vehicle rejected.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to reject vehicle.' });
    }
});

app.get('/api/admin/vehicles/history', authenticateToken, async (req, res) => {
    try {
        // Fetches all approved/rejected vehicles as history
        const approved = await fetchVehicles('APPROVED', 1, 100);
        const rejected = await fetchVehicles('REJECTED', 1, 100);
        const list = [...approved.vehicles, ...rejected.vehicles].sort((a, b) => b.id - a.id);
        return res.json(list);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to retrieve approval logs.' });
    }
});


// ═══════════════════════════════════════════════════════════════════════════
//  CUSTOMER SUPPORT MODULE — API ROUTES
// ═══════════════════════════════════════════════════════════════════════════

// ─── COMPLAINTS ──────────────────────────────────────────────────────────────

app.get('/api/admin/complaints', authenticateToken, async (req, res) => {
    const { search = '', status = 'ALL', priority = 'ALL', page = 1, limit = 10 } = req.query;
    try {
        const data = await fetchComplaints(search, status, priority, Number(page), Number(limit));
        return res.json(data);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch complaints.' });
    }
});

app.get('/api/admin/complaints/:id', authenticateToken, async (req, res) => {
    try {
        const complaint = await findComplaintById(req.params.id);
        if (!complaint) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Complaint not found.' });
        return res.json(complaint);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch complaint.' });
    }
});

app.post('/api/admin/complaints/:id/assign', authenticateToken, async (req, res) => {
    const { assigned_to } = req.body;
    if (!assigned_to) return res.status(400).json({ error_code: 'VAL_ERR', message: 'assigned_to is required.' });
    try {
        const complaint = await assignComplaint(req.params.id, assigned_to);
        if (!complaint) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Complaint not found.' });
        await createAuditLog(req.admin.id, req.admin.email, 'COMPLAINT_ASSIGNED', `Complaint ${complaint.ticket_no} assigned to ${assigned_to}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.json({ message: 'Complaint assigned.', complaint });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to assign complaint.' });
    }
});

app.put('/api/admin/complaints/:id/status', authenticateToken, async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!status || !validStatuses.includes(status)) return res.status(400).json({ error_code: 'VAL_ERR', message: `status must be one of: ${validStatuses.join(', ')}` });
    try {
        const complaint = await updateComplaintStatus(req.params.id, status);
        if (!complaint) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Complaint not found.' });
        await createAuditLog(req.admin.id, req.admin.email, 'COMPLAINT_STATUS_UPDATED', `Complaint ${complaint.ticket_no} status changed to ${status}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.json({ message: 'Status updated.', complaint });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update complaint status.' });
    }
});

app.post('/api/admin/complaints/:id/reply', authenticateToken, async (req, res) => {
    const { message } = req.body;
    if (!message || !message.trim()) return res.status(400).json({ error_code: 'VAL_ERR', message: 'Reply message is required.' });
    try {
        const admin_name = `${req.admin.first_name || ''} ${req.admin.last_name || ''}`.trim() || req.admin.email;
        const complaint = await addComplaintReply(req.params.id, admin_name, message.trim());
        if (!complaint) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Complaint not found.' });
        return res.json({ message: 'Reply added.', complaint });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to add reply.' });
    }
});

app.post('/api/admin/complaints/:id/close', authenticateToken, async (req, res) => {
    try {
        const complaint = await closeComplaint(req.params.id);
        if (!complaint) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Complaint not found.' });
        await createAuditLog(req.admin.id, req.admin.email, 'COMPLAINT_CLOSED', `Complaint ${complaint.ticket_no} closed.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.json({ message: 'Complaint closed.', complaint });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to close complaint.' });
    }
});

// ─── SUPPORT TICKETS ──────────────────────────────────────────────────────────

app.get('/api/admin/support/tickets', authenticateToken, async (req, res) => {
    const { search = '', status = 'ALL', category = 'ALL', page = 1, limit = 10 } = req.query;
    try {
        const data = await fetchSupportTickets(search, status, category, Number(page), Number(limit));
        return res.json(data);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch support tickets.' });
    }
});

app.get('/api/admin/support/tickets/:id', authenticateToken, async (req, res) => {
    try {
        const ticket = await findSupportTicketById(req.params.id);
        if (!ticket) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Ticket not found.' });
        return res.json(ticket);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch ticket.' });
    }
});

app.put('/api/admin/support/tickets/:id/status', authenticateToken, async (req, res) => {
    const { status } = req.body;
    const valid = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!status || !valid.includes(status)) return res.status(400).json({ error_code: 'VAL_ERR', message: `status must be one of: ${valid.join(', ')}` });
    try {
        const ticket = await updateSupportTicketStatus(req.params.id, status);
        if (!ticket) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Ticket not found.' });
        return res.json({ message: 'Ticket status updated.', ticket });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update ticket.' });
    }
});

// ─── FAQs ──────────────────────────────────────────────────────────────────────

app.get('/api/admin/support/faqs', authenticateToken, async (req, res) => {
    const { search = '', category = 'ALL', is_published = 'ALL' } = req.query;
    try {
        const faqs = await fetchFaqs(search, category, is_published);
        return res.json(faqs);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch FAQs.' });
    }
});

app.post('/api/admin/support/faqs', authenticateToken, async (req, res) => {
    const { question, answer, category, is_published } = req.body;
    if (!question || !answer || !category) return res.status(400).json({ error_code: 'VAL_ERR', message: 'question, answer, and category are required.' });
    try {
        const faq = await createFaq({ question: question.trim(), answer: answer.trim(), category, is_published: is_published ?? true });
        await createAuditLog(req.admin.id, req.admin.email, 'FAQ_CREATED', `FAQ created: "${question.substring(0, 50)}..."`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.status(201).json(faq);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to create FAQ.' });
    }
});

app.put('/api/admin/support/faqs/:id', authenticateToken, async (req, res) => {
    try {
        const faq = await updateFaq(req.params.id, req.body);
        if (!faq) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'FAQ not found.' });
        return res.json(faq);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update FAQ.' });
    }
});

app.delete('/api/admin/support/faqs/:id', authenticateToken, async (req, res) => {
    try {
        const removed = await deleteFaq(req.params.id);
        if (!removed) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'FAQ not found.' });
        await createAuditLog(req.admin.id, req.admin.email, 'FAQ_DELETED', `FAQ deleted: ID ${req.params.id}`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.json({ message: 'FAQ deleted.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete FAQ.' });
    }
});

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────

app.get('/api/admin/support/notifications', authenticateToken, async (req, res) => {
    try {
        const notifications = await fetchNotifications();
        return res.json(notifications);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch notifications.' });
    }
});

app.post('/api/admin/support/notifications', authenticateToken, async (req, res) => {
    const { title, message, type, target } = req.body;
    if (!title || !message) return res.status(400).json({ error_code: 'VAL_ERR', message: 'title and message are required.' });
    try {
        const notification = await createNotification({ title, message, type: type || 'INFO', target: target || 'ALL', user_id: null });
        return res.status(201).json(notification);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to create notification.' });
    }
});

app.put('/api/admin/support/notifications/:id/read', authenticateToken, async (req, res) => {
    try {
        const notification = await markNotificationRead(req.params.id);
        if (!notification) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Notification not found.' });
        return res.json({ message: 'Marked as read.', notification });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to mark notification.' });
    }
});

// ─── COUPONS ──────────────────────────────────────────────────────────────────

app.get('/api/admin/coupons', authenticateToken, async (req, res) => {
    const { search = '', status = 'ALL', type = 'ALL', page = 1, limit = 10 } = req.query;
    try {
        const data = await fetchCoupons(search, status, type, Number(page), Number(limit));
        return res.json(data);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch coupons.' });
    }
});

app.post('/api/admin/coupons', authenticateToken, async (req, res) => {
    const { code, type, discount_value, min_order_value, max_discount, usage_limit, valid_from, valid_until, description } = req.body;
    if (!code || !type || discount_value === undefined || !usage_limit || !valid_from || !valid_until) {
        return res.status(400).json({ error_code: 'VAL_ERR', message: 'code, type, discount_value, usage_limit, valid_from, valid_until are required.' });
    }
    if (!['PERCENTAGE', 'FIXED'].includes(type)) {
        return res.status(400).json({ error_code: 'VAL_ERR', message: 'type must be PERCENTAGE or FIXED.' });
    }
    try {
        const coupon = await createCoupon({ code, type, discount_value: Number(discount_value), min_order_value: Number(min_order_value || 0), max_discount: Number(max_discount || discount_value), usage_limit: Number(usage_limit), valid_from, valid_until, description });
        await createAuditLog(req.admin.id, req.admin.email, 'COUPON_CREATED', `Coupon ${coupon.code} created with ${type === 'PERCENTAGE' ? discount_value + '%' : 'LKR ' + discount_value} discount.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.status(201).json(coupon);
    } catch (err) {
        if (err.message === 'Coupon code already exists.') return res.status(409).json({ error_code: 'CONFLICT', message: err.message });
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to create coupon.' });
    }
});

app.put('/api/admin/coupons/:id', authenticateToken, async (req, res) => {
    try {
        const coupon = await updateCoupon(req.params.id, req.body);
        if (!coupon) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Coupon not found.' });
        return res.json(coupon);
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update coupon.' });
    }
});

app.delete('/api/admin/coupons/:id', authenticateToken, async (req, res) => {
    try {
        const removed = await deleteCoupon(req.params.id);
        if (!removed) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Coupon not found.' });
        await createAuditLog(req.admin.id, req.admin.email, 'COUPON_DELETED', `Coupon ${removed.code} deleted.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.json({ message: 'Coupon deleted.' });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete coupon.' });
    }
});

app.post('/api/admin/coupons/:id/activate', authenticateToken, async (req, res) => {
    try {
        const coupon = await activateCoupon(req.params.id);
        if (!coupon) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Coupon not found.' });
        return res.json({ message: 'Coupon activated.', coupon });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to activate coupon.' });
    }
});

app.post('/api/admin/coupons/:id/expire', authenticateToken, async (req, res) => {
    try {
        const coupon = await expireCoupon(req.params.id);
        if (!coupon) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Coupon not found.' });
        await createAuditLog(req.admin.id, req.admin.email, 'COUPON_EXPIRED', `Coupon ${coupon.code} manually expired.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.json({ message: 'Coupon expired.', coupon });
    } catch (err) {
        return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to expire coupon.' });
    }
});

// ─── PROMOTIONS ───────────────────────────────────────────────────────────────

// Banners
app.get('/api/admin/promotions/banners', authenticateToken, async (req, res) => {
    try { return res.json(await fetchBanners()); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch banners.' }); }
});
app.post('/api/admin/promotions/banners', authenticateToken, async (req, res) => {
    const { title, subtitle, image_url, link_url, position } = req.body;
    if (!title || !image_url) return res.status(400).json({ error_code: 'VAL_ERR', message: 'title and image_url are required.' });
    try {
        const banner = await createBanner({ title, subtitle: subtitle || '', image_url, link_url: link_url || '', position: position || 'HOME_TOP' });
        await createAuditLog(req.admin.id, req.admin.email, 'BANNER_CREATED', `Banner "${title}" created.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.status(201).json(banner);
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to create banner.' }); }
});
app.put('/api/admin/promotions/banners/:id', authenticateToken, async (req, res) => {
    try {
        const banner = await updateBanner(req.params.id, req.body);
        if (!banner) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Banner not found.' });
        return res.json(banner);
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update banner.' }); }
});
app.delete('/api/admin/promotions/banners/:id', authenticateToken, async (req, res) => {
    try {
        const r = await deleteBanner(req.params.id);
        if (!r) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Banner not found.' });
        return res.json({ message: 'Banner deleted.' });
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete banner.' }); }
});

// Campaigns
app.get('/api/admin/promotions/campaigns', authenticateToken, async (req, res) => {
    try { return res.json(await fetchCampaigns()); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch campaigns.' }); }
});
app.post('/api/admin/promotions/campaigns', authenticateToken, async (req, res) => {
    const { name, description, budget, target_audience, status, start_date, end_date } = req.body;
    if (!name || !budget || !start_date || !end_date) return res.status(400).json({ error_code: 'VAL_ERR', message: 'name, budget, start_date, end_date are required.' });
    try {
        const campaign = await createCampaign({ name, description: description || '', budget: Number(budget), target_audience: target_audience || 'All Users', status: status || 'DRAFT', start_date, end_date });
        await createAuditLog(req.admin.id, req.admin.email, 'CAMPAIGN_CREATED', `Campaign "${name}" created.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.status(201).json(campaign);
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to create campaign.' }); }
});
app.put('/api/admin/promotions/campaigns/:id', authenticateToken, async (req, res) => {
    try {
        const campaign = await updateCampaign(req.params.id, req.body);
        if (!campaign) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Campaign not found.' });
        return res.json(campaign);
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update campaign.' }); }
});
app.delete('/api/admin/promotions/campaigns/:id', authenticateToken, async (req, res) => {
    try {
        const r = await deleteCampaign(req.params.id);
        if (!r) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Campaign not found.' });
        return res.json({ message: 'Campaign deleted.' });
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete campaign.' }); }
});

// Push Notifications
app.get('/api/admin/promotions/push-notifications', authenticateToken, async (req, res) => {
    try { return res.json(await fetchPushNotifications()); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch push notifications.' }); }
});
app.post('/api/admin/promotions/push-notifications', authenticateToken, async (req, res) => {
    const { title, body, target } = req.body;
    if (!title || !body || !target) return res.status(400).json({ error_code: 'VAL_ERR', message: 'title, body, and target are required.' });
    try {
        const notif = await createPushNotification({ title, body, target });
        await createAuditLog(req.admin.id, req.admin.email, 'PUSH_NOTIFICATION_SENT', `Push notification "${title}" sent to ${target}.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.status(201).json(notif);
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to send push notification.' }); }
});
app.delete('/api/admin/promotions/push-notifications/:id', authenticateToken, async (req, res) => {
    try {
        const r = await deletePushNotification(req.params.id);
        if (!r) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Push notification not found.' });
        return res.json({ message: 'Push notification deleted.' });
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete push notification.' }); }
});

// Promotional Offers
app.get('/api/admin/promotions/offers', authenticateToken, async (req, res) => {
    try { return res.json(await fetchOffers()); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch offers.' }); }
});
app.post('/api/admin/promotions/offers', authenticateToken, async (req, res) => {
    const { title, description, discount_type, discount_value, max_discount, applicable_to, valid_until } = req.body;
    if (!title || !discount_type || discount_value === undefined || !applicable_to || !valid_until) {
        return res.status(400).json({ error_code: 'VAL_ERR', message: 'title, discount_type, discount_value, applicable_to, valid_until are required.' });
    }
    try {
        const offer = await createOffer({ title, description: description || '', discount_type, discount_value: Number(discount_value), max_discount: max_discount ? Number(max_discount) : null, applicable_to, is_active: true, valid_until });
        await createAuditLog(req.admin.id, req.admin.email, 'OFFER_CREATED', `Promotional offer "${title}" created.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.status(201).json(offer);
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to create offer.' }); }
});
app.put('/api/admin/promotions/offers/:id', authenticateToken, async (req, res) => {
    try {
        const offer = await updateOffer(req.params.id, req.body);
        if (!offer) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Offer not found.' });
        return res.json(offer);
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to update offer.' }); }
});
app.delete('/api/admin/promotions/offers/:id', authenticateToken, async (req, res) => {
    try {
        const r = await deleteOffer(req.params.id);
        if (!r) return res.status(404).json({ error_code: 'NOT_FOUND', message: 'Offer not found.' });
        return res.json({ message: 'Offer deleted.' });
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to delete offer.' }); }
});

// --- Finance & Analytics ---
app.get('/api/finance/stats', authenticateToken, async (req, res) => {
    try { return res.json(await fetchFinancialStats()); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch financial stats.' }); }
});
app.get('/api/finance/transactions', authenticateToken, async (req, res) => {
    try { return res.json(await fetchTransactions(req.query)); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch transactions.' }); }
});
app.post('/api/finance/refund', authenticateToken, async (req, res) => {
    try { 
        const result = await processRefund(req.body.transactionId);
        await createAuditLog(req.admin.id, req.admin.email, 'REFUND_PROCESSED', `Refund processed for ${req.body.transactionId}.`, req.ip || '127.0.0.1', req.headers['user-agent'] || 'Unknown');
        return res.json(result); 
    } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to process refund.' }); }
});
app.get('/api/analytics/charts', authenticateToken, async (req, res) => {
    try { return res.json(await fetchAnalyticsData(req.query.timeframe)); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch analytics.' }); }
});
app.get('/api/reports/generate', authenticateToken, async (req, res) => {
    try { return res.json(await fetchReportData(req.query.type)); } catch (err) { return res.status(500).json({ error_code: 'SYS_ERR_500', message: 'Failed to fetch report data.' }); }
});

// Start server
app.listen(PORT, async () => {
    await initDatabase();
    console.log(`Server is running on http://localhost:${PORT}`);
});
