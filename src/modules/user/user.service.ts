import { userRepository, UserEntity, RegisterUserInput, LoginUserInput, Role, UserStatus } from './user.repository';

export interface AuthPayload {
  userId: string;
  email: string;
  role: Role;
}

export interface AuthResult {
  user: Omit<UserEntity, 'password'>;
  token: string;
}

export class UserService {
  async register(input: RegisterUserInput): Promise<AuthResult> {
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const user = await userRepository.create(input);
    const token = userRepository.generateToken(user);

    const { password, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  async login(input: LoginUserInput): Promise<AuthResult> {
    const user = await userRepository.findByEmail(input.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await userRepository.verifyPassword(user, input.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    if (user.status === 'INACTIVE') {
      throw new Error('Account is inactive');
    }

    const token = userRepository.generateToken(user);
    const { password, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  async getProfile(userId: string): Promise<Omit<UserEntity, 'password'> | null> {
    const user = await userRepository.findById(userId);
    if (!user) return null;
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getAllUsers(): Promise<Omit<UserEntity, 'password'>[]> {
    const users = await userRepository.findAll();
    return users.map(({ password, ...user }) => user);
  }

  async updateUserRole(userId: string, role: Role): Promise<Omit<UserEntity, 'password'>> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    const updated = await userRepository.updateRole(userId, role);
    const { password, ...userWithoutPassword } = updated;
    return userWithoutPassword;
  }

  async updateUserStatus(userId: string, status: UserStatus): Promise<Omit<UserEntity, 'password'>> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    const updated = await userRepository.updateStatus(userId, status);
    const { password, ...userWithoutPassword } = updated;
    return userWithoutPassword;
  }
}

export const userService = new UserService();
