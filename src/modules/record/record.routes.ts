import { Router, Request, Response, NextFunction } from 'express';
import { recordController } from './record.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';
import { RoleValues } from '../user/user.repository';

const router = Router();

router.use(authenticate);

router.post('/records', requireRole(RoleValues.ANALYST, RoleValues.ADMIN), (req: Request, res: Response, next: NextFunction) => {
  recordController.create(req, res, next);
});
router.get('/records', (req: Request, res: Response, next: NextFunction) => {
  recordController.getAll(req, res, next);
});
router.get('/records/:id', (req: Request, res: Response, next: NextFunction) => {
  recordController.getById(req, res, next);
});
router.put('/records/:id', requireRole(RoleValues.ANALYST, RoleValues.ADMIN), (req: Request, res: Response, next: NextFunction) => {
  recordController.update(req, res, next);
});
router.delete('/records/:id', requireRole(RoleValues.ANALYST, RoleValues.ADMIN), (req: Request, res: Response, next: NextFunction) => {
  recordController.delete(req, res, next);
});

export default router;
