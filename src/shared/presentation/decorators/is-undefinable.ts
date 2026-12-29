import { ValidateIf } from 'class-validator';

export const IsUndefinable = () => ValidateIf((_, value) => value !== undefined);
