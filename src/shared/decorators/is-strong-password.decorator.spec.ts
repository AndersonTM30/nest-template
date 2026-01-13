import { validate } from 'class-validator';
import { IsStrongPassword } from './is-strong-password.decorator';

class TestPasswordDto {
  @IsStrongPassword()
  password: string;

  constructor(password: string) {
    this.password = password;
  }
}

class TestPasswordCustomDto {
  @IsStrongPassword({
    minLength: 10,
    minUppercase: 2,
    minLowercase: 2,
    minNumbers: 2,
    minSymbols: 2,
  })
  password: string;

  constructor(password: string) {
    this.password = password;
  }
}

describe('IsStrongPassword Decorator', () => {
  describe('with default options', () => {
    it('should pass for valid strong password', async () => {
      const dto = new TestPasswordDto('Password@123');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail for password without uppercase', async () => {
      const dto = new TestPasswordDto('password@123');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints?.isStrongPassword).toContain('uppercase');
    });

    it('should fail for password without lowercase', async () => {
      const dto = new TestPasswordDto('PASSWORD@123');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints?.isStrongPassword).toContain('lowercase');
    });

    it('should fail for password without numbers', async () => {
      const dto = new TestPasswordDto('Password@abc');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints?.isStrongPassword).toContain('number');
    });

    it('should fail for password without special characters', async () => {
      const dto = new TestPasswordDto('Password123');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints?.isStrongPassword).toContain('special');
    });

    it('should fail for password too short', async () => {
      const dto = new TestPasswordDto('Pa@1');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints?.isStrongPassword).toContain('characters');
    });

    it('should fail for non-string value', async () => {
      const dto = new TestPasswordDto(123 as unknown as string);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for empty string', async () => {
      const dto = new TestPasswordDto('');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('with custom options', () => {
    it('should pass for password meeting custom requirements', async () => {
      const dto = new TestPasswordCustomDto('PASSword@@12');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail for password not meeting custom minLength', async () => {
      const dto = new TestPasswordCustomDto('PAss@1');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
