import { Command } from '@nestjs/cqrs';

export class DeleteBudgetItemCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly budgetItemId: string,
  ) {
    super();
  }
}
