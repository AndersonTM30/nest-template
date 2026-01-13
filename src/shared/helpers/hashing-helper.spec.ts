import { Test, TestingModule } from '@nestjs/testing';
import { HashingHelper } from './hashing-helper';

describe('HashingHelper', () => {
  let hashingHelper: HashingHelper;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HashingHelper],
    }).compile();

    hashingHelper = module.get<HashingHelper>(HashingHelper);
  });

  it('should be defined', () => {
    expect(hashingHelper).toBeDefined();
  });

  describe('hashPassword', () => {
    it('should hash a password', async () => {
      const password = 'Password@123';

      const hashedPassword = await hashingHelper.hashPassword(password);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(0);
    });

    it('should generate different hashes for same password', async () => {
      const password = 'Password@123';

      const hash1 = await hashingHelper.hashPassword(password);
      const hash2 = await hashingHelper.hashPassword(password);

      expect(hash1).not.toBe(hash2);
    });

    it('should generate hash starting with bcrypt prefix', async () => {
      const password = 'Password@123';

      const hashedPassword = await hashingHelper.hashPassword(password);

      expect(hashedPassword).toMatch(/^\$2[aby]?\$/);
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching password', async () => {
      const password = 'Password@123';
      const hashedPassword = await hashingHelper.hashPassword(password);

      const result = await hashingHelper.comparePassword(
        password,
        hashedPassword,
      );

      expect(result).toBe(true);
    });

    it('should return false for non-matching password', async () => {
      const password = 'Password@123';
      const wrongPassword = 'WrongPassword@123';
      const hashedPassword = await hashingHelper.hashPassword(password);

      const result = await hashingHelper.comparePassword(
        wrongPassword,
        hashedPassword,
      );

      expect(result).toBe(false);
    });

    it('should return false for empty password', async () => {
      const password = 'Password@123';
      const hashedPassword = await hashingHelper.hashPassword(password);

      const result = await hashingHelper.comparePassword('', hashedPassword);

      expect(result).toBe(false);
    });
  });
});
