import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { GoogleModule } from '../google/google.module';

@Module({
  imports: [GoogleModule],
  providers: [BookingsService],
  controllers: [BookingsController]
})
export class BookingsModule {}
