// Role Based Access Control Definitions

export const ROLES = {
    SUPER_ADMIN: 'Super Admin',
    ADMINISTRATOR: 'Administrator',
    CUSTOMER_SUPPORT: 'Customer Support',
    FINANCE_MANAGER: 'Finance Manager',
    READ_ONLY_ADMIN: 'Read-only Admin'
};

// Granular system permissions
export const PERMISSIONS = {
    // Dashboards
    VIEW_DASHBOARD: 'view_dashboard',
    
    // Core management
    MANAGE_USERS: 'manage_users',
    VIEW_USERS: 'view_users',
    
    MANAGE_DRIVERS: 'manage_drivers',
    VIEW_DRIVERS: 'view_drivers',
    
    MANAGE_VEHICLES: 'manage_vehicles',
    VIEW_VEHICLES: 'view_vehicles',
    
    // Finance management
    MANAGE_FINANCE: 'manage_finance',
    VIEW_FINANCE: 'view_finance',
    
    // Support & operations
    MANAGE_COMPLAINTS: 'manage_complaints',
    VIEW_COMPLAINTS: 'view_complaints',
    
    // Security & system administration
    MANAGE_RBAC: 'manage_rbac',
    VIEW_AUDIT_LOGS: 'view_audit_logs'
};

// Permissions assigned to each role
export const ROLE_PERMISSIONS = {
    [ROLES.SUPER_ADMIN]: [
        '*' // Special wildcard for unrestricted access
    ],
    
    [ROLES.ADMINISTRATOR]: [
        PERMISSIONS.VIEW_DASHBOARD,
        PERMISSIONS.VIEW_USERS,
        PERMISSIONS.MANAGE_USERS,
        PERMISSIONS.VIEW_DRIVERS,
        PERMISSIONS.MANAGE_DRIVERS,
        PERMISSIONS.VIEW_VEHICLES,
        PERMISSIONS.MANAGE_VEHICLES,
        PERMISSIONS.VIEW_FINANCE,
        PERMISSIONS.VIEW_COMPLAINTS,
        PERMISSIONS.MANAGE_COMPLAINTS
    ],
    
    [ROLES.CUSTOMER_SUPPORT]: [
        PERMISSIONS.VIEW_DASHBOARD,
        PERMISSIONS.VIEW_USERS,
        PERMISSIONS.VIEW_DRIVERS,
        PERMISSIONS.VIEW_VEHICLES,
        PERMISSIONS.VIEW_COMPLAINTS,
        PERMISSIONS.MANAGE_COMPLAINTS
    ],
    
    [ROLES.FINANCE_MANAGER]: [
        PERMISSIONS.VIEW_DASHBOARD,
        PERMISSIONS.VIEW_FINANCE,
        PERMISSIONS.MANAGE_FINANCE,
        PERMISSIONS.VIEW_USERS,
        PERMISSIONS.VIEW_DRIVERS,
        PERMISSIONS.VIEW_VEHICLES
    ],
    
    [ROLES.READ_ONLY_ADMIN]: [
        PERMISSIONS.VIEW_DASHBOARD,
        PERMISSIONS.VIEW_USERS,
        PERMISSIONS.VIEW_DRIVERS,
        PERMISSIONS.VIEW_VEHICLES,
        PERMISSIONS.VIEW_FINANCE,
        PERMISSIONS.VIEW_COMPLAINTS
    ]
};

/**
 * Checks if a specific role possesses a permission
 */
export function checkPermission(role, permission) {
    if (!role) return false;
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes('*') || permissions.includes(permission);
}

/**
 * Express middleware to restrict endpoints to specific administrator roles.
 */
export function requireRole(allowedRoles) {
    return (req, res, next) => {
        if (!req.admin) {
            return res.status(401).json({
                error_code: 'RBAC_ERR_001',
                message: 'Unauthorized. Administrator credentials missing.'
            });
        }

        const { role } = req.admin;

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({
                error_code: 'RBAC_ERR_002',
                message: `Forbidden. Role '${role}' does not have permission to perform this action.`
            });
        }

        next();
    };
}

/**
 * Express middleware to restrict endpoints to admin profiles possessing specific permissions.
 */
export function requirePermission(permission) {
    return (req, res, next) => {
        if (!req.admin) {
            return res.status(401).json({
                error_code: 'RBAC_ERR_001',
                message: 'Unauthorized. Administrator credentials missing.'
            });
        }

        const { role } = req.admin;

        if (!checkPermission(role, permission)) {
            return res.status(403).json({
                error_code: 'RBAC_ERR_003',
                message: `Forbidden. Role '${role}' lacks the required permission: '${permission}'.`
            });
        }

        next();
    };
}
