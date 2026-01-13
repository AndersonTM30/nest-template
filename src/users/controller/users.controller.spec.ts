/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from '../service/users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: jest.Mocked<UsersService>;

  const mockUsersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUsersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call usersService.create', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password@123',
      };
      const expectedResult = {
        message: 'Created successfully',
        data: {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          isActive: true,
        },
      };

      mockUsersService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(createUserDto);

      expect(usersService.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAll', () => {
    it('should call usersService.findAll', async () => {
      const expectedResult = {
        message: 'Success',
        data: [],
      };

      mockUsersService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll();

      expect(usersService.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should call usersService.findOne', async () => {
      const expectedResult = {
        message: 'Success',
        data: {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          isActive: true,
        },
      };

      mockUsersService.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne(1);

      expect(usersService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should call usersService.update', async () => {
      const updateUserDto = { username: 'updateduser' };
      const expectedResult = {
        message: 'Updated successfully',
        data: {
          id: 1,
          username: 'updateduser',
          email: 'test@example.com',
          isActive: true,
        },
      };

      mockUsersService.update.mockResolvedValue(expectedResult);

      const result = await controller.update(1, updateUserDto);

      expect(usersService.update).toHaveBeenCalledWith(1, updateUserDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('should call usersService.remove', async () => {
      const expectedResult = {
        message: 'Deleted successfully',
        data: null,
      };

      mockUsersService.remove.mockResolvedValue(expectedResult);

      const result = await controller.remove(1);

      expect(usersService.remove).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedResult);
    });
  });
});
