import { recordRepository, CreateRecordInput, UpdateRecordInput, RecordFilters, FinancialRecordEntity, RecordType } from './record.repository';
import { AppError } from '../../middlewares/error.middleware';

export interface RecordWithUser extends FinancialRecordEntity {
  createdByName?: string;
}

export class RecordService {
  async create(input: CreateRecordInput): Promise<RecordWithUser> {
    const record = await recordRepository.create(input);
    return record as RecordWithUser;
  }

  async getAll(filters: RecordFilters): Promise<{ records: RecordWithUser[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    const { records, total } = await recordRepository.findAll(filters);
    
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const totalPages = Math.ceil(total / limit);

    return {
      records: records as RecordWithUser[],
      pagination: { page, limit, total, totalPages },
    };
  }

  async getById(id: string): Promise<RecordWithUser | null> {
    const record = await recordRepository.findById(id);
    if (!record || record.deletedAt) return null;
    return record as RecordWithUser;
  }

  async update(id: string, input: UpdateRecordInput): Promise<RecordWithUser> {
    const existing = await recordRepository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new AppError(404, 'Record not found');
    }
    const updated = await recordRepository.update(id, input);
    return updated as RecordWithUser;
  }

  async delete(id: string): Promise<void> {
    const existing = await recordRepository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new AppError(404, 'Record not found');
    }
    await recordRepository.softDelete(id);
  }

  async hardDelete(id: string): Promise<void> {
    const existing = await recordRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Record not found');
    }
    await recordRepository.hardDelete(id);
  }
}

export const recordService = new RecordService();
