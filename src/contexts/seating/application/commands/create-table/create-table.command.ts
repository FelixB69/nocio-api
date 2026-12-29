import { Command } from '@nestjs/cqrs';
import type { TableSettings } from '../../../domain/models/seating-table';

export class CreateTableCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly settings: TableSettings,
  ) {
    super();
  }
}
