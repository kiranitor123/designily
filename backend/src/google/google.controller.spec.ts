import { Test, TestingModule } from '@nestjs/testing';
import { GoogleController } from './google.controller';
import { GoogleService } from './google.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ExecutionContext } from '@nestjs/common';

describe('GoogleController', () => {
  let controller: GoogleController;
  let service: GoogleService;

  const mockGoogleService = {
    getAuthUrl: jest.fn(),
    handleCallback: jest.fn(),
  };

  // Mock for the Response object used in the callback
  const mockResponse = {
    redirect: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GoogleController],
      providers: [
        {
          provide: GoogleService,
          useValue: mockGoogleService,
        },
      ],
    })
      // We override the guard to ensure it doesn't block the unit test
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<GoogleController>(GoogleController);
    service = module.get<GoogleService>(GoogleService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('connect', () => {
    it('should return the Google Auth URL', () => {
      const userId = 'user-123';
      const mockUrl = 'https://accounts.google.com/o/oauth2/v2/auth...';
      mockGoogleService.getAuthUrl.mockReturnValue(mockUrl);

      const result = controller.connect({ user: { userId } });

      expect(service.getAuthUrl).toHaveBeenCalledWith(userId);
      expect(result).toEqual({ url: mockUrl });
    });
  });

  describe('callback', () => {
    it('should handle the callback and redirect to the dashboard', async () => {
      const code = 'auth-code-from-google';
      const userId = 'user-123';

      await controller.callback(code, userId, mockResponse as any);

      expect(service.handleCallback).toHaveBeenCalledWith(code, userId);
      expect(mockResponse.redirect).toHaveBeenCalledWith(
        'http://localhost:3001/dashboard?google=success',
      );
    });
  });
});