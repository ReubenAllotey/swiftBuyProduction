import { extractBearerToken, getUserFromAccessToken } from '../config/supabaseAuth.js';

export const verifyToken = async (req, res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization || '');

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'INVALID_CREDENTIALS',
      });
    }

    const user = await getUserFromAccessToken(token);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'USER_NOT_FOUND',
      });
    }

    req.auth = {
      token,
      user,
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'INVALID_CREDENTIALS',
    });
  }
};

export const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    // Role is intentionally not enforced: all authenticated accounts are treated as users.
    return next();
  };
};
