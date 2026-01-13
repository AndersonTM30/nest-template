/**
 * Dados do usuário retornados pela API
 */
export class UserResponseDto {
  /**
   * ID do usuário
   * @example 1
   */
  id: number;

  /**
   * Nome de usuário
   * @example johndoe
   */
  username: string;

  /**
   * Email do usuário
   * @example johndoe@example.com
   */
  email: string;

  /**
   * Status do usuário
   * @example true
   */
  isActive: boolean;
}
