import { Command } from '@nestjs/cqrs';
import type { TableSettings } from '../../../domain/models/seating-table';

export class UpdateTableCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly tableId: string,
    readonly changes: Partial<TableSettings>,
  ) {
    super();
  }
}
