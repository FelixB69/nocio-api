import {
  ConflictError,
  InvalidInputError,
  NotFoundError,
} from '@/shared/domain/errors/domain.error';
import { CATEGORY_NAME_MAX_LENGTH } from '../constants/category.constants';
import { CategoryColor } from '../types/category-color';

export class CategoryNotFoundError extends NotFoundError {
  readonly code = 'CATEGORY.NOT_FOUND';

  constructor() {
    super('Category not found');
  }
}

export class CategoryNameRequiredError extends InvalidInputError {
  readonly code = 'CATEGORY.NAME_REQUIRED';

  constructor() {
    super('Category name is required');
  }
}

export class CategoryNameTooLongError extends InvalidInputError {
  readonly code = 'CATEGORY.NAME_TOO_LONG';

  constructor() {
    super(`Category name must be at most ${CATEGORY_NAME_MAX_LENGTH} characters`, {
      maxLength: CATEGORY_NAME_MAX_LENGTH,
    });
  }
}

export class InvalidCategoryColorError extends InvalidInputError {
  readonly code = 'CATEGORY.INVALID_COLOR';

  constructor() {
    super('Category color is not in the palette', {
      allowed: Object.values(CategoryColor),
    });
  }
}

export class CategoryNameAlreadyUsedError extends ConflictError {
  readonly code = 'CATEGORY.NAME_ALREADY_USED';

  constructor(name: string) {
    super(`Category "${name}" already exists`, { name });
  }
}
