import { Router, Request, Response, NextFunction } from 'express';
import { userController } from './user.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';
import { RoleValues } from './user.repository';

const router = Router();

router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/profile', authenticate, (req: Request, res: Response, next: NextFunction) => {
  userController.getProfile(req, res, next);
});

router.get('/users', authenticate, requireRole(RoleValues.ADMIN), userController.getAllUsers);
router.patch('/users/:id/role', authenticate, requireRole(RoleValues.ADMIN), userController.updateUserRole);
router.patch('/users/:id/status', authenticate, requireRole(RoleValues.ADMIN), userController.updateUserStatus);

export default router;
