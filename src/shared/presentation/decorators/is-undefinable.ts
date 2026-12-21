import { ValidateIf } from 'class-validator';

/** Unlike `@IsOptional()`, refuses null. */
export const IsUndefinable = () => ValidateIf((_, value) => value !== undefined);
