import { Command } from '@nestjs/cqrs';
import type { NewQuote } from '../../../domain/models/quote';

export class AddQuoteCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly budgetItemId: string,
    readonly quote: NewQuote,
  ) {
    super();
  }
}
