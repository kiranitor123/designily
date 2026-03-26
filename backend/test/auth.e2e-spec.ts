import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module'; 
import { PrismaService } from './../src/prisma/prisma.service';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    app.useGlobalPipes(new ValidationPipe());
    
    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);
    
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  const mockUser = {
    email: 'test@example.com',
    password: 'password123',
    name: 'Test User',
  };

  describe('/auth/register (POST)', () => {
    it('should register a new user and return an access_token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(mockUser)
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(typeof response.body.access_token).toBe('string');
    });

    it('should throw BadRequestException if email already exists', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(mockUser)
        .expect(400); 
    });

    it('should throw BadRequestException if fields are missing', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'no-password@test.com' })
        .expect(400);
    });
  });

  describe('/auth/login (POST)', () => {
    it('should login successfully and return a token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: mockUser.email,
          password: mockUser.password,
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
    });

    it('should throw UnauthorizedException for wrong credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: mockUser.email,
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('should throw BadRequestException for missing body fields', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({})
        .expect(400);
    });
  });
});