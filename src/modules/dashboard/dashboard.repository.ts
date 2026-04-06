import { PrismaClient } from '@prisma/client';
import { RecordType } from '../record/record.repository';

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
}

export interface CategoryBreakdown {
  category: string;
  total: number;
  count: number;
}

export interface RecentTransaction {
  id: string;
  amount: number;
  type: RecordType;
  category: string;
  date: Date;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  net: number;
}

export class DashboardRepository {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async getSummary(userId: string): Promise<DashboardSummary> {
    const [incomeResult, expenseResult] = await Promise.all([
      this.prisma.financialRecord.aggregate({
        where: { createdById: userId, type: 'INCOME', deletedAt: null },
        _sum: { amount: true },
      }),
      this.prisma.financialRecord.aggregate({
        where: { createdById: userId, type: 'EXPENSE', deletedAt: null },
        _sum: { amount: true },
      }),
    ]);

    const totalIncome = (incomeResult._sum.amount as number) || 0;
    const totalExpenses = (expenseResult._sum.amount as number) || 0;

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
    };
  }

  async getCategoryBreakdown(userId: string, type?: RecordType): Promise<CategoryBreakdown[]> {
    const where: Record<string, unknown> = {
      createdById: userId,
      deletedAt: null,
    };
    if (type) where.type = type;

    const results = await this.prisma.financialRecord.groupBy({
      by: ['category'],
      where,
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    });

    return results.map((r) => ({
      category: r.category,
      total: (r._sum.amount as number) || 0,
      count: r._count.id,
    }));
  }

  async getRecentTransactions(userId: string, limit = 10): Promise<RecentTransaction[]> {
    const records = await this.prisma.financialRecord.findMany({
      where: { createdById: userId, deletedAt: null },
      orderBy: { date: 'desc' },
      take: limit,
      select: {
        id: true,
        amount: true,
        type: true,
        category: true,
        date: true,
      },
    });

    return records.map((r) => ({
      id: r.id,
      amount: Number(r.amount),
      type: r.type as RecordType,
      category: r.category,
      date: r.date,
    }));
  }

  async getMonthlyTrends(userId: string, months = 6): Promise<MonthlyTrend[]> {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const records = await this.prisma.financialRecord.findMany({
      where: {
        createdById: userId,
        deletedAt: null,
        date: { gte: startDate },
      },
      select: {
        amount: true,
        type: true,
        date: true,
      },
    });

    const monthlyMap = new Map<string, { income: number; expenses: number }>();

    for (let i = 0; i < months; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, { income: 0, expenses: 0 });
    }

    records.forEach((r) => {
      const key = `${r.date.getFullYear()}-${String(r.date.getMonth() + 1).padStart(2, '0')}`;
      const current = monthlyMap.get(key) || { income: 0, expenses: 0 };
      if (r.type === 'INCOME') {
        current.income += Number(r.amount);
      } else {
        current.expenses += Number(r.amount);
      }
      monthlyMap.set(key, current);
    });

    const trends: MonthlyTrend[] = [];
    monthlyMap.forEach((value, key) => {
      trends.push({
        month: key,
        income: value.income,
        expenses: value.expenses,
        net: value.income - value.expenses,
      });
    });

    return trends.sort((a, b) => a.month.localeCompare(b.month));
  }
}

export const dashboardRepository = new DashboardRepository();
