import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;
  let jwtService: JwtService;

  // Mock Objects
  const mockPrismaService = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock_token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerData = { email: 'test@test.com', password: 'password123', name: 'Test User' };

    it('should hash password and create a user', async () => {
      const mockUser = { id: 1, ...registerData };
      mockPrismaService.user.create.mockResolvedValue(mockUser);

      const result = await service.register(registerData);

      expect(mockPrismaService.user.create).toHaveBeenCalled();
      expect(result).toEqual({ access_token: 'mock_token' });
    });

    it('should throw BadRequestException if user creation fails (e.g. duplicate email)', async () => {
      mockPrismaService.user.create.mockRejectedValue(new Error('Unique constraint failed'));

      await expect(service.register(registerData))
        .rejects.toThrow(BadRequestException);
    });
  });

  describe('validateUser', () => {
    it('should return user if password matches', async () => {
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);
      const mockUser = { id: 1, email: 'test@test.com', passwordHash: hashedPassword };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.validateUser('test@test.com', password);

      expect(result).toEqual(mockUser);
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      const mockUser = { id: 1, email: 'test@test.com', passwordHash: 'wrong_hash' };
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      await expect(service.validateUser('test@test.com', 'wrong_password'))
        .rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user is not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.validateUser('none@test.com', 'any_password'))
        .rejects.toThrow(UnauthorizedException);
    });
  });

  describe('login', () => {
    it('should return an access token', async () => {
      const user = { id: 1, email: 'test@test.com' };
      const result = await service.login(user);

      expect(jwtService.sign).toHaveBeenCalled();
      expect(result).toEqual({ access_token: 'mock_token' });
    });
  });
});