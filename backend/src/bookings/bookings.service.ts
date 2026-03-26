import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { GoogleService } from '../google/google.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService, private googleService: GoogleService) { }

  async create(userId: string, dto: CreateBookingDto) {
    const start = new Date(dto.start);
    const end = new Date(dto.end);

    if (start >= end) {
      throw new ConflictException('Start time must be before end time');
    }

    const overlap = await this.prisma.booking.findFirst({
      where: {
        userId: userId,
        AND: [
          { start: { lt: end } },
          { end: { gt: start } },
        ],
      },
    });

    if (overlap) throw new ConflictException('Local conflict');

    const googleEvents = await this.googleService.getGoogleEvents(userId, start, end);

    if (googleEvents.length > 0) {
      throw new ConflictException('Conflict with your Google Calendar events');
    }

    return this.prisma.booking.create({
      data: {
        title: dto.title,
        start,
        end,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    const localBookings = await this.prisma.booking.findMany({
      where: { userId },
      orderBy: { start: 'asc' },
    });

    const formattedLocals = localBookings.map(b => ({
      ...b,
      source: 'local'
    }));

    const googleEvents = await this.googleService.getEventsForCurrentMonth(userId);

    const allEvents = [...formattedLocals, ...googleEvents as any[]].sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    );

    return allEvents;
  }

  async remove(userId: string, bookingId: string) {
    return this.prisma.booking.delete({
      where: { id: bookingId, userId: userId },
    });
  }
}