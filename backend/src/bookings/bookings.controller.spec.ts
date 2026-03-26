import { Test, TestingModule } from '@nestjs/testing';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

describe('BookingsController', () => {
  let controller: BookingsController;
  let service: BookingsService;

  const mockUserId = 'user-uuid-123';
  
  // Mock Request object containing the user property injected by JwtAuthGuard
  const mockRequest = {
    user: { userId: mockUserId },
  };

  const mockBookingsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [
        {
          provide: BookingsService,
          useValue: mockBookingsService,
        },
      ],
    }).compile();

    controller = module.get<BookingsController>(BookingsController);
    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.create with user ID and DTO', async () => {
      const dto: CreateBookingDto = {
        title: 'Coffee Chat',
        start: '2026-05-10T10:00:00Z',
        end: '2026-05-10T11:00:00Z',
      };
      
      mockBookingsService.create.mockResolvedValue({ id: 'booking-1', ...dto });

      const result = await controller.create(dto, mockRequest);

      expect(service.create).toHaveBeenCalledWith(mockUserId, dto);
      expect(result).toHaveProperty('id', 'booking-1');
    });
  });

  describe('findAll', () => {
    it('should return all bookings for the authenticated user', async () => {
      const mockResult = [{ id: '1', title: 'Existing Booking', source: 'local' }];
      mockBookingsService.findAll.mockResolvedValue(mockResult);

      const result = await controller.findAll(mockRequest);

      expect(service.findAll).toHaveBeenCalledWith(mockUserId);
      expect(result).toEqual(mockResult);
    });
  });

  describe('remove', () => {
    it('should call service.remove with user ID and booking ID', async () => {
      const bookingId = 'booking-999';
      mockBookingsService.remove.mockResolvedValue({ deleted: true });

      const result = await controller.remove(bookingId, mockRequest);

      expect(service.remove).toHaveBeenCalledWith(mockUserId, bookingId);
      expect(result).toEqual({ deleted: true });
    });
  });
});