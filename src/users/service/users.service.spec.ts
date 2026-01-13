/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersRepository } from '../repository/users.repository';
import { HashingHelper } from '../../shared/helpers/hashing-helper';
import { ResponseHelper } from '../../shared/helpers/response.helper';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: jest.Mocked<UsersRepository>;
  let hashingHelper: jest.Mocked<HashingHelper>;
  let responseHelper: jest.Mocked<ResponseHelper>;

  const mockUser = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    password: 'hashedPassword123',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUserResponse = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    isActive: true,
  };

  beforeEach(async () => {
    const mockUsersRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      existsByEmail: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockHashingHelper = {
      hashPassword: jest.fn(),
      comparePassword: jest.fn(),
    };

    const mockResponseHelper = {
      apiResponse: jest.fn(<T>(data: T, message: string) => ({
        data,
        message,
      })),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: mockUsersRepository },
        { provide: HashingHelper, useValue: mockHashingHelper },
        { provide: ResponseHelper, useValue: mockResponseHelper },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    usersRepository = module.get(UsersRepository);
    hashingHelper = module.get(HashingHelper);
    responseHelper = module.get(ResponseHelper);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user successfully', async () => {
      const createUserDto: CreateUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };
      const originalPassword = createUserDto.password;

      usersRepository.existsByEmail.mockResolvedValue(false);
      hashingHelper.hashPassword.mockResolvedValue('hashedPassword123');
      usersRepository.create.mockResolvedValue(mockUser);

      const result = await service.create(createUserDto);

      expect(usersRepository.existsByEmail).toHaveBeenCalledWith(
        createUserDto.email,
      );
      expect(hashingHelper.hashPassword).toHaveBeenCalledWith(originalPassword);
      expect(usersRepository.create).toHaveBeenCalled();
      expect(responseHelper.apiResponse).toHaveBeenCalledWith(
        mockUserResponse,
        'Created successfully',
      );
      expect(result.message).toBe('Created successfully');
    });

    it('should throw ConflictException if email already exists', async () => {
      const createUserDto: CreateUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };

      usersRepository.existsByEmail.mockResolvedValue(true);

      await expect(service.create(createUserDto)).rejects.toThrow(
        ConflictException,
      );
      expect(usersRepository.existsByEmail).toHaveBeenCalledWith(
        createUserDto.email,
      );
      expect(usersRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      usersRepository.findAll.mockResolvedValue([mockUser]);

      const result = await service.findAll();

      expect(usersRepository.findAll).toHaveBeenCalled();
      expect(responseHelper.apiResponse).toHaveBeenCalledWith(
        [mockUserResponse],
        'Success',
      );
      expect(result.message).toBe('Success');
    });

    it('should return empty array when no users', async () => {
      usersRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result.data).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      usersRepository.findById.mockResolvedValue(mockUser);

      const result = await service.findOne(1);

      expect(usersRepository.findById).toHaveBeenCalledWith(1);
      expect(responseHelper.apiResponse).toHaveBeenCalledWith(
        mockUserResponse,
        'Success',
      );
      expect(result.message).toBe('Success');
    });

    it('should throw NotFoundException if user not found', async () => {
      usersRepository.findById.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      expect(usersRepository.findById).toHaveBeenCalledWith(999);
    });
  });

  describe('update', () => {
    const updateUserDto: UpdateUserDto = {
      username: 'updateduser',
    };

    it('should update a user successfully', async () => {
      const updatedUser = { ...mockUser, username: 'updateduser' };
      usersRepository.findById.mockResolvedValue(mockUser);
      usersRepository.update.mockResolvedValue(updatedUser);

      const result = await service.update(1, updateUserDto);

      expect(usersRepository.findById).toHaveBeenCalledWith(1);
      expect(usersRepository.update).toHaveBeenCalledWith(1, updateUserDto);
      expect(result.message).toBe('Updated successfully');
    });

    it('should throw NotFoundException if user not found', async () => {
      usersRepository.findById.mockResolvedValue(null);

      await expect(service.update(999, updateUserDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException if new email already exists', async () => {
      const updateWithEmail: UpdateUserDto = {
        email: 'existing@example.com',
      };
      usersRepository.findById.mockResolvedValue(mockUser);
      usersRepository.existsByEmail.mockResolvedValue(true);

      await expect(service.update(1, updateWithEmail)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should hash password if provided in update', async () => {
      const updateWithPassword: UpdateUserDto = {
        password: 'NewPassword@123',
      };
      usersRepository.findById.mockResolvedValue(mockUser);
      hashingHelper.hashPassword.mockResolvedValue('newHashedPassword');
      usersRepository.update.mockResolvedValue(mockUser);

      await service.update(1, updateWithPassword);

      expect(hashingHelper.hashPassword).toHaveBeenCalledWith(
        'NewPassword@123',
      );
    });

    it('should throw NotFoundException if user not found after update', async () => {
      usersRepository.findById.mockResolvedValue(mockUser);
      usersRepository.update.mockResolvedValue(null);

      await expect(service.update(1, updateUserDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a user successfully', async () => {
      usersRepository.findById.mockResolvedValue(mockUser);
      usersRepository.delete.mockResolvedValue(undefined);

      const result = await service.remove(1);

      expect(usersRepository.findById).toHaveBeenCalledWith(1);
      expect(usersRepository.delete).toHaveBeenCalledWith(1);
      expect(responseHelper.apiResponse).toHaveBeenCalledWith(
        null,
        'Deleted successfully',
      );
      expect(result.message).toBe('Deleted successfully');
    });

    it('should throw NotFoundException if user not found', async () => {
      usersRepository.findById.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      expect(usersRepository.delete).not.toHaveBeenCalled();
    });
  });
});
