import { Command } from '@nestjs/cqrs';
import type { BudgetItemSettings } from '../../../domain/models/budget-item';

export class CreateBudgetItemCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly settings: BudgetItemSettings,
  ) {
    super();
  }
}
