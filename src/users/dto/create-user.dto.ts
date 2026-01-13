import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { IsStrongPassword } from 'src/shared/decorators/is-strong-password.decorator';
import { IsValidEmail } from 'src/shared/decorators/is-valid-email.decorator';

export class CreateUserDto {
  @IsOptional()
  id?: number;

  /**
   * Nome de usuário
   * @example johndoe
   */
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  username!: string;

  /**
   * Email do usuário
   * @example johndoe@example.com
   */
  @IsValidEmail()
  @MaxLength(100)
  email!: string;

  /**
   * Senha do usuário (mínimo 8 caracteres, 1 maiúscula, 1 número, 1 especial)
   * @example Senha@123
   */
  @IsStrongPassword()
  @MinLength(8)
  @MaxLength(50)
  password!: string;

  /**
   * Status do usuário
   * @example true
   */
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
