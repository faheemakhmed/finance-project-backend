import { Request, Response, NextFunction } from 'express';
import { userService } from './user.service';
import { successResponse, errorResponse } from '../../utils/response';
import { registerUserSchema, loginUserSchema, updateUserRoleSchema, updateUserStatusSchema, userIdSchema } from './validators';
import { ZodError } from 'zod';
import { Role } from './user.repository';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class UserController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = registerUserSchema.parse(req.body);
      const result = await userService.register(input);
      res.status(201).json(successResponse(result, 'User registered successfully'));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      if (error instanceof Error) {
        res.status(400).json(errorResponse(error.message));
        return;
      }
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = loginUserSchema.parse(req.body);
      const result = await userService.login(input);
      res.status(200).json(successResponse(result, 'Login successful'));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      if (error instanceof Error) {
        const status = error.message === 'Account is inactive' ? 403 : 401;
        res.status(status).json(errorResponse(error.message));
        return;
      }
      next(error);
    }
  }

  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthRequest;
      const profile = await userService.getProfile(authReq.user!.userId);
      if (!profile) {
        res.status(404).json(errorResponse('User not found'));
        return;
      }
      res.json(successResponse(profile));
    } catch (error) {
      next(error);
    }
  }

  async getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await userService.getAllUsers();
      res.json(successResponse(users));
    } catch (error) {
      next(error);
    }
  }

  async updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = userIdSchema.parse(req.params);
      const { role } = updateUserRoleSchema.parse(req.body);
      const updated = await userService.updateUserRole(id, role);
      res.json(successResponse(updated, 'Role updated successfully'));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      if (error instanceof Error) {
        res.status(404).json(errorResponse(error.message));
        return;
      }
      next(error);
    }
  }

  async updateUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = userIdSchema.parse(req.params);
      const { status } = updateUserStatusSchema.parse(req.body);
      const updated = await userService.updateUserStatus(id, status);
      res.json(successResponse(updated, 'Status updated successfully'));
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
        return;
      }
      if (error instanceof Error) {
        res.status(404).json(errorResponse(error.message));
        return;
      }
      next(error);
    }
  }
}

export const userController = new UserController();
