import { ValidateIf } from 'class-validator';

/** The field may be left out but not null, unlike `@IsOptional()`. */
export const IsUndefinable = () => ValidateIf((_, value) => value !== undefined);
