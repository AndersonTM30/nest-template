import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
export interface PasswordOptions {
  minLength?: number;
  minUppercase?: number;
  minLowercase?: number;
  minNumbers?: number;
  minSymbols?: number;
}
export function IsStrongPassword(
  options?: PasswordOptions,
  validationOptions?: ValidationOptions,
) {
  const config: Required<PasswordOptions> = {
    minLength: options?.minLength ?? 8,
    minUppercase: options?.minUppercase ?? 1,
    minLowercase: options?.minLowercase ?? 1,
    minNumbers: options?.minNumbers ?? 1,
    minSymbols: options?.minSymbols ?? 1,
  };
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: string): boolean {
          if (typeof value !== 'string') return false;
          const hasMinLength = value.length >= config.minLength;
          const hasUppercase =
            (value.match(/[A-Z]/g) || []).length >= config.minUppercase;
          const hasLowercase =
            (value.match(/[a-z]/g) || []).length >= config.minLowercase;
          const hasNumbers =
            (value.match(/[0-9]/g) || []).length >= config.minNumbers;
          const hasSymbols =
            (value.match(/[!@#$%^&*(),.?":{}|<>_+=\\`~/-]/g) || []).length >=
            config.minSymbols;
          return (
            hasMinLength &&
            hasUppercase &&
            hasLowercase &&
            hasNumbers &&
            hasSymbols
          );
        },
        defaultMessage(args: ValidationArguments): string {
          const errors: string[] = [];
          const value = args.value as string;
          if (!value || typeof value !== 'string') {
            return 'Password must be a string';
          }
          if (value.length < config.minLength) {
            errors.push(`at least ${config.minLength} characters`);
          }
          if ((value.match(/[A-Z]/g) || []).length < config.minUppercase) {
            errors.push(`at least ${config.minUppercase} uppercase letter(s)`);
          }
          if ((value.match(/[a-z]/g) || []).length < config.minLowercase) {
            errors.push(`at least ${config.minLowercase} lowercase letter(s)`);
          }
          if ((value.match(/[0-9]/g) || []).length < config.minNumbers) {
            errors.push(`at least ${config.minNumbers} number(s)`);
          }
          if (
            (value.match(/[!@#$%^&*(),.?":{}|<>_+=\\`~/-]/g) || []).length <
            config.minSymbols
          ) {
            errors.push(`at least ${config.minSymbols} special character(s)`);
          }
          return `Password must contain: ${errors.join(', ')}`;
        },
      },
    });
  };
}
