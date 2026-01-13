import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export interface EmailValidationOptions {
  allowedDomains?: string[];
  blockedDomains?: string[];
  allowSubdomains?: boolean;
}

export function IsValidEmail(
  options?: EmailValidationOptions,
  validationOptions?: ValidationOptions,
) {
  const config: EmailValidationOptions = {
    allowedDomains: options?.allowedDomains ?? [],
    blockedDomains: options?.blockedDomains ?? [],
    allowSubdomains: options?.allowSubdomains ?? true,
  };

  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidEmail',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: string): boolean {
          if (typeof value !== 'string') return false;

          const emailRegex =
            /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

          if (!emailRegex.test(value)) {
            return false;
          }

          const [, domain] = value.split('@');

          if (!domain || domain.length === 0) {
            return false;
          }

          if (!domain.includes('.')) {
            return false;
          }

          const tld = domain.split('.').pop();
          if (!tld || tld.length < 2) {
            return false;
          }

          if (config.blockedDomains && config.blockedDomains.length > 0) {
            const lowerDomain = domain.toLowerCase();
            for (const blocked of config.blockedDomains) {
              if (config.allowSubdomains) {
                if (
                  lowerDomain === blocked.toLowerCase() ||
                  lowerDomain.endsWith('.' + blocked.toLowerCase())
                ) {
                  return false;
                }
              } else {
                if (lowerDomain === blocked.toLowerCase()) {
                  return false;
                }
              }
            }
          }

          if (config.allowedDomains && config.allowedDomains.length > 0) {
            const lowerDomain = domain.toLowerCase();
            let isAllowed = false;
            for (const allowed of config.allowedDomains) {
              if (config.allowSubdomains) {
                if (
                  lowerDomain === allowed.toLowerCase() ||
                  lowerDomain.endsWith('.' + allowed.toLowerCase())
                ) {
                  isAllowed = true;
                  break;
                }
              } else {
                if (lowerDomain === allowed.toLowerCase()) {
                  isAllowed = true;
                  break;
                }
              }
            }
            if (!isAllowed) {
              return false;
            }
          }

          return true;
        },
        defaultMessage(args: ValidationArguments): string {
          const value = args.value as string;

          if (!value || typeof value !== 'string') {
            return 'Email must be a string';
          }

          const emailRegex =
            /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

          if (!emailRegex.test(value)) {
            return 'Invalid email format';
          }

          const [, domain] = value.split('@');

          if (!domain || !domain.includes('.')) {
            return 'Email must have a valid domain';
          }

          if (config.blockedDomains && config.blockedDomains.length > 0) {
            const lowerDomain = domain.toLowerCase();
            for (const blocked of config.blockedDomains) {
              if (
                lowerDomain === blocked.toLowerCase() ||
                lowerDomain.endsWith('.' + blocked.toLowerCase())
              ) {
                return `Email domain '${domain}' is not allowed`;
              }
            }
          }

          if (config.allowedDomains && config.allowedDomains.length > 0) {
            return `Email must be from one of the allowed domains: ${config.allowedDomains.join(', ')}`;
          }

          return 'Invalid email address';
        },
      },
    });
  };
}
