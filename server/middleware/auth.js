/**
 * Authentication Middleware for North Simcoe Driving School API
 * 
 * This middleware handles JWT token verification and user authentication
 * for protected API endpoints.
 */

import jwt from 'jsonwebtoken';

/**
 * Authentication middleware
 * Verifies JWT token and adds user info to request object
 * 
 * Usage: app.use('/protected-route', requireAuth, routeHandler)
 * 
 * The middleware expects:
 * - Authorization header with "Bearer <token>" format
 * - Valid JWT token signed with JWT_SECRET
 * 
 * On success, adds req.user with decoded token payload
 */
export const requireAuth = (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ 
        error: 'Authorization header required',
        code: 'MISSING_AUTH_HEADER'
      });
    }
    
    // Check if header starts with 'Bearer '
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Invalid authorization format. Use "Bearer <token>"',
        code: 'INVALID_AUTH_FORMAT'
      });
    }
    
    // Extract token (remove 'Bearer ' prefix)
    const token = authHeader.slice(7);
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Token required',
        code: 'MISSING_TOKEN'
      });
    }
    
    // Verify JWT token
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    
    // Add user info to request object
    // The payload contains: { sub: user_id, email, role, iat, exp }
    req.user = {
      id: payload.sub,      // User ID from token
      email: payload.email, // User email from token
      role: payload.role    // User role from token
    };
    
    // Continue to next middleware/route handler
    next();
    
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    
    // Handle different JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (error.name === 'NotBeforeError') {
      return res.status(401).json({ 
        error: 'Token not active yet',
        code: 'TOKEN_NOT_ACTIVE'
      });
    }
    
    // Generic error
    return res.status(500).json({ 
      error: 'Authentication error',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * Optional authentication middleware
 * Similar to requireAuth but doesn't fail if no token provided
 * Useful for endpoints that work for both authenticated and anonymous users
 */
export const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user info
      req.user = null;
      return next();
    }
    
    const token = authHeader.slice(7);
    
    if (!token) {
      req.user = null;
      return next();
    }
    
    // Try to verify token
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role
    };
    
    next();
    
  } catch (error) {
    // Token verification failed, but that's okay for optional auth
    req.user = null;
    next();
  }
};

/**
 * Role-based authorization middleware
 * Checks if user has required role(s) to access endpoint
 * 
 * Usage: app.use('/admin-route', requireAuth, requireRole('admin'), routeHandler)
 * 
 * @param {string|string[]} roles - Required role(s)
 */
export const requireRole = (roles) => {
  return (req, res, next) => {
    // This middleware assumes requireAuth has already run
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }
    
    // Convert single role to array
    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    
    // Check if user has any of the required roles
    if (!requiredRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: requiredRoles,
        current: req.user.role
      });
    }
    
    next();
  };
};

/**
 * Admin-only middleware
 * Shortcut for requireRole('admin')
 */
export const requireAdmin = requireRole('admin');

/**
 * Middleware to check if user is accessing their own resource
 * Compares user ID from token with resource owner ID
 * 
 * Usage: app.use('/users/:userId', requireAuth, requireOwnership, routeHandler)
 */
export const requireOwnership = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentication required',
      code: 'AUTH_REQUIRED'
    });
  }
  
  // Get user ID from route parameter (e.g., /users/:userId)
  const resourceUserId = req.params.userId || req.params.id;
  
  // Allow access if user is admin or accessing their own resource
  if (req.user.role === 'admin' || req.user.id === resourceUserId) {
    return next();
  }
  
  return res.status(403).json({ 
    error: 'Access denied. You can only access your own resources.',
    code: 'ACCESS_DENIED'
  });
};
