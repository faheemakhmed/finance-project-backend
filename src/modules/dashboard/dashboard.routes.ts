import { Router, Request, Response, NextFunction } from 'express';
import { dashboardController } from './dashboard.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';
import { RoleValues } from '../user/user.repository';

const router = Router();

router.use(authenticate);
router.use(requireRole(RoleValues.VIEWER, RoleValues.ANALYST, RoleValues.ADMIN));

router.get('/dashboard/summary', (req: Request, res: Response, next: NextFunction) => {
  dashboardController.getSummary(req, res, next);
});
router.get('/dashboard/categories', (req: Request, res: Response, next: NextFunction) => {
  dashboardController.getCategoryBreakdown(req, res, next);
});
router.get('/dashboard/recent', (req: Request, res: Response, next: NextFunction) => {
  dashboardController.getRecentTransactions(req, res, next);
});
router.get('/dashboard/trends', (req: Request, res: Response, next: NextFunction) => {
  dashboardController.getMonthlyTrends(req, res, next);
});
router.get('/dashboard', (req: Request, res: Response, next: NextFunction) => {
  dashboardController.getFullDashboard(req, res, next);
});

export default router;
