import { Command } from '@nestjs/cqrs';
import type { WeddingChanges } from '../../../domain/models/wedding';

export class UpdateWeddingCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly changes: WeddingChanges,
  ) {
    super();
  }
}
