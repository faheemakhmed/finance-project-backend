import { Request, Response, NextFunction } from 'express';
import { dashboardService } from './dashboard.service';
import { successResponse } from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { z } from 'zod';

const dashboardFiltersSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  limit: z.coerce.number().min(1).max(50).default(10),
  months: z.coerce.number().min(1).max(24).default(6),
});

export class DashboardController {
  async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthRequest;
      const summary = await dashboardService.getSummary(authReq.user!.userId);
      res.json(successResponse(summary));
    } catch (error) {
      next(error);
    }
  }

  async getCategoryBreakdown(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = dashboardFiltersSchema.parse(req.query);
      const authReq = req as AuthRequest;
      const breakdown = await dashboardService.getCategoryBreakdown(
        authReq.user!.userId,
        filters.type
      );
      res.json(successResponse(breakdown));
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ success: false, message: 'Validation error', error: error.errors[0].message });
        return;
      }
      next(error);
    }
  }

  async getRecentTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = dashboardFiltersSchema.parse(req.query);
      const authReq = req as AuthRequest;
      const transactions = await dashboardService.getRecentTransactions(
        authReq.user!.userId,
        filters.limit
      );
      res.json(successResponse(transactions));
    } catch (error) {
      next(error);
    }
  }

  async getMonthlyTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = dashboardFiltersSchema.parse(req.query);
      const authReq = req as AuthRequest;
      const trends = await dashboardService.getMonthlyTrends(authReq.user!.userId, filters.months);
      res.json(successResponse(trends));
    } catch (error) {
      next(error);
    }
  }

  async getFullDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthRequest;
      const dashboard = await dashboardService.getFullDashboard(authReq.user!.userId);
      res.json(successResponse(dashboard));
    } catch (error) {
      next(error);
    }
  }
}

export const dashboardController = new DashboardController();
