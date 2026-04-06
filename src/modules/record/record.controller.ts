import { Request, Response, NextFunction } from 'express';
import { recordService } from './record.service';
import { successResponse, errorResponse, PaginatedResponse } from '../../utils/response';
import { createRecordSchema, updateRecordSchema, recordFiltersSchema, recordIdSchema } from './validators';
import { ZodError } from 'zod';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class RecordController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = createRecordSchema.parse(req.body);
      const authReq = req as AuthRequest;
      const record = await recordService.create({
        ...input,
        createdById: authReq.user!.userId,
      });
      res.status(201).json(successResponse(record, 'Record created successfully'));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = recordFiltersSchema.parse(req.query);
      const authReq = req as AuthRequest;
      const { records, pagination } = await recordService.getAll({
        ...filters,
        userId: authReq.user!.userId,
      });
      const response: PaginatedResponse<typeof records> = {
        success: true,
        data: records,
        pagination,
      };
      res.json(response);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = recordIdSchema.parse(req.params);
      const record = await recordService.getById(id);
      if (!record) {
        res.status(404).json(errorResponse('Record not found'));
        return;
      }
      res.json(successResponse(record));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = recordIdSchema.parse(req.params);
      const input = updateRecordSchema.parse(req.body);
      const record = await recordService.update(id, input);
      res.json(successResponse(record, 'Record updated successfully'));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = recordIdSchema.parse(req.params);
      await recordService.delete(id);
      res.json(successResponse(null, 'Record deleted successfully'));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      next(error);
    }
  }
}

export const recordController = new RecordController();
