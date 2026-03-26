import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() body: any) {
    if (!body || !body.email || !body.password) {
      throw new BadRequestException('Email and password are required');
    }
    return this.authService.register(body);
  }

  @Post('login')
  async login(@Body() body: any) {
    if (!body || !body.email || !body.password) {
      throw new BadRequestException('Email and password are required');
    }
    const user = await this.authService.validateUser(body.email, body.password);
    return this.authService.login(user);
  }
}