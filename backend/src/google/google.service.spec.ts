import { Test, TestingModule } from '@nestjs/testing';
import { GoogleService } from './google.service';
import { PrismaService } from '../prisma/prisma.service';
import { google } from 'googleapis';

// 1. Mock the googleapis module
jest.mock('googleapis', () => {
  const mOAuth2Client = {
    setCredentials: jest.fn(),
    generateAuthUrl: jest.fn().mockReturnValue('http://mock-auth-url.com'),
    getToken: jest.fn().mockResolvedValue({
      tokens: { access_token: 'new-at', refresh_token: 'new-rt', expiry_date: 12345 }
    }),
  };

  const mCalendar = {
    events: {
      list: jest.fn(),
    },
  };

  return {
    google: {
      auth: {
        OAuth2: jest.fn().mockImplementation(() => mOAuth2Client),
      },
      calendar: jest.fn().mockImplementation(() => mCalendar),
    },
  };
});

describe('GoogleService', () => {
  let service: GoogleService;
  let prisma: PrismaService;
  let mockOAuth2Client: any;
  let mockCalendar: any;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GoogleService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<GoogleService>(GoogleService);
    prisma = module.get<PrismaService>(PrismaService);

    // Get references to our mocks
    const auth = new google.auth.OAuth2();
    mockOAuth2Client = auth;
    mockCalendar = google.calendar({ version: 'v3' });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getEventsForCurrentMonth', () => {
    const userId = 'user-1';

    it('should return empty array if user has no Google token', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ googleAccessToken: null });
      const result = await service.getEventsForCurrentMonth(userId);
      expect(result).toEqual([]);
    });

    it('should return formatted events when tokens exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        googleAccessToken: 'at',
        googleRefreshToken: 'rt',
      });

      mockCalendar.events.list.mockResolvedValue({
        data: {
          items: [
            { id: '1', summary: 'Lunch', start: { dateTime: '2026-05-10T12:00:00Z' }, end: { dateTime: '2026-05-10T13:00:00Z' } }
          ]
        }
      });

      const events = await service.getEventsForCurrentMonth(userId);

      // Explicitly check the length first
      expect(events || []).toHaveLength(1);

      const result = events![0];

      expect(mockOAuth2Client.setCredentials).toHaveBeenCalledWith({
        access_token: 'at',
        refresh_token: 'rt',
      });
      expect(result.title).toBe('Lunch');
      expect(result.source).toBe('google');
    });
  });

  describe('getAuthUrl', () => {
    it('should generate a valid OAuth URL', () => {
      const url = service.getAuthUrl('user-1');
      expect(url).toBe('http://mock-auth-url.com');
      expect(mockOAuth2Client.generateAuthUrl).toHaveBeenCalled();
    });
  });

  describe('handleCallback', () => {
    it('should exchange code for tokens and update user', async () => {
      await service.handleCallback('code-123', 'user-1');

      expect(mockOAuth2Client.getToken).toHaveBeenCalledWith('code-123');
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: expect.objectContaining({
          googleAccessToken: 'new-at',
          googleRefreshToken: 'new-rt',
        }),
      });
    });
  });
});