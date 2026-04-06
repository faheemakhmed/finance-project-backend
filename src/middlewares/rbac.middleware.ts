import { Response, NextFunction, Request, RequestHandler } from 'express';
import { Role } from '../modules/user/user.repository';
import { AuthRequest } from './auth.middleware';

export const RoleValues = {
  VIEWER: 'VIEWER' as Role,
  ANALYST: 'ANALYST' as Role,
  ADMIN: 'ADMIN' as Role,
};

export const requireRole = (...allowedRoles: Role[]): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authReq = req as AuthRequest;
    
    if (!authReq.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    if (!allowedRoles.includes(authReq.user.role)) {
      res.status(403).json({ success: false, message: 'Insufficient permissions' });
      return;
    }

    next();
  };
};

export const canAccessRecord = (userRole: Role): boolean => {
  return userRole === RoleValues.ANALYST || userRole === RoleValues.ADMIN;
};

export const canManageUsers = (userRole: Role): boolean => {
  return userRole === RoleValues.ADMIN;
};
