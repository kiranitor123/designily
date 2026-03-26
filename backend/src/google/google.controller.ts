import { Controller, Get, Query, Req, UseGuards, Res } from '@nestjs/common';
import { GoogleService } from './google.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('google')
export class GoogleController {
  constructor(private readonly googleService: GoogleService) {}

  @Get('connect')
  @UseGuards(JwtAuthGuard)
  connect(@Req() req: any) {
    return { url: this.googleService.getAuthUrl(req.user.userId) };
  }

  @Get('callback')
  async callback(@Query('code') code: string, @Query('state') userId: string, @Res() res: any) {
    await this.googleService.handleCallback(code, userId);
    return res.redirect('http://localhost:3001/dashboard?google=success');
  }
}