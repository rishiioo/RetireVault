// permission.middleware.js
// Data-driven permission matrix middleware — PRD §7
// Server is the authority; never rely on hidden frontend routes
// Traceable to: FR-SEC-*, TC-SEC-*

// Permission matrix — can be loaded from DB or defined as constant
// Format: 'action:resource' e.g. 'orders:read', 'orders:execute', 'accounts:read'
const PERMISSION_MATRIX = {
  // Investor permissions
  investor: {
    'accounts:read': ['investor'],
    'accounts:update': ['investor'],
    'orders:create': ['investor'],
    'orders:read': ['investor'],
    'orders:cancel': ['investor'],
    'portfolio:read': ['investor'],
    'support:read': ['investor'],
    'documents:read:own': ['investor'],
    'quotes:create': ['investor'],
  },

  // Admin permissions (inherits investor + additional)
  admin: {
    'investor': ['admin'],
    'users:read': ['admin'],
    'users:update': ['super_admin'],
    'accounts:read': ['admin'],
    'accounts:update': ['admin'],
    'orders:create': ['admin'],
    'orders:read': ['admin'],
    'orders:cancel': ['admin'],
    'orders:execute': ['super_admin'],
    'portfolio:read': ['admin'],
    'portfolio:update': ['admin'],
    'fees:read': ['admin'],
    'fees:adjust': ['super_admin'],
    'jurisdiction:read': ['admin'],
    'feeSchedules:read': ['admin'],
    'support:read': ['admin'],
    'support:update': ['admin'],
    'documents:read:own': ['admin'],
    'documents:read:any': ['super_admin'],
  },

  // Super admin permissions (full access)
  super_admin: {
    'investor': ['super_admin'],
    'admin': ['super_admin'],
    'all': true, // super_admin has access to everything
  },
};

// --- Check if user has permission for action:resource ---
export const checkPermission = (permission) => {
  return (req, res, next) => {
    try {
      // Super admin has all permissions
      if (req.user.role === 'super_admin') {
        return next();
      }

      // Check if role has this permission
      const rolePermissions = PERMISSION_MATRIX[req.user.role];
      if (!rolePermissions) {
        return res.status(403).json({
          code: 'AUTH_FORBIDDEN',
          message: 'Permission matrix error',
          requestId: req.requestId,
        });
      }

      if (rolePermissions['all']) {
        return next();
      }

      // Check specific permission
      const hasPermission = rolePermissions[permission]
        ? rolePermissions[permission].includes(req.user.role)
        : false;

      if (!hasPermission) {
        return res.status(403).json({
          code: 'AUTH_FORBIDDEN',
          message: `Permission ${permission} required for ${req.user.role} role`,
          requestId: req.requestId,
        });
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

// --- Route-level permission check ---
// Parses 'action:resource' from route path or body
export const parsePermission = (permissionString) => {
  const [action, resource] = permissionString.split(':');
  return { action, resource };
};

// --- Get permissions for user role ---
export const getPermissionsForRole = (role) => {
  return PERMISSION_MATRIX[role] || {};
};

// --- Export role hierarchy ---
export const roleHierarchy = {
  investor: 1,
  admin: 2,
  super_admin: 3,
};

export default { checkPermission, parsePermission, getPermissionsForRole, roleHierarchy, PERMISSION_MATRIX };