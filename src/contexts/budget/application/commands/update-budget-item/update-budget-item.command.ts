import { Command } from '@nestjs/cqrs';
import type { BudgetItemChanges } from '../../../domain/models/budget-item';

export class UpdateBudgetItemCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly budgetItemId: string,
    readonly changes: BudgetItemChanges,
  ) {
    super();
  }
}
