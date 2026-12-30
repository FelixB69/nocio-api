import { InvalidInputError, NotFoundError } from '@/shared/domain/errors/domain.error';
import { BUDGET_ITEM_NAME_MAX_LENGTH, VENDOR_NAME_MAX_LENGTH } from '../constants/budget.constants';

export class BudgetItemNotFoundError extends NotFoundError {
  readonly code = 'BUDGET_ITEM.NOT_FOUND';

  constructor() {
    super('Budget item not found');
  }
}

export class BudgetItemNameRequiredError extends InvalidInputError {
  readonly code = 'BUDGET_ITEM.NAME_REQUIRED';

  constructor() {
    super('Budget item name is required');
  }
}

export class BudgetItemNameTooLongError extends InvalidInputError {
  readonly code = 'BUDGET_ITEM.NAME_TOO_LONG';

  constructor() {
    super(`Budget item name must be at most ${BUDGET_ITEM_NAME_MAX_LENGTH} characters`, {
      maxLength: BUDGET_ITEM_NAME_MAX_LENGTH,
    });
  }
}

export class QuoteNotFoundError extends NotFoundError {
  readonly code = 'QUOTE.NOT_FOUND';

  constructor() {
    super('Quote not found in this budget item');
  }
}

export class QuotePriceRequiredError extends InvalidInputError {
  readonly code = 'QUOTE.PRICE_REQUIRED';

  constructor() {
    super('A quote must have a fixed price, a price per person or both');
  }
}

export class VendorNameRequiredError extends InvalidInputError {
  readonly code = 'QUOTE.VENDOR_NAME_REQUIRED';

  constructor() {
    super('Vendor name is required');
  }
}

export class VendorNameTooLongError extends InvalidInputError {
  readonly code = 'QUOTE.VENDOR_NAME_TOO_LONG';

  constructor() {
    super(`Vendor name must be at most ${VENDOR_NAME_MAX_LENGTH} characters`, {
      maxLength: VENDOR_NAME_MAX_LENGTH,
    });
  }
}
