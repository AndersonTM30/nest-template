import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { HashingHelper } from 'src/shared/helpers/hashing-helper';
import { UserResponseDto } from '../dto/user-response.dto';
import { UsersRepository } from '../repository/users.repository';
import { User } from '../entities/user.entity';
import { ResponseHelper } from 'src/shared/helpers/response.helper';
import { ApiResponse } from 'src/shared/interfaces/api-response.interface';

@Injectable()
export class UsersService {
  constructor(
    private readonly hashingHelper: HashingHelper,
    private readonly usersRepository: UsersRepository,
    private readonly responseHelper: ResponseHelper,
  ) {}

  async create(
    createUserDto: CreateUserDto,
  ): Promise<ApiResponse<UserResponseDto>> {
    const emailExists = await this.usersRepository.existsByEmail(
      createUserDto.email,
    );
    if (emailExists) {
      throw new ConflictException('Email already exists');
    }
    const hashedPassword = await this.hashingHelper.hashPassword(
      createUserDto.password,
    );
    createUserDto.password = hashedPassword;
    const user = await this.usersRepository.create(createUserDto);
    const response = this.toUserResponseDto(user);
    return this.responseHelper.apiResponse(response, 'Created successfully');
  }

  async findAll(): Promise<ApiResponse<UserResponseDto[]>> {
    const users = await this.usersRepository.findAll();
    const response = users.map((user) => this.toUserResponseDto(user));
    return this.responseHelper.apiResponse(response, 'Success');
  }

  async findOne(id: number): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    const response = this.toUserResponseDto(user);
    return this.responseHelper.apiResponse(response, 'Success');
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    if (updateUserDto.email) {
      const emailExists = await this.usersRepository.existsByEmail(
        updateUserDto.email,
      );
      if (emailExists) {
        throw new ConflictException('Email already exists');
      }
    }

    if (updateUserDto.password) {
      updateUserDto.password = await this.hashingHelper.hashPassword(
        updateUserDto.password,
      );
    }

    const updatedUser = await this.usersRepository.update(id, updateUserDto);
    if (!updatedUser) {
      throw new NotFoundException(`User not found after update`);
    }
    const response = this.toUserResponseDto(updatedUser);
    return this.responseHelper.apiResponse(response, 'Updated successfully');
  }

  async remove(id: number): Promise<ApiResponse<null>> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    await this.usersRepository.delete(id);
    return this.responseHelper.apiResponse(null, 'Deleted successfully');
  }

  private toUserResponseDto(user: User): UserResponseDto {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      isActive: user.isActive,
    };
  }
}
