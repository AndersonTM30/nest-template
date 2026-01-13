/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersRepository } from './users.repository';
import { User } from '../entities/user.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

describe('UsersRepository', () => {
  let usersRepository: UsersRepository;
  let repository: jest.Mocked<Repository<User>>;

  const mockUser: User = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    password: 'hashedPassword123',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      save: jest.fn(),
      find: jest.fn(),
      findOneBy: jest.fn(),
      countBy: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersRepository,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
        },
      ],
    }).compile();

    usersRepository = module.get<UsersRepository>(UsersRepository);
    repository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(usersRepository).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a user', async () => {
      const createUserDto: CreateUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      repository.save.mockResolvedValue(mockUser);

      const result = await usersRepository.create(createUserDto);

      expect(repository.save).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      repository.find.mockResolvedValue([mockUser]);

      const result = await usersRepository.findAll();

      expect(repository.find).toHaveBeenCalled();
      expect(result).toEqual([mockUser]);
    });

    it('should return empty array when no users', async () => {
      repository.find.mockResolvedValue([]);

      const result = await usersRepository.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should return a user by id', async () => {
      repository.findOneBy.mockResolvedValue(mockUser);

      const result = await usersRepository.findById(1);

      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      const result = await usersRepository.findById(999);

      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 999 });
      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should return a user by email', async () => {
      repository.findOneBy.mockResolvedValue(mockUser);

      const result = await usersRepository.findByEmail('test@example.com');

      expect(repository.findOneBy).toHaveBeenCalledWith({
        email: 'test@example.com',
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      const result = await usersRepository.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('existsByEmail', () => {
    it('should return true if email exists', async () => {
      repository.countBy.mockResolvedValue(1);

      const result = await usersRepository.existsByEmail('test@example.com');

      expect(repository.countBy).toHaveBeenCalledWith({
        email: 'test@example.com',
      });
      expect(result).toBe(true);
    });

    it('should return false if email does not exist', async () => {
      repository.countBy.mockResolvedValue(0);

      const result = await usersRepository.existsByEmail(
        'notfound@example.com',
      );

      expect(result).toBe(false);
    });
  });

  describe('findByName', () => {
    it('should return a user by username', async () => {
      repository.findOneBy.mockResolvedValue(mockUser);

      const result = await usersRepository.findByName('testuser');

      expect(repository.findOneBy).toHaveBeenCalledWith({
        username: 'testuser',
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      repository.findOneBy.mockResolvedValue(null);

      const result = await usersRepository.findByName('notfound');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update and return the user', async () => {
      const updateUserDto: UpdateUserDto = {
        username: 'updateduser',
      };
      const updatedUser = { ...mockUser, username: 'updateduser' };

      repository.update.mockResolvedValue({ affected: 1 } as never);
      repository.findOneBy.mockResolvedValue(updatedUser);

      const result = await usersRepository.update(1, updateUserDto);

      expect(repository.update).toHaveBeenCalledWith(1, updateUserDto);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(updatedUser);
    });

    it('should return null if user not found after update', async () => {
      const updateUserDto: UpdateUserDto = {
        username: 'updateduser',
      };

      repository.update.mockResolvedValue({ affected: 0 } as never);
      repository.findOneBy.mockResolvedValue(null);

      const result = await usersRepository.update(999, updateUserDto);

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete a user', async () => {
      repository.delete.mockResolvedValue({ affected: 1 } as never);

      await usersRepository.delete(1);

      expect(repository.delete).toHaveBeenCalledWith({ id: 1 });
    });
  });
});
