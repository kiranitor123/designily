import { Test, TestingModule } from '@nestjs/testing';
import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleService } from '../google/google.service';
import { ConflictException } from '@nestjs/common';

describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: PrismaService;
  let googleService: GoogleService;

  const mockPrismaService = {
    booking: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockGoogleService = {
    getGoogleEvents: jest.fn(),
    getEventsForCurrentMonth: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: GoogleService, useValue: mockGoogleService },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    prisma = module.get<PrismaService>(PrismaService);
    googleService = module.get<GoogleService>(GoogleService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('create', () => {
    const userId = 'user-123';
    const dto = {
      title: 'Meeting',
      start: '2026-05-10T10:00:00Z',
      end: '2026-05-10T11:00:00Z',
    };

    it('should throw ConflictException if start is after end', async () => {
      const invalidDto = { ...dto, start: dto.end, end: dto.start };
      await expect(service.create(userId, invalidDto))
        .rejects.toThrow(new ConflictException('Start time must be before end time'));
    });

    it('should throw ConflictException if local overlap exists', async () => {
      mockPrismaService.booking.findFirst.mockResolvedValue({ id: 'existing-1' });

      await expect(service.create(userId, dto))
        .rejects.toThrow(new ConflictException('Local conflict'));
    });

    it('should throw ConflictException if Google Calendar conflict exists', async () => {
      mockPrismaService.booking.findFirst.mockResolvedValue(null);
      mockGoogleService.getGoogleEvents.mockResolvedValue([{ id: 'google-event-1' }]);

      await expect(service.create(userId, dto))
        .rejects.toThrow(new ConflictException('Conflict with your Google Calendar events'));
    });

    it('should create a booking if no conflicts exist', async () => {
      mockPrismaService.booking.findFirst.mockResolvedValue(null);
      mockGoogleService.getGoogleEvents.mockResolvedValue([]);
      mockPrismaService.booking.create.mockResolvedValue({ id: 'new-id', ...dto });

      const result = await service.create(userId, dto);

      expect(prisma.booking.create).toHaveBeenCalled();
      expect(result.id).toBe('new-id');
    });
  });

  describe('findAll', () => {
    it('should merge and sort local and Google events', async () => {
      const userId = 'user-1';
      const local = [{ title: 'Local', start: '2026-05-10T12:00:00Z', source: 'local' }];
      const google = [{ title: 'Google', start: '2026-05-10T09:00:00Z' }];

      mockPrismaService.booking.findMany.mockResolvedValue(local);
      mockGoogleService.getEventsForCurrentMonth.mockResolvedValue(google);

      const result = await service.findAll(userId);

      // Verify sorting: Google event (09:00) should come before Local (12:00)
      expect(result[0].title).toBe('Google');
      expect(result[1].title).toBe('Local');
    });
  });

  describe('remove', () => {
    it('should call prisma delete with correct filters', async () => {
      await service.remove('user-1', 'booking-1');
      expect(prisma.booking.delete).toHaveBeenCalledWith({
        where: { id: 'booking-1', userId: 'user-1' },
      });
    });
  });
});