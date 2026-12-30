import { UniqueId } from '@/shared/domain/unique-id';

export class BudgetItemId extends UniqueId {
  static generate(): BudgetItemId {
    return new BudgetItemId(UniqueId.newValue());
  }

  static from(value: string): BudgetItemId {
    return new BudgetItemId(UniqueId.parse(value));
  }
}
