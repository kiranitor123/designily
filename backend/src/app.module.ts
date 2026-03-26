import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { GoogleModule } from './google/google.module';

@Module({
  imports: [PrismaModule, AuthModule, BookingsModule, GoogleModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
