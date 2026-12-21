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
    super("Cette catégorie n'existe pas.");
  }
}

export class CategoryNameRequiredError extends InvalidInputError {
  readonly code = 'CATEGORY.NAME_REQUIRED';

  constructor() {
    super('Le nom de la catégorie est obligatoire.');
  }
}

export class CategoryNameTooLongError extends InvalidInputError {
  readonly code = 'CATEGORY.NAME_TOO_LONG';

  constructor() {
    super(`Le nom de la catégorie ne peut pas dépasser ${CATEGORY_NAME_MAX_LENGTH} caractères.`, {
      maxLength: CATEGORY_NAME_MAX_LENGTH,
    });
  }
}

export class InvalidCategoryColorError extends InvalidInputError {
  readonly code = 'CATEGORY.INVALID_COLOR';

  constructor() {
    super("Cette couleur n'existe pas dans la palette.", {
      allowed: Object.values(CategoryColor),
    });
  }
}

export class CategoryNameAlreadyUsedError extends ConflictError {
  readonly code = 'CATEGORY.NAME_ALREADY_USED';

  constructor(name: string) {
    super(`Une catégorie « ${name} » existe déjà.`, { name });
  }
}
