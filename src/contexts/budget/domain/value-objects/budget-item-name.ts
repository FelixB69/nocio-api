import { ValueObject } from '@/shared/domain/value-object';
import { BUDGET_ITEM_NAME_MAX_LENGTH } from '../constants/budget.constants';
import { BudgetItemNameRequiredError, BudgetItemNameTooLongError } from '../errors/budget.errors';

export class BudgetItemName extends ValueObject<string> {
  static create(raw: string): BudgetItemName {
    const name = raw.trim();
    if (name.length === 0) throw new BudgetItemNameRequiredError();
    if (name.length > BUDGET_ITEM_NAME_MAX_LENGTH) throw new BudgetItemNameTooLongError();
    return new BudgetItemName(name);
  }
}
