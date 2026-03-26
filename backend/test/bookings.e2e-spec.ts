import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { GoogleService } from './../src/google/google.service';
import { JwtAuthGuard } from './../src/auth/guards/jwt-auth.guard';
import { ExecutionContext } from '@nestjs/common';

describe('BookingsController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  
  // Mock GoogleService to avoid external API calls
  const mockGoogleService = {
    getGoogleEvents: jest.fn(),
    getEventsForCurrentMonth: jest.fn(),
  };

  // Mock User Data
  const mockUserId = 'user-uuid-123';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(GoogleService)
      .useValue(mockGoogleService)
      // Optional: Mock the Guard to inject the user into the request
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          req.user = { userId: mockUserId }; // Injects our mock ID
          return true;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);
    await prisma.booking.deleteMany(); // Clean start
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe('/bookings (POST)', () => {
    const validBooking = {
      title: 'Dentist Appointment',
      start: '2026-05-01T10:00:00.000Z',
      end: '2026-05-01T11:00:00.000Z',
    };

    it('should create a booking when there are no conflicts', async () => {
      mockGoogleService.getGoogleEvents.mockResolvedValue([]); // No Google conflicts

      const response = await request(app.getHttpServer())
        .post('/bookings')
        .send(validBooking)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe(validBooking.title);
    });

    it('should throw ConflictException if start time is after end time', async () => {
      await request(app.getHttpServer())
        .post('/bookings')
        .send({ ...validBooking, start: validBooking.end, end: validBooking.start })
        .expect(409); // ConflictException
    });

    it('should throw ConflictException if there is a local overlap', async () => {
      // Trying to book the exact same slot again
      await request(app.getHttpServer())
        .post('/bookings')
        .send(validBooking)
        .expect(409);
    });

    it('should throw ConflictException if Google Calendar has an event', async () => {
      mockGoogleService.getGoogleEvents.mockResolvedValue([{ id: 'google-event' }]);
      
      const newBooking = {
        title: 'Gym',
        start: '2026-06-01T10:00:00.000Z',
        end: '2026-06-01T11:00:00.000Z',
      };

      await request(app.getHttpServer())
        .post('/bookings')
        .send(newBooking)
        .expect(409);
    });
  });

  describe('/bookings (GET)', () => {
    it('should return a merged list of local and google events', async () => {
      mockGoogleService.getEventsForCurrentMonth.mockResolvedValue([
        { title: 'Google Meeting', start: '2026-05-01T09:00:00.000Z', source: 'google' }
      ]);

      const response = await request(app.getHttpServer())
        .get('/bookings')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(1);
      // Verify sorting (Google at 09:00 should be before Dentist at 10:00)
      expect(new Date(response.body[0].start).getTime()).toBeLessThan(
        new Date(response.body[1].start).getTime()
      );
    });
  });

  describe('/bookings/:id (DELETE)', () => {
    it('should delete an existing booking', async () => {
      const booking = await prisma.booking.findFirst();
      
      await request(app.getHttpServer())
        .delete(`/bookings/${booking?.id}`)
        .expect(200);

      const deleted = await prisma.booking.findUnique({ where: { id: booking?.id } });
      expect(deleted).toBeNull();
    });
  });
});