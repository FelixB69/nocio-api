import type { BudgetItem } from '../models/budget-item';
import type { BudgetItemId } from '../value-objects/budget-item-id';

export const BUDGET_ITEMS_REPOSITORY = Symbol('BUDGET_ITEMS_REPOSITORY');

export interface BudgetItemsRepository {
  findById(weddingId: string, id: BudgetItemId): Promise<BudgetItem | null>;

  save(item: BudgetItem): Promise<void>;

  remove(item: BudgetItem): Promise<void>;
}
