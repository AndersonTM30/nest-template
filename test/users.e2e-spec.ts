/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('UsersController (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      await dataSource.query('DELETE FROM users');
    }
    await app.close();
  });

  beforeEach(async () => {
    if (dataSource && dataSource.isInitialized) {
      await dataSource.query('DELETE FROM users');
    }
  });

  describe('/api/v1/users (POST)', () => {
    it('should create a new user', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto)
        .expect(201);

      expect(response.body.message).toBe('Created successfully');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.username).toBe(createUserDto.username);
      expect(response.body.data.email).toBe(createUserDto.email);
      expect(response.body.data.isActive).toBe(true);
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should fail with invalid email', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'invalid-email',
        password: 'Password@123',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto)
        .expect(400);

      const messageArray = response.body.message as string | string[];
      const messages = Array.isArray(messageArray)
        ? messageArray.join(' ')
        : messageArray;
      expect(messages.toLowerCase()).toContain('email');
    });

    it('should fail with weak password', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'weak',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto)
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('should fail with duplicate email', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto)
        .expect(201);

      await request(app.getHttpServer())
        .post('/api/v1/users')
        .send({ ...createUserDto, username: 'testuser2' })
        .expect(409);
    });
  });

  describe('/api/v1/users (GET)', () => {
    it('should return empty array when no users', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/users')
        .expect(200);

      expect(response.body.message).toBe('Success');
      expect(response.body.data).toEqual([]);
    });

    it('should return all users', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto);

      const response = await request(app.getHttpServer())
        .get('/api/v1/users')
        .expect(200);

      expect(response.body.message).toBe('Success');
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].username).toBe(createUserDto.username);
    });
  });

  describe('/api/v1/users/:id (GET)', () => {
    it('should return a user by id', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto);

      const userId = createResponse.body.data.id;

      const response = await request(app.getHttpServer())
        .get(`/api/v1/users/${userId}`)
        .expect(200);

      expect(response.body.message).toBe('Success');
      expect(response.body.data.id).toBe(userId);
      expect(response.body.data.username).toBe(createUserDto.username);
    });

    it('should return 404 for non-existent user', async () => {
      await request(app.getHttpServer()).get('/api/v1/users/99999').expect(404);
    });

    it('should return 400 for invalid id format', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/users/invalid')
        .expect(400);
    });
  });

  describe('/api/v1/users/:id (PATCH)', () => {
    it('should update a user', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto);

      const userId = createResponse.body.data.id;

      const updateUserDto = {
        username: 'updateduser',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/v1/users/${userId}`)
        .send(updateUserDto)
        .expect(200);

      expect(response.body.message).toBe('Updated successfully');
      expect(response.body.data.username).toBe(updateUserDto.username);
    });

    it('should update user email', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto);

      const userId = createResponse.body.data.id;

      const updateUserDto = {
        email: 'newemail@example.com',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/v1/users/${userId}`)
        .send(updateUserDto)
        .expect(200);

      expect(response.body.message).toBe('Updated successfully');
      expect(response.body.data.email).toBe(updateUserDto.email);
    });

    it('should update user password', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto);

      const userId = createResponse.body.data.id;

      const updateUserDto = {
        password: 'NewPassword@456',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/v1/users/${userId}`)
        .send(updateUserDto)
        .expect(200);

      expect(response.body.message).toBe('Updated successfully');
    });

    it('should fail to update with duplicate email', async () => {
      const createUserDto1 = {
        username: 'testuser1',
        email: 'test1@example.com',
        password: 'Password@123',
      };

      const createUserDto2 = {
        username: 'testuser2',
        email: 'test2@example.com',
        password: 'Password@123',
      };

      await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto1);

      const createResponse2 = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto2);

      const userId2 = createResponse2.body.data.id;

      await request(app.getHttpServer())
        .patch(`/api/v1/users/${userId2}`)
        .send({ email: 'test1@example.com' })
        .expect(409);
    });

    it('should return 404 for non-existent user', async () => {
      await request(app.getHttpServer())
        .patch('/api/v1/users/99999')
        .send({ username: 'updated' })
        .expect(404);
    });
  });

  describe('/api/v1/users/:id (DELETE)', () => {
    it('should delete a user', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      const createResponse = await request(app.getHttpServer())
        .post('/api/v1/users')
        .send(createUserDto);

      const userId = createResponse.body.data.id;

      const response = await request(app.getHttpServer())
        .delete(`/api/v1/users/${userId}`)
        .expect(200);

      expect(response.body.message).toBe('Deleted successfully');
      expect(response.body.data).toBeNull();

      await request(app.getHttpServer())
        .get(`/api/v1/users/${userId}`)
        .expect(404);
    });

    it('should return 404 for non-existent user', async () => {
      await request(app.getHttpServer())
        .delete('/api/v1/users/99999')
        .expect(404);
    });
  });
});
