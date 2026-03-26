import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { BadRequestException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  // Mock service to avoid actual DB calls or complex logic
  const mockAuthService = {
    register: jest.fn(),
    validateUser: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should throw BadRequestException if email or password is missing', async () => {
      await expect(controller.register({ email: 'test@test.com' }))
        .rejects.toThrow(BadRequestException);
    });

    it('should call authService.register with body', async () => {
      const dto = { email: 'test@test.com', password: 'password123' };
      mockAuthService.register.mockResolvedValue({ id: 1, ...dto });

      const result = await controller.register(dto);

      expect(authService.register).toHaveBeenCalledWith(dto);
      expect(result).toEqual({ id: 1, ...dto });
    });
  });

  describe('login', () => {
    it('should throw BadRequestException if email or password is missing', async () => {
      await expect(controller.login({ password: 'password123' }))
        .rejects.toThrow(BadRequestException);
    });

    it('should validate and return a login token', async () => {
      const dto = { email: 'test@test.com', password: 'password123' };
      const mockUser = { id: 1, email: 'test@test.com' };
      const mockToken = { access_token: 'abc-123' };

      mockAuthService.validateUser.mockResolvedValue(mockUser);
      mockAuthService.login.mockResolvedValue(mockToken);

      const result = await controller.login(dto);

      expect(authService.validateUser).toHaveBeenCalledWith(dto.email, dto.password);
      expect(authService.login).toHaveBeenCalledWith(mockUser);
      expect(result).toBe(mockToken);
    });
  });
});