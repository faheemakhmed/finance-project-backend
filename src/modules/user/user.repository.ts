import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../config';

export type Role = 'VIEWER' | 'ANALYST' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export const RoleValues = {
  VIEWER: 'VIEWER' as Role,
  ANALYST: 'ANALYST' as Role,
  ADMIN: 'ADMIN' as Role,
};

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  status: UserStatus;
  createdAt: Date;
}

export class UserRepository {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.prisma.user.findUnique({ where: { email } }) as Promise<UserEntity | null>;
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.prisma.user.findUnique({ where: { id } }) as Promise<UserEntity | null>;
  }

  async findAll(): Promise<UserEntity[]> {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<UserEntity[]>;
  }

  async create(input: RegisterUserInput): Promise<UserEntity> {
    const hashedPassword = await bcrypt.hash(input.password, 10);
    return this.prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        password: hashedPassword,
      },
    }) as Promise<UserEntity>;
  }

  async updateRole(id: string, role: Role): Promise<UserEntity> {
    return this.prisma.user.update({
      where: { id },
      data: { role },
    }) as Promise<UserEntity>;
  }

  async updateStatus(id: string, status: UserStatus): Promise<UserEntity> {
    return this.prisma.user.update({
      where: { id },
      data: { status },
    }) as Promise<UserEntity>;
  }

  async verifyPassword(user: UserEntity, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  generateToken(user: UserEntity): string {
    const payload = { userId: user.id, email: user.email, role: user.role };
    return jwt.sign(payload, config.jwt.secret, { expiresIn: '24h' } as any);
  }
}

export const userRepository = new UserRepository();
