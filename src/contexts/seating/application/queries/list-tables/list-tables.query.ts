import { Query } from '@nestjs/cqrs';
import type { TableReadModel } from '../../../domain/repositories/seating-tables-read.repository';

export class ListTablesQuery extends Query<TableReadModel[]> {
  constructor(readonly weddingId: string) {
    super();
  }
}
