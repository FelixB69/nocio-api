import { Command } from '@nestjs/cqrs';
import type { NewQuote } from '../../../domain/models/quote';

export class UpdateQuoteCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly budgetItemId: string,
    readonly quoteId: string,
    readonly changes: Partial<NewQuote>,
  ) {
    super();
  }
}
