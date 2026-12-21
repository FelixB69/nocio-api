import { ValueObject } from '@/shared/domain/value-object';
import { CATEGORY_NAME_MAX_LENGTH } from '../constants/category.constants';
import { CategoryNameRequiredError, CategoryNameTooLongError } from '../errors/category.errors';

export class CategoryName extends ValueObject<string> {
  static create(raw: string): CategoryName {
    const name = raw.trim();
    if (name.length === 0) throw new CategoryNameRequiredError();
    if (name.length > CATEGORY_NAME_MAX_LENGTH) throw new CategoryNameTooLongError();
    return new CategoryName(name);
  }

  /** The rule behind "unique, whatever the case". */
  matches(other: CategoryName): boolean {
    return this.value.toLowerCase() === other.value.toLowerCase();
  }
}
