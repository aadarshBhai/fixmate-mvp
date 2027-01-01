import { Request, Response, NextFunction } from 'express';
import { AUTH_COOKIE_NAME, verifyToken } from '../utils/jwt';
import { UserRole } from '../constants/domain';
import { User } from '../models/User';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  email: string;
  name: string;
  phone: string;
  city: string;
  area?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

function extractToken(req: Request): string | null {
  // Prefer explicit Authorization header so separate Customer/Technician/Admin tabs
  // in the same browser do not overwrite each other via a shared cookie.
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (cookieToken && typeof cookieToken === 'string') return cookieToken;

  return null;
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required. Please log in.' });
      return;
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('name email phone role city area isActive');
    if (!user || user.isActive === false) {
      res.status(401).json({ error: 'Account not found or inactive.' });
      return;
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
      phone: user.phone,
      city: user.city,
      area: user.area,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractToken(req);
    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId).select('name email phone role city area isActive');
      if (user && user.isActive !== false) {
        req.user = {
          id: user._id.toString(),
          role: user.role,
          email: user.email,
          name: user.name,
          phone: user.phone,
          city: user.city,
          area: user.area,
        };
      }
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'You do not have permission to access this resource.' });
      return;
    }
    next();
  };
}
