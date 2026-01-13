import { validate } from 'class-validator';
import { IsValidEmail } from './is-valid-email.decorator';

class TestEmailDto {
  @IsValidEmail()
  email: string;

  constructor(email: string) {
    this.email = email;
  }
}

class TestEmailBlockedDto {
  @IsValidEmail({
    blockedDomains: ['tempmail.com', 'guerrillamail.com'],
  })
  email: string;

  constructor(email: string) {
    this.email = email;
  }
}

class TestEmailAllowedDto {
  @IsValidEmail({
    allowedDomains: ['company.com', 'empresa.com.br'],
  })
  email: string;

  constructor(email: string) {
    this.email = email;
  }
}

class TestEmailNoSubdomainsDto {
  @IsValidEmail({
    blockedDomains: ['tempmail.com'],
    allowSubdomains: false,
  })
  email: string;

  constructor(email: string) {
    this.email = email;
  }
}

describe('IsValidEmail Decorator', () => {
  describe('with default options', () => {
    it('should pass for valid email', async () => {
      const dto = new TestEmailDto('test@example.com');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should pass for email with subdomain', async () => {
      const dto = new TestEmailDto('test@mail.example.com');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail for email without @', async () => {
      const dto = new TestEmailDto('testexample.com');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for email without domain', async () => {
      const dto = new TestEmailDto('test@');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for email without TLD', async () => {
      const dto = new TestEmailDto('test@example');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for email with short TLD', async () => {
      const dto = new TestEmailDto('test@example.c');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for non-string value', async () => {
      const dto = new TestEmailDto(123 as unknown as string);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for empty string', async () => {
      const dto = new TestEmailDto('');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for invalid email format', async () => {
      const dto = new TestEmailDto('invalid email@example.com');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('with blocked domains', () => {
    it('should pass for email not in blocked list', async () => {
      const dto = new TestEmailBlockedDto('test@gmail.com');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail for email in blocked list', async () => {
      const dto = new TestEmailBlockedDto('test@tempmail.com');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail for subdomain of blocked domain', async () => {
      const dto = new TestEmailBlockedDto('test@sub.tempmail.com');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('with allowed domains', () => {
    it('should pass for email in allowed list', async () => {
      const dto = new TestEmailAllowedDto('test@company.com');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should pass for subdomain of allowed domain', async () => {
      const dto = new TestEmailAllowedDto('test@mail.company.com');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail for email not in allowed list', async () => {
      const dto = new TestEmailAllowedDto('test@gmail.com');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('with allowSubdomains false', () => {
    it('should pass for exact blocked domain when subdomain used', async () => {
      const dto = new TestEmailNoSubdomainsDto('test@sub.tempmail.com');
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail for exact blocked domain', async () => {
      const dto = new TestEmailNoSubdomainsDto('test@tempmail.com');
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
