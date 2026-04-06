import { RecordType } from '../record/record.repository';
import {
  dashboardRepository,
  DashboardSummary,
  CategoryBreakdown,
  RecentTransaction,
  MonthlyTrend,
} from './dashboard.repository';

export class DashboardService {
  async getSummary(userId: string): Promise<DashboardSummary> {
    return dashboardRepository.getSummary(userId);
  }

  async getCategoryBreakdown(userId: string, type?: RecordType): Promise<CategoryBreakdown[]> {
    return dashboardRepository.getCategoryBreakdown(userId, type);
  }

  async getRecentTransactions(userId: string, limit?: number): Promise<RecentTransaction[]> {
    return dashboardRepository.getRecentTransactions(userId, limit);
  }

  async getMonthlyTrends(userId: string, months?: number): Promise<MonthlyTrend[]> {
    return dashboardRepository.getMonthlyTrends(userId, months);
  }

  async getFullDashboard(userId: string): Promise<{
    summary: DashboardSummary;
    categoryBreakdown: CategoryBreakdown[];
    recentTransactions: RecentTransaction[];
    monthlyTrends: MonthlyTrend[];
  }> {
    const [summary, categoryBreakdown, recentTransactions, monthlyTrends] = await Promise.all([
      this.getSummary(userId),
      this.getCategoryBreakdown(userId),
      this.getRecentTransactions(userId, 5),
      this.getMonthlyTrends(userId, 6),
    ]);

    return {
      summary,
      categoryBreakdown,
      recentTransactions,
      monthlyTrends,
    };
  }
}

export const dashboardService = new DashboardService();
