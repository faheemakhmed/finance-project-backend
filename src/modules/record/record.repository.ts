import { PrismaClient } from '@prisma/client';

export type RecordType = 'INCOME' | 'EXPENSE';

export interface CreateRecordInput {
  amount: number;
  type: RecordType;
  category: string;
  date: Date;
  notes?: string;
  createdById: string;
}

export interface UpdateRecordInput {
  amount?: number;
  type?: RecordType;
  category?: string;
  date?: Date;
  notes?: string;
}

export interface RecordFilters {
  userId?: string;
  type?: RecordType;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  search?: string;
  page?: number;
  limit?: number;
}

export interface FinancialRecordEntity {
  id: string;
  amount: number;
  type: RecordType;
  category: string;
  date: Date;
  notes: string | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class RecordRepository {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async findById(id: string): Promise<FinancialRecordEntity | null> {
    const record = await this.prisma.financialRecord.findUnique({
      where: { id },
    });
    if (!record) return null;
    return {
      ...record,
      amount: Number(record.amount),
      type: record.type as RecordType,
    };
  }

  async findAll(filters: RecordFilters): Promise<{ records: FinancialRecordEntity[]; total: number }> {
    const { userId, type, category, startDate, endDate, search, page = 1, limit = 20 } = filters;

    const where: Record<string, unknown> = {
      deletedAt: null,
    };

    if (userId) where.createdById = userId;
    if (type) where.type = type;
    if (category) where.category = category;
    if (startDate && endDate) {
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }
    if (search) {
      where.OR = [
        { category: { contains: search } },
        { notes: { contains: search } },
      ];
    }

    const [records, total] = await Promise.all([
      this.prisma.financialRecord.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.financialRecord.count({ where }),
    ]);

    return {
      records: records.map((r) => ({
        ...r,
        amount: Number(r.amount),
        type: r.type as RecordType,
      })),
      total,
    };
  }

  async create(input: CreateRecordInput): Promise<FinancialRecordEntity> {
    const record = await this.prisma.financialRecord.create({
      data: input,
    });
    return {
      ...record,
      amount: Number(record.amount),
      type: record.type as RecordType,
    };
  }

  async update(id: string, input: UpdateRecordInput): Promise<FinancialRecordEntity> {
    const record = await this.prisma.financialRecord.update({
      where: { id },
      data: input,
    });
    return {
      ...record,
      amount: Number(record.amount),
      type: record.type as RecordType,
    };
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.financialRecord.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hardDelete(id: string): Promise<void> {
    await this.prisma.financialRecord.delete({
      where: { id },
    });
  }
}

export const recordRepository = new RecordRepository();
