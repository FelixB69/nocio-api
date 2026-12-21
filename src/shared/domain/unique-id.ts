import { InvalidIdError } from './errors/invalid-id.error';
import { ValueObject } from './value-object';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export abstract class UniqueId extends ValueObject<string> {
  protected static newValue(): string {
    return crypto.randomUUID();
  }

  protected static parse(value: string): string {
    if (!UUID_PATTERN.test(value)) throw new InvalidIdError();
    return value.toLowerCase();
  }
}
